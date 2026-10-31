
import Razorpay from "razorpay";
import { createHmac, timingSafeEqual } from "crypto";

const PRICE_PER_PERSON_PAISE = 1364930;

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
    req.body ?? {};

  if (
    typeof razorpay_order_id !== "string" ||
    typeof razorpay_payment_id !== "string" ||
    typeof razorpay_signature !== "string"
  ) {
    return res.status(400).json({ error: "Missing payment verification fields." });
  }

  if (!/^[a-f0-9]{64}$/i.test(razorpay_signature)) {
    return res.status(400).json({ error: "Invalid payment signature format." });
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    return res.status(500).json({ error: "Razorpay is not configured." });
  }

  try {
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

    const travellers = Number(order.notes?.travellers);
    const expectedAmount = PRICE_PER_PERSON_PAISE * travellers;

    if (
      !Number.isInteger(travellers) ||
      travellers < 1 ||
      travellers > 12 ||
      order.amount !== expectedAmount ||
      payment.amount !== expectedAmount ||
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
        message: "Signature verified. Payment is not captured yet.",
      });
    }

    return res.status(200).json({
      verified: true,
      captured: true,
      payment_id: payment.id,
      order_id: order.id,
      amount: payment.amount,
      currency: payment.currency,
      message: "Advance payment verified and captured.",
    });
  } catch (error: any) {
    console.error("Razorpay verification error:", error?.statusCode || "unknown");

    return res.status(500).json({
      verified: false,
      error: "Unable to verify payment status. Please contact Stranger Trails.",
    });
  }
}
