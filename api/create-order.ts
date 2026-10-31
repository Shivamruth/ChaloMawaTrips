
import Razorpay from "razorpay";
import { randomUUID } from "crypto";
import { createClient } from "@supabase/supabase-js";

const TOTAL_PER_PERSON_PAISE = 1950000; // ₹19,500
const ADVANCE_PER_PERSON_PAISE = 1365000; // ₹13,650
const BALANCE_PER_PERSON_PAISE =
  TOTAL_PER_PERSON_PAISE - ADVANCE_PER_PERSON_PAISE;

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const razorpayKeyId = process.env.RAZORPAY_KEY_ID;
  const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (
    !razorpayKeyId ||
    !razorpayKeySecret ||
    !supabaseUrl ||
    !supabaseServiceKey
  ) {
    console.error("Payment or database server configuration is missing.");

    return res.status(500).json({
      error: "Booking service is temporarily unavailable.",
    });
  }

  try {
    const { name, email, phone, travellers } = req.body ?? {};
    const count = Number(travellers);

    if (
      typeof name !== "string" ||
      !name.trim() ||
      name.trim().length > 120 ||
      typeof email !== "string" ||
      email.trim().length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      !Number.isInteger(count) ||
      count < 1 ||
      count > 12 ||
      (phone !== undefined &&
        phone !== null &&
        (typeof phone !== "string" || phone.trim().length > 20))
    ) {
      return res.status(400).json({
        error: "Enter a valid name, email, phone and traveller count (1–12).",
      });
    }

    const customerName = name.trim();
    const customerEmail = email.trim().toLowerCase();
    const customerPhone =
      typeof phone === "string" ? phone.trim() : "";

    // All prices are calculated on the server.
    const totalAmount = TOTAL_PER_PERSON_PAISE * count;
    const advanceAmount = ADVANCE_PER_PERSON_PAISE * count;
    const balanceAmount = BALANCE_PER_PERSON_PAISE * count;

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

    const razorpay = new Razorpay({
      key_id: razorpayKeyId,
      key_secret: razorpayKeySecret,
    });

    // Create the Razorpay order.
    const order = await razorpay.orders.create({
      amount: advanceAmount,
      currency: "INR",
      receipt: `goa_${randomUUID().replace(/-/g, "").slice(0, 24)}`,
      notes: {
        trip_slug: "goa",
        customer_name: customerName.slice(0, 100),
        customer_email: customerEmail.slice(0, 100),
        customer_phone: customerPhone.slice(0, 20),
        travellers: String(count),
        payment_type: "70_percent_advance",
      },
    });

    // Save the pending booking before opening Checkout.
    const { data: booking, error: bookingError } = await supabase
      .from("trip_bookings")
      .insert({
        trip_slug: "goa",
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone || null,
        travellers: count,
        currency: "INR",
        total_amount_paise: totalAmount,
        advance_amount_paise: advanceAmount,
        balance_amount_paise: balanceAmount,
        razorpay_order_id: order.id,
        booking_status: "pending_payment",
        payment_status: "created",
      })
      .select("id")
      .single();

    if (bookingError || !booking) {
      console.error("Pending booking could not be saved:", bookingError?.code);

      return res.status(500).json({
        error:
          "We could not save your booking details. Please try again later.",
      });
    }

    return res.status(200).json({
      booking_id: booking.id,
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      key_id: razorpayKeyId,
    });
  } catch (error: any) {
    console.error(
      "Create order error:",
      error?.statusCode || error?.code || "unknown"
    );

    if (error?.statusCode === 401) {
      return res.status(401).json({
        error: "Payment authentication failed. Please contact support.",
      });
    }

    return res.status(500).json({
      error: "Unable to create your booking. Please try again.",
    });
  }
}
