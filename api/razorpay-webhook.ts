
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { createHmac, timingSafeEqual } from "crypto";
import { createClient } from "@supabase/supabase-js";

export const config = {
  api: {
    bodyParser: false,
  },
};

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET!;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const EXPECTED_ADVANCE_PAISE = 1365000;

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

  if (!supabaseUrl || !supabaseServiceKey || !webhookSecret) {
    console.error("Webhook environment variables are missing.");
    return res.status(500).json({
      error: "Webhook server configuration is incomplete",
    });
  }

  let eventId = "";
  let eventType = "";

  try {
    // Read the original request bytes for signature verification.
    const rawBody = await getRawBody(req);

    const signature = req.headers["x-razorpay-signature"];

    if (typeof signature !== "string") {
      return res.status(400).json({
        error: "Missing webhook signature",
      });
    }

    if (!verifyWebhookSignature(rawBody, signature)) {
      return res.status(401).json({
        error: "Invalid webhook signature",
      });
    }

    const event = JSON.parse(rawBody.toString("utf8"));

    eventType = event.event;

    const headerEventId = req.headers["x-razorpay-event-id"];
    eventId =
      typeof headerEventId === "string"
        ? headerEventId
        : event.id;

    if (!eventId || !eventType) {
      return res.status(400).json({
        error: "Missing event ID or event type",
      });
    }

    // Check whether this event has already been processed.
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

    // Create the event record, or reuse an earlier failed record.
    if (!existingEvent) {
      const { error: insertEventError } = await supabase
        .from("razorpay_webhook_events")
        .insert({
          razorpay_event_id: eventId,
          event_type: eventType,
          processing_status: "received",
        });

      if (insertEventError) {
        // Another request may have inserted this event simultaneously.
        if (insertEventError.code === "23505") {
          return res.status(200).json({
            received: true,
            duplicate: true,
          });
        }

        throw insertEventError;
      }
    } else {
      const { error: retryError } = await supabase
        .from("razorpay_webhook_events")
        .update({
          processing_status: "received",
          error_message: null,
        })
        .eq("razorpay_event_id", eventId);

      if (retryError) throw retryError;
    }

    // PAYMENT CAPTURED
    if (eventType === "payment.captured") {
      const payment = event.payload?.payment?.entity;

      if (!payment?.id || !payment?.order_id) {
        throw new Error("Payment details are missing from the event.");
      }

      if (
        payment.amount !== EXPECTED_ADVANCE_PAISE ||
        payment.currency !== "INR" ||
        payment.status !== "captured"
      ) {
        throw new Error("Payment amount, currency, or status is invalid.");
      }

      // Find the booking associated with this Razorpay order.
      const { data: booking, error: bookingError } = await supabase
        .from("trip_bookings")
        .select(
          "id, advance_amount_paise, razorpay_order_id, payment_status"
        )
        .eq("razorpay_order_id", payment.order_id)
        .maybeSingle();

      if (bookingError) throw bookingError;

      if (!booking) {
        throw new Error("No booking found for this Razorpay order.");
      }

      if (booking.advance_amount_paise !== payment.amount) {
        throw new Error("Payment does not match the booking advance.");
      }

      // Save or update the payment record.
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
            captured_at: new Date().toISOString(),
          },
          {
            onConflict: "razorpay_payment_id",
          }
        );

      if (paymentError) throw paymentError;

      // Record the captured advance.
      // Do not mark the trip booking as confirmed automatically.
      const { error: updateBookingError } = await supabase
        .from("trip_bookings")
        .update({
          payment_status: "captured",
          payment_captured_at: new Date().toISOString(),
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
        const { error: paymentError } = await supabase
          .from("booking_payments")
          .upsert(
            {
              booking_id: booking.id,
              razorpay_order_id: payment.order_id,
              razorpay_payment_id: payment.id,
              amount_paise: payment.amount,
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

        // Never overwrite a previously captured payment with "failed".
        if (booking.payment_status !== "captured") {
          const { error: updateError } = await supabase
            .from("trip_bookings")
            .update({
              payment_status: "failed",
            })
            .eq("id", booking.id);

          if (updateError) throw updateError;
        }
      }
    }

    // These events are acknowledged and recorded.
    // They do not independently confirm or change the trip payment.
    else if (
      eventType === "order.paid" ||
      eventType === "refund.created"
    ) {
      console.log("Webhook event recorded:", eventType);
    }

    else {
      console.log("Unhandled Razorpay event:", eventType);
    }

    // Mark event as successfully processed.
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
    console.error("Razorpay webhook processing error:", error);

    if (eventId) {
      await supabase
        .from("razorpay_webhook_events")
        .update({
          processing_status: "failed",
          error_message: String(error?.message || "Unknown error").slice(
            0,
            1000
          ),
        })
        .eq("razorpay_event_id", eventId);
    }

    return res.status(500).json({
      error: "Webhook processing failed",
    });
  }
}
