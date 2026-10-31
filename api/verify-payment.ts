
import Razorpay from "razorpay";
import { createHmac, timingSafeEqual } from "crypto";
import { createClient } from "@supabase/supabase-js";

const PRICE_PER_PERSON_PAISE = 1950000; // ₹19,500
const ADVANCE_PER_PERSON_PAISE = 1365000; // ₹13,650
const BALANCE_PER_PERSON_PAISE = 585000; // ₹5,850

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
  } = req.body ?? {};

  if (
    typeof razorpay_order_id !== "string" ||
    typeof razorpay_payment_id !== "string" ||
    typeof razorpay_signature !== "string" ||
    !razorpay_order_id ||
    !razorpay_payment_id
  ) {
    return res.status(400).json({
      verified: false,
      error: "Missing payment verification fields.",
    });
  }

  if (!/^[a-f0-9]{64}$/i.test(razorpay_signature)) {
    return res.status(400).json({
      verified: false,
      error: "Invalid payment signature format.",
    });
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!keyId || !keySecret || !supabaseUrl || !supabaseServiceKey) {
    return res.status(500).json({
      verified: false,
      error: "Payment verification service is unavailable.",
    });
  }

  try {
    // 1. Verify Razorpay checkout signature.
    const expectedSignature = createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const expected = Buffer.from(expectedSignature, "hex");
    const received = Buffer.from(razorpay_signature, "hex");

    if (
      expected.length !== received.length ||
      !timingSafeEqual(expected, received)
    ) {
      return res.status(400).json({
        verified: false,
        error: "Payment signature verification failed.",
      });
    }

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    // 2. Fetch payment and order independently from Razorpay.
    const [payment, order] = await Promise.all([
      razorpay.payments.fetch(razorpay_payment_id),
      razorpay.orders.fetch(razorpay_order_id),
    ]);

    if (
      payment.order_id !== razorpay_order_id ||
      order.id !== razorpay_order_id ||
      order.currency !== "INR" ||
      order.notes?.trip_slug !== "goa"
    ) {
      return res.status(400).json({
        verified: false,
        error: "Payment does not match this Goa booking.",
      });
    }

    // 3. Validate traveller count and expected payment.
    const travellers = Number(order.notes?.travellers);

    if (
      !Number.isInteger(travellers) ||
      travellers < 1 ||
      travellers > 12
    ) {
      return res.status(400).json({
        verified: false,
        error: "Invalid traveller count in payment order.",
      });
    }

    const expectedTotal = PRICE_PER_PERSON_PAISE * travellers;
    const expectedAdvance = ADVANCE_PER_PERSON_PAISE * travellers;
    const expectedBalance = BALANCE_PER_PERSON_PAISE * travellers;

    if (
      order.amount !== expectedAdvance ||
      payment.amount !== expectedAdvance ||
      payment.currency !== "INR"
    ) {
      return res.status(400).json({
        verified: false,
        error: "Payment amount does not match the booking.",
      });
    }

    if (payment.status !== "captured") {
      return res.status(202).json({
        verified: true,
        captured: false,
        payment_status: payment.status,
        message: "Payment has not been captured yet.",
      });
    }

    // 4. Connect to Supabase.
    const supabase = createClient(
      supabaseUrl,
      supabaseServiceKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    // 5. Find the original booking.
    const { data: booking, error: bookingError } = await supabase
      .from("trip_bookings")
      .select("*")
      .eq("razorpay_order_id", razorpay_order_id)
      .single();

    if (bookingError || !booking) {
      console.error("Booking lookup failed:", bookingError?.code);

      return res.status(404).json({
        verified: true,
        captured: true,
        saved: false,
        error:
          "Payment was captured, but the booking could not be found. Please contact Chalo Mawa Trips.",
      });
    }

    // 6. Match payment with saved booking.
    if (
      booking.trip_slug !== "goa" ||
      booking.travellers !== travellers ||
      Number(booking.total_amount_paise) !== expectedTotal ||
      Number(booking.advance_amount_paise) !== expectedAdvance ||
      Number(booking.balance_amount_paise) !== expectedBalance
    ) {
      return res.status(400).json({
        verified: false,
        error: "Saved booking details do not match the payment.",
      });
    }

    // 7. Insert captured payment.
    const { error: paymentInsertError } = await supabase
      .from("booking_payments")
      .insert({
        booking_id: booking.id,
        razorpay_order_id,
        razorpay_payment_id,
        amount_paise: payment.amount,
        currency: payment.currency,
        payment_status: "captured",
        signature_verified: true,
        captured_at: new Date().toISOString(),
      });

    if (paymentInsertError && paymentInsertError.code !== "23505") {
      console.error(
        "Payment record insert failed:",
        paymentInsertError.code
      );

      return res.status(500).json({
        verified: true,
        captured: true,
        saved: false,
        error:
          "Payment was captured but could not be saved. Please contact Chalo Mawa Trips.",
      });
    }

    // 8. Check duplicate payment IDs.
    if (paymentInsertError?.code === "23505") {
      const { data: existingPayment, error: existingError } =
        await supabase
          .from("booking_payments")
          .select("id, booking_id, razorpay_order_id, payment_status")
          .eq("razorpay_payment_id", razorpay_payment_id)
          .single();

      if (
        existingError ||
        !existingPayment ||
        existingPayment.booking_id !== booking.id ||
        existingPayment.razorpay_order_id !== razorpay_order_id ||
        existingPayment.payment_status !== "captured"
      ) {
        return res.status(409).json({
          verified: false,
          error: "Payment reference conflicts with another booking.",
        });
      }
    }

    // 9. Update payment status.
    // Booking remains pending until organiser acknowledgement.
    const now = new Date().toISOString();

    const { error: updateError } = await supabase
      .from("trip_bookings")
      .update({
        payment_status: "captured",
        payment_captured_at: now,
        updated_at: now,
      })
      .eq("id", booking.id)
      .eq("razorpay_order_id", razorpay_order_id);

    if (updateError) {
      console.error("Booking payment update failed:", updateError.code);

      return res.status(500).json({
        verified: true,
        captured: true,
        saved: false,
        error:
          "Payment was captured but booking status could not be updated. Please contact Chalo Mawa Trips.",
      });
    }

    return res.status(200).json({
      verified: true,
      captured: true,
      saved: true,
      booking_id: booking.id,
      payment_id: payment.id,
      order_id: order.id,
      amount: payment.amount,
      currency: payment.currency,
      booking_status: "pending_payment",
      payment_status: "captured",
      message:
        "Advance payment saved successfully. Booking is awaiting organiser acknowledgement.",
    });
  } catch (error: any) {
    console.error(
      "Payment verification error:",
      error?.statusCode || error?.code || "unknown"
    );

    return res.status(500).json({
      verified: false,
      error:
        "Unable to complete payment verification. Please contact Chalo Mawa Trips before retrying.",
    });
  }
}
