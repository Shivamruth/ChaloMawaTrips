
import { useState } from "react";

declare global {
  interface Window {
    Razorpay: any;
  }
}

const TOTAL_PER_PERSON = 1949900; // ₹19,499 in paise
const ADVANCE_PER_PERSON = 1364930; // 70% in paise
const BALANCE_PER_PERSON = TOTAL_PER_PERSON - ADVANCE_PER_PERSON;

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

function formatRupees(paise: number) {
  return (paise / 100).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
  });
}

export default function GoaBookingCheckout() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [travellers, setTravellers] = useState(1);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [bookingReference, setBookingReference] = useState("");

  const advance = ADVANCE_PER_PERSON * travellers;
  const balance = BALANCE_PER_PERSON * travellers;
  const total = TOTAL_PER_PERSON * travellers;

  async function startPayment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setBookingReference("");

    if (!name.trim() || !email.trim() || travellers < 1 || travellers > 12) {
      setMessage("Please enter valid booking details.");
      return;
    }

    setLoading(true);

    try {
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error("Unable to load Razorpay Checkout. Please try again.");
      }

      const orderResponse = await fetch("/api/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, travellers }),
      });

      const orderData = await orderResponse.json();

      if (!orderResponse.ok) {
        throw new Error(orderData.error || "Unable to start payment.");
      }

      const options = {
        key: orderData.key_id,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Stranger Trails",
        description: `Goa trip – ${travellers} traveller(s), 70% advance`,
        order_id: orderData.order_id,
        prefill: {
          name,
          email,
          contact: phone,
        },
        notes: {
          trip: "Goa",
          travellers: String(travellers),
        },
        theme: {
          color: "#103B3B",
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
            setMessage("Payment window closed. No booking confirmation was issued.");
          },
        },
        handler: async (response: any) => {
          try {
            const verifyResponse = await fetch("/api/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const verification = await verifyResponse.json();

            if (!verifyResponse.ok || !verification.verified) {
              throw new Error(
                verification.error || "Payment verification failed."
              );
            }

            if (!verification.captured) {
              setMessage(
                "Your payment response was verified, but the payment is not captured yet. Please contact Stranger Trails before trying to pay again."
              );
              return;
            }

            setBookingReference(verification.payment_id);
            setMessage(
              "Your advance payment has been verified and captured. Please save your payment reference."
            );
          } catch (error: any) {
            setMessage(
              error.message ||
                "We could not confirm the payment. Please contact Stranger Trails before retrying."
            );
          } finally {
            setLoading(false);
          }
        },
      };

      const checkout = new window.Razorpay(options);

      checkout.on("payment.failed", (response: any) => {
        setLoading(false);
        setMessage(
          response?.error?.description ||
            "Payment failed. Please try again or use another payment method."
        );
      });

      checkout.open();
    } catch (error: any) {
      setLoading(false);
      setMessage(error.message || "Something went wrong. Please try again.");
    }
  }

  return (
    <section className="goa-booking">
      <span className="eyebrow">Your Goa story starts here</span>
      <h2>Book now, as a stranger.</h2>
      <p>
        Reserve your place on the Stranger Trails Goa trip with a 70% advance.
      </p>

      <form onSubmit={startPayment}>
        <label>
          Full name
          <input
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your full name"
          />
        </label>

        <label>
          Email address
          <input
            required
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
          />
        </label>

        <label>
          Mobile number
          <input
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Enter your mobile number"
          />
        </label>

        <label>
          Number of travellers
          <select
            value={travellers}
            onChange={(e) => setTravellers(Number(e.target.value))}
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((count) => (
              <option key={count} value={count}>
                {count} {count === 1 ? "traveller" : "travellers"}
              </option>
            ))}
          </select>
        </label>

        <div className="goa-payment-summary">
          <div><span>Total trip price</span><strong>{formatRupees(total)}</strong></div>
          <div><span>70% advance due now</span><strong>{formatRupees(advance)}</strong></div>
          <div><span>Remaining 30%</span><strong>{formatRupees(balance)}</strong></div>
          <small>
            The remaining balance is due 3–7 days before departure. For this
            trip, the payment deadline will be communicated between 10 and
            14 November 2026.
          </small>
        </div>

        <button className="button button-orange" type="submit" disabled={loading}>
          {loading ? "Processing..." : "Pay advance & reserve"}
        </button>
      </form>

      {message && <p role="status" className="goa-payment-message">{message}</p>}

      {bookingReference && (
        <p className="goa-payment-reference">
          Payment reference: <strong>{bookingReference}</strong>
        </p>
      )}

      <small className="goa-payment-note">
        Your booking is not confirmed until payment is captured and the
        booking is acknowledged by Stranger Trails. Please review the
        applicable booking and cancellation terms before paying.
      </small>
    </section>
  );
}
