
import Razorpay from "razorpay";
import { randomUUID } from "crypto";

const PRICE_PER_PERSON_PAISE = 1364930; // ₹13,649.30

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    return res.status(500).json({
      error: "Razorpay is not configured on the server.",
    });
  }

  try {
    const { name, email, phone, travellers } = req.body ?? {};
    const count = Number(travellers);

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !Number.isInteger(count) ||
      count < 1 ||
      count > 12
    ) {
      return res.status(400).json({
        error: "Enter a valid name, email and traveller count (1–12).",
      });
    }

    const amount = PRICE_PER_PERSON_PAISE * count;

    if (!Number.isInteger(amount) || amount < 100) {
      return res.status(400).json({ error: "Invalid payment amount." });
    }

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const order = await razorpay.orders.create({
      amount,
      currency: "INR",
      receipt: `goa_${randomUUID().replace(/-/g, "").slice(0, 24)}`,
      notes: {
        trip_slug: "goa",
        customer_name: name.trim().slice(0, 100),
        customer_email: email.trim().toLowerCase().slice(0, 100),
        customer_phone:
          typeof phone === "string" ? phone.trim().slice(0, 20) : "",
        travellers: String(count),
        payment_type: "70_percent_advance",
      },
    });

    return res.status(200).json({
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      key_id: keyId,
    });
  } catch (error: any) {
    console.error("Razorpay create-order error:", error?.statusCode || "unknown");

    if (error?.statusCode === 401) {
      return res.status(401).json({
        error: "Razorpay authentication failed. Check the server credentials.",
      });
    }

    return res.status(500).json({
      error: "Unable to create payment order. Please try again.",
    });
  }
}
