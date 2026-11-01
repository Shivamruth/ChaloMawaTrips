
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createHmac, timingSafeEqual } from "crypto";
import { createClient } from "@supabase/supabase-js";

export const config = {
  api: {
    bodyParser: false,
  },
};

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

const supabase =
  supabaseUrl && supabaseServiceKey
    ? createClient(supabaseUrl, supabaseServiceKey, {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      })
    : null;

async function getRawBody(req: VercelRequest): Promise<Buffer> {
  const chunks: Buffer[] = [];

  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }

  return Buffer.concat(chunks);
}

function verifyWebhookSignature(
  rawBody: Buffer,
  receivedSignature: string
): boolean {
  if (!webhookSecret || !receivedSignature) return false;

  const expectedSignature = createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");

  try {
    const expected = Buffer.from(expectedSignature, "hex");
    const received = Buffer.from(receivedSignature, "hex");

    return (
      expected.length === received.length &&
      timingSafeEqual(expected, received)
    );
  } catch {
    return false;
  }
}

export default async function handler(
  req: VercelRequest,
  res: VercelResponse
) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!supabase || !webhookSecret) {
    console.error("Webhook environment variables are missing.");

    return res.status(500).json({
      error: "Webhook server configuration is incomplete.",
    });
  }

  let eventId = "";
  let eventType = "";

  try {
    const rawBody = await getRawBody(req);
    const signature = req.headers["x-razorpay-signature"];

    if (typeof signature !== "string") {
      return res.status(400).json({
        error: "Missing webhook signature.",
      });
    }

    if (!verifyWebhookSignature(rawBody, signature)) {
      return res.status(401).json({
        error: "Invalid webhook signature.",
      });
    }

    const event = JSON.parse(rawBody.toString("utf8"));
    eventType = event.event;

    const headerEventId = req.headers["x-razorpay-event-id"];

    eventId =
      typeof headerEventId === "string"
        ? headerEventId
        : typeof event.id === "string"
          ? event.id
          : "";

    if (!eventId || !eventType) {
      return res.status(400).json({
        error: "Missing event ID or event type.",
      });
    }

    // Check for an already completed event.
    const { data: existingEvent, error: lookupError } = await supabase
      .from("razorpay_webhook_events")
      .select("processing_status")
      .eq("razorpay_event_id", eventId)
      .maybeSingle();

    if (lookupError) throw lookupError;

    if (existingEvent?.processing_status === "processed") {
      return res.status(200).json({
        received: true,
        duplicate: true,
      });
    }

    // Insert a new event or reset a previously failed event for retry.
    if (!existingEvent) {
      const { error } = await supabase
        .from("razorpay_webhook_events")
        .insert({
          razorpay_event_id: eventId,
          event_type: eventType,
          processing_status: "received",
        });

      if (error) {
        if (error.code === "23505") {
          // Another request may be processing this event concurrently.
          return res.status(500).json({
            error: "Webhook event is already being processed. Retry later.",
          });
        }

        throw error;
      }
    } else {
      const { error } = await supabase
        .from("razorpay_webhook_events")
        .update({
          processing_status: "received",
          error_message: null,
        })
        .eq("razorpay_event_id", eventId);

      if (error) throw error;
    }

    // PAYMENT CAPTURED
    if (eventType === "payment.captured") {
      const payment = event.payload?.payment?.entity;

      if (!payment?.id || !payment?.order_id) {
        throw new Error("Payment details are missing.");
      }

      if (
        payment.currency !== "INR" ||
        payment.status !== "captured" ||
        !Number.isInteger(Number(payment.amount))
      ) {
        throw new Error("Payment currency, amount, or status is invalid.");
      }

      const { data: booking, error: bookingError } = await supabase
        .from("trip_bookings")
        .select(
          "id, trip_slug, travellers, total_amount_paise, advance_amount_paise, balance_amount_paise, razorpay_order_id, payment_status"
        )
        .eq("razorpay_order_id", payment.order_id)
        .maybeSingle();

      if (bookingError) throw bookingError;

      if (!booking) {
        throw new Error("No booking found for this Razorpay order.");
      }

      const expectedTotal = 1799900 * Number(booking.travellers);

      if (
        booking.trip_slug !== "goa" ||
        !Number.isInteger(Number(booking.travellers)) ||
        Number(booking.travellers) < 1 ||
        Number(booking.travellers) > 12 ||
        Number(booking.total_amount_paise) !== expectedTotal ||
        Number(booking.advance_amount_paise) !== expectedTotal ||
        Number(booking.balance_amount_paise) !== 0 ||
        Number(payment.amount) !== expectedTotal
      ) {
        throw new Error("Captured payment does not match the full booking amount.");
      }

      const now = new Date().toISOString();

      const { error: paymentError } = await supabase
        .from("booking_payments")
        .upsert(
          {
            booking_id: booking.id,
            razorpay_order_id: payment.order_id,
            razorpay_payment_id: payment.id,
            amount_paise: payment.amount,
            currency: payment.currency,
            payment_status: "captured",
            signature_verified: true,
            captured_at: now,
          },
          {
            onConflict: "razorpay_payment_id",
          }
        );

      if (paymentError) throw paymentError;

      const { error: updateBookingError } = await supabase
        .from("trip_bookings")
        .update({
          payment_status: "captured",
          payment_captured_at: now,
          updated_at: now,
        })
        .eq("id", booking.id);

      if (updateBookingError) throw updateBookingError;
    }

    // PAYMENT FAILED
    else if (eventType === "payment.failed") {
      const payment = event.payload?.payment?.entity;

      if (!payment?.id || !payment?.order_id) {
        throw new Error("Failed payment details are missing.");
      }

      const { data: booking, error: bookingError } = await supabase
        .from("trip_bookings")
        .select("id, payment_status")
        .eq("razorpay_order_id", payment.order_id)
        .maybeSingle();

      if (bookingError) throw bookingError;

      if (booking) {
        // Check whether this payment ID has already been captured.
        const { data: existingPayment, error: existingPaymentError } =
          await supabase
            .from("booking_payments")
            .select("payment_status")
            .eq("razorpay_payment_id", payment.id)
            .maybeSingle();

        if (existingPaymentError) throw existingPaymentError;

        if (existingPayment?.payment_status !== "captured") {
          const { error: paymentError } = await supabase
            .from("booking_payments")
            .upsert(
              {
                booking_id: booking.id,
                razorpay_order_id: payment.order_id,
                razorpay_payment_id: payment.id,
                amount_paise: Number(payment.amount) || 0,
                currency: payment.currency || "INR",
                payment_status: "failed",
                signature_verified: true,
                captured_at: null,
              },
              {
                onConflict: "razorpay_payment_id",
              }
            );

          if (paymentError) throw paymentError;
        }

        // Never downgrade a booking whose payment is already captured.
        if (
          booking.payment_status !== "captured" &&
          existingPayment?.payment_status !== "captured"
        ) {
          const { error: updateError } = await supabase
            .from("trip_bookings")
            .update({
              payment_status: "failed",
              updated_at: new Date().toISOString(),
            })
            .eq("id", booking.id);

          if (updateError) throw updateError;
        }
      }
    }

    // Acknowledge these events; they do not independently confirm bookings.
    else if (
      eventType === "order.paid" ||
      eventType === "refund.created"
    ) {
      console.log("Razorpay event received:", eventType);
    } else {
      console.log("Unhandled Razorpay event:", eventType);
    }

    const { error: processedError } = await supabase
      .from("razorpay_webhook_events")
      .update({
        processing_status: "processed",
        processed_at: new Date().toISOString(),
        error_message: null,
      })
      .eq("razorpay_event_id", eventId);

    if (processedError) throw processedError;

    return res.status(200).json({
      received: true,
      event: eventType,
    });
  } catch (error: any) {
    console.error("Razorpay webhook processing error:", {
      message: error?.message,
      code: error?.code,
    });

    if (eventId && supabase) {
      await supabase
        .from("razorpay_webhook_events")
        .update({
          processing_status: "failed",
          error_message: String(
            error?.message || "Unknown error"
          ).slice(0, 1000),
        })
        .eq("razorpay_event_id", eventId);
    }

    return res.status(500).json({
      error: "Webhook processing failed.",
    });
  }
}
