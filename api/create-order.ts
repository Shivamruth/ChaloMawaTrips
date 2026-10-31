
import Razorpay from "razorpay";
import { randomUUID } from "crypto";
import { createClient } from "@supabase/supabase-js";

const TOTAL_PER_PERSON_PAISE = 1950000; // ₹19,500
const ADVANCE_PER_PERSON_PAISE = 1365000; // ₹13,650
const BALANCE_PER_PERSON_PAISE = 585000; // ₹5,850

const BOARDING_POINT = "Miyapur, Hyderabad";
const DEPARTURE_AT = "2026-11-17T18:00:00+05:30";

function isValidDate(value: unknown): value is string {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

function ageOnDeparture(dateOfBirth: string): number {
  const birth = new Date(`${dateOfBirth}T00:00:00.000Z`);
  const departure = new Date(DEPARTURE_AT);

  let age =
    departure.getUTCFullYear() - birth.getUTCFullYear();

  const monthDifference =
    departure.getUTCMonth() - birth.getUTCMonth();

  if (
    monthDifference < 0 ||
    (monthDifference === 0 &&
      departure.getUTCDate() < birth.getUTCDate())
  ) {
    age--;
  }

  return age;
}

export default async function handler(req: any, res: any) {
  // Only POST requests are allowed.
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed",
    });
  }

  // Read server-side environment variables.
  const razorpayKeyId = process.env.RAZORPAY_KEY_ID;
  const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY;

  // Check configuration without exposing secret values.
  const missingVariables = [];

  if (!razorpayKeyId) missingVariables.push("RAZORPAY_KEY_ID");
  if (!razorpayKeySecret) missingVariables.push("RAZORPAY_KEY_SECRET");
  if (!supabaseUrl) missingVariables.push("SUPABASE_URL");
  if (!supabaseServiceKey) {
    missingVariables.push("SUPABASE_SERVICE_ROLE_KEY");
  }

  if (missingVariables.length > 0) {
    console.error(
      "Missing server environment variables:",
      missingVariables
    );

    return res.status(500).json({
      error: "Booking service configuration is incomplete.",
    });
  }

  try {
    const {
      name,
      email,
      phone,
      travellers,
      traveller_details,
      emergency_contact,
    } = req.body ?? {};

    const count = Number(travellers);

    // Validate lead traveller details.
    if (
      typeof name !== "string" ||
      !name.trim() ||
      name.trim().length > 120 ||
      typeof email !== "string" ||
      email.trim().length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof phone !== "string" ||
      !phone.trim() ||
      phone.trim().length > 20 ||
      !Number.isInteger(count) ||
      count < 1 ||
      count > 12
    ) {
      return res.status(400).json({
        error:
          "Enter valid contact details and a traveller count between 1 and 12.",
      });
    }

    // Validate all traveller details.
    if (
      !Array.isArray(traveller_details) ||
      traveller_details.length !== count
    ) {
      return res.status(400).json({
        error: "Please provide details for every traveller.",
      });
    }

    const validatedTravellers = [];

    for (let i = 0; i < traveller_details.length; i++) {
      const traveller = traveller_details[i];

      if (
        !traveller ||
        typeof traveller.name !== "string" ||
        !traveller.name.trim() ||
        traveller.name.trim().length > 120 ||
        !isValidDate(traveller.dateOfBirth)
      ) {
        return res.status(400).json({
          error: `Please enter a valid name and date of birth for Traveller ${i + 1}.`,
        });
      }

      const age = ageOnDeparture(traveller.dateOfBirth);

      if (age < 20 || age > 35) {
        return res.status(400).json({
          error: `Traveller ${i + 1} must be between 20 and 35 years old on the departure date.`,
        });
      }

      const medicalInfo =
        typeof traveller.medicalInfo === "string"
          ? traveller.medicalInfo.trim()
          : "";

      if (medicalInfo.length > 1000) {
        return res.status(400).json({
          error: `Medical information for Traveller ${i + 1} is too long.`,
        });
      }

      validatedTravellers.push({
        name: traveller.name.trim(),
        dateOfBirth: traveller.dateOfBirth,
        medicalInfo,
      });
    }

    // Validate emergency contact.
    if (
      !emergency_contact ||
      typeof emergency_contact.name !== "string" ||
      !emergency_contact.name.trim() ||
      emergency_contact.name.trim().length > 120 ||
      typeof emergency_contact.relationship !== "string" ||
      !emergency_contact.relationship.trim() ||
      emergency_contact.relationship.trim().length > 80 ||
      typeof emergency_contact.phone !== "string" ||
      !emergency_contact.phone.trim() ||
      emergency_contact.phone.trim().length > 20
    ) {
      return res.status(400).json({
        error: "Please provide valid emergency contact details.",
      });
    }

    const customerName = name.trim();
    const customerEmail = email.trim().toLowerCase();
    const customerPhone = phone.trim();

    const validatedEmergencyContact = {
      name: emergency_contact.name.trim(),
      relationship: emergency_contact.relationship.trim(),
      phone: emergency_contact.phone.trim(),
    };

    // Calculate all amounts on the server.
    const totalAmount = TOTAL_PER_PERSON_PAISE * count;
    const advanceAmount = ADVANCE_PER_PERSON_PAISE * count;
    const balanceAmount = BALANCE_PER_PERSON_PAISE * count;

    // Initialize Supabase using the server-only service role key.
    const supabase = createClient(
      supabaseUrl!,
      supabaseServiceKey!,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    // Initialize Razorpay using the matching server-side key pair.
    const razorpay = new Razorpay({
      key_id: razorpayKeyId!,
      key_secret: razorpayKeySecret!,
    });

    // Create Razorpay order for the 70% advance.
    let order;

    try {
      order = await razorpay.orders.create({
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
    } catch (razorpayError: any) {
      const statusCode = razorpayError?.statusCode;
      const errorCode = razorpayError?.error?.code;
      const description = razorpayError?.error?.description;

      // Log diagnostic information, never credentials.
      console.error("Razorpay order creation failed:", {
        statusCode,
        errorCode,
        description,
      });

      if (statusCode === 401) {
        return res.status(502).json({
          error:
            "Razorpay rejected the server credentials. Please contact support.",
        });
      }

      return res.status(502).json({
        error: "Unable to create the payment order. Please try again.",
      });
    }

    // Save the pending booking and traveller information.
    const { data: booking, error: bookingError } = await supabase
      .from("trip_bookings")
      .insert({
        trip_slug: "goa",
        customer_name: customerName,
        customer_email: customerEmail,
        customer_phone: customerPhone,
        travellers: count,
        currency: "INR",
        total_amount_paise: totalAmount,
        advance_amount_paise: advanceAmount,
        balance_amount_paise: balanceAmount,
        razorpay_order_id: order.id,
        booking_status: "pending_payment",
        payment_status: "created",
        traveller_details: validatedTravellers,
        emergency_contact: validatedEmergencyContact,
        boarding_point: BOARDING_POINT,
        departure_at: DEPARTURE_AT,
      })
      .select("id")
      .single();

    if (bookingError || !booking) {
      console.error("Pending booking could not be saved:", {
        code: bookingError?.code,
        message: bookingError?.message,
      });

      return res.status(500).json({
        error:
          "We could not save your booking details. Please try again later.",
      });
    }

    // Return the order details to the frontend.
    return res.status(200).json({
      booking_id: booking.id,
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      key_id: razorpayKeyId,
    });
  } catch (error: any) {
    console.error("Create order unexpected error:", {
      message: error?.message,
      code: error?.code,
      statusCode: error?.statusCode,
    });

    return res.status(500).json({
      error: "Unable to create your booking. Please try again.",
    });
  }
}
