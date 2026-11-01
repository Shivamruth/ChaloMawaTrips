
import { Link } from "react-router-dom";
import { ArrowLeft, CheckCircle2, ShieldCheck } from "lucide-react";

import GoaBookingCheckout from "../components/GoaBookingCheckout";
import "../Styles/GoaBooking.css";

export default function GoaBooking() {
  return (
    <main className="goa-booking-page">
      <div className="goa-booking-container">
        <Link to="/trips/goa" className="goa-booking-back">
          <ArrowLeft size={18} />
          Back to Goa trip
        </Link>

        <section className="goa-booking-heading">
          <p className="eyebrow">CHALO MAWA TRIPS</p>
          <h1>Your Goa story starts here.</h1>
          <p>
            Complete your traveller details and reserve your place
            with full payment.
          </p>
        </section>

        <section className="goa-booking-summary">
          <div>
            <span>YOUR GETAWAY</span>
            <h2>Goa – 4 Nights / 5 Days</h2>
            <p>17 November 2026 · Miyapur, Hyderabad</p>
          </div>

          <div className="goa-booking-price">
            <span>Full payment per person</span>
            <strong>₹17,999</strong>
          </div>
        </section>

        <section className="goa-booking-benefits">
          <div>
            <CheckCircle2 size={19} />
            <span>Full payment at booking</span>
          </div>
          <div>
            <ShieldCheck size={19} />
            <span>Secure Razorpay payment</span>
          </div>
        </section>

        <section className="goa-booking-form-section">
          <div className="goa-booking-form-heading">
            <span className="eyebrow">RESERVE YOUR PLACE</span>
            <h2>Traveller details</h2>
            <p>
              Enter the correct details for everyone travelling with you.
            </p>
          </div>

          <GoaBookingCheckout />
        </section>

        <p className="goa-booking-disclaimer">
          Payment is subject to successful verification. Your booking
          remains pending organiser confirmation until Chalo Mawa Trips
          confirms it. Please review the trip terms and cancellation
          policy before paying.
        </p>
      </div>
    </main>
  );
}
