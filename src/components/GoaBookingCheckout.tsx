
import { useState, type FormEvent } from "react";
import {
  CalendarDays,
  MapPin,
  ShieldCheck,
  UserRound,
  HeartPulse,
  Phone,
  CreditCard,
  FileText,
  IdCard,
  Users,
}  from "lucide-react";
import "./../Styles/GoaBookingCheckout.css";

declare global {
  interface Window {
    Razorpay: any;
  }
}

const TOTAL_PER_PERSON = 1799900;
const DEPARTURE_DATE = "2026-11-17";

type Traveller = {
  name: string;
  dateOfBirth: string;
  medicalInfo: string;
};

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

function formatRupees(paise: number): string {
  return (paise / 100).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });
}

function calculateAge(dateOfBirth: string): number {
  if (!dateOfBirth) return -1;

  const birth = new Date(`${dateOfBirth}T00:00:00`);
  const departure = new Date(`${DEPARTURE_DATE}T00:00:00`);

  let age = departure.getFullYear() - birth.getFullYear();
  const monthDifference = departure.getMonth() - birth.getMonth();

  if (
    monthDifference < 0 ||
    (monthDifference === 0 &&
      departure.getDate() < birth.getDate())
  ) {
    age--;
  }

  return age;
}

export default function GoaBookingCheckout() {
  const [travellers, setTravellers] = useState<Traveller[]>([
    { name: "", dateOfBirth: "", medicalInfo: "" },
  ]);

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [emergencyName, setEmergencyName] = useState("");
  const [emergencyRelationship, setEmergencyRelationship] = useState("");
  const [emergencyPhone, setEmergencyPhone] = useState("");

  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [bookingReference, setBookingReference] = useState("");

  const travellerCount = travellers.length;
  const total = TOTAL_PER_PERSON * travellerCount;

  function updateTraveller(
    index: number,
    field: keyof Traveller,
    value: string
  ) {
    setTravellers((current) =>
      current.map((traveller, i) =>
        i === index ? { ...traveller, [field]: value } : traveller
      )
    );
  }

  function changeTravellerCount(count: number) {
    if (!Number.isInteger(count) || count < 1 || count > 12) return;

    setTravellers((current) => {
      if (count > current.length) {
        return [
          ...current,
          ...Array.from({ length: count - current.length }, () => ({
            name: "",
            dateOfBirth: "",
            medicalInfo: "",
          })),
        ];
      }

      return current.slice(0, count);
    });
  }

  async function startPayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setBookingReference("");

    if (
      !email.trim() ||
      !phone.trim() ||
      !emergencyName.trim() ||
      !emergencyRelationship.trim() ||
      !emergencyPhone.trim()
    ) {
      setMessage("Please complete all contact and emergency contact details.");
      return;
    }

    for (let i = 0; i < travellers.length; i++) {
      const traveller = travellers[i];

      if (!traveller.name.trim() || !traveller.dateOfBirth) {
        setMessage(
          `Please complete the name and date of birth for Traveller ${i + 1}.`
        );
        return;
      }

      const age = calculateAge(traveller.dateOfBirth);

      if (age < 20) {
        setMessage(
          `Traveller ${i + 1} must be at least 20 years old on 17 November 2026.`
        );
        return;
      }
    }

    if (!acceptedTerms) {
      setMessage("Please accept the trip rules before continuing to payment.");
      return;
    }

    setLoading(true);

    try {
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded) {
        throw new Error("Unable to load Razorpay Checkout. Please try again.");
      }

      const leadTraveller = travellers[0];

      const orderResponse = await fetch("/api/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: leadTraveller.name,
          email,
          phone,
          travellers: travellerCount,
          traveller_details: travellers,
          emergency_contact: {
            name: emergencyName,
            relationship: emergencyRelationship,
            phone: emergencyPhone,
          },
          boarding_point: "Miyapur, Hyderabad",
          departure: "17 November 2026, 6:00 PM",
        }),
      });

      const orderData = await orderResponse.json();

      if (!orderResponse.ok) {
        throw new Error(orderData.error || "Unable to start payment.");
      }

      if (
        !orderData.order_id ||
        !orderData.key_id ||
        Number(orderData.amount) !== total
      ) {
        throw new Error(
          "The payment order amount does not match your booking total. Please contact support."
        );
      }

      const options = {
        key: orderData.key_id,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Chalo Mawa Trips",
        description: `Goa trip – ${travellerCount} traveller(s), full payment`,
        order_id: orderData.order_id,

        prefill: {
          name: leadTraveller.name,
          email,
          contact: phone,
        },

        notes: {
          trip: "Goa",
          travellers: String(travellerCount),
          payment_type: "full_payment",
        },

        theme: {
          color: "#174c46",
        },

        modal: {
          ondismiss: () => {
            setLoading(false);
            setMessage(
              "Payment window closed. No booking confirmation was issued."
            );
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

            if (!verification.captured || !verification.saved) {
              setMessage(
                "Payment verification is not complete yet. Please contact Chalo Mawa Trips before retrying."
              );
              return;
            }

            setBookingReference(verification.payment_id);
            setMessage(
              "Your full payment has been verified and captured. Your booking is awaiting organiser confirmation."
            );
          } catch (error: any) {
            setMessage(
              error.message ||
                "We could not confirm the payment. Please contact Chalo Mawa Trips before retrying."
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
          response?.error?.description || "Payment failed. Please try again."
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
      <div className="goa-booking-heading">
        <span className="eyebrow">YOUR GOA STORY STARTS HERE</span>
        <h2>Book now, as a stranger.</h2>
        <p>
          Share your details to register for the Goa group getaway.
          All travellers must be 20 years or above on 17 November 2026.
        </p>
      </div>

      <form onSubmit={startPayment} className="goa-booking-form">
        <div className="booking-form-section">
          <div className="booking-section-title">
            <UserRound />
            <div>
              <h3>Traveller details</h3>
              <p>Enter the details of everyone joining the trip.</p>
            </div>
          </div>

          <label className="booking-field">
            Number of travellers
            <select
              value={travellerCount}
              onChange={(e) => changeTravellerCount(Number(e.target.value))}
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((count) => (
                <option key={count} value={count}>
                  {count} {count === 1 ? "traveller" : "travellers"}
                </option>
              ))}
            </select>
          </label>

          {travellers.map((traveller, index) => {
            const age = calculateAge(traveller.dateOfBirth);

            return (
              <div className="traveller-card" key={index}>
                <h4>Traveller {index + 1}</h4>

                <div className="booking-fields-grid">
                  <label className="booking-field">
                    Full name
                    <input
                      required
                      value={traveller.name}
                      onChange={(e) =>
                        updateTraveller(index, "name", e.target.value)
                      }
                      placeholder="Name as on your ID"
                    />
                  </label>

                  <label className="booking-field">
                    Date of birth
                    <input
                      required
                      type="date"
                      value={traveller.dateOfBirth}
                      onChange={(e) =>
                        updateTraveller(index, "dateOfBirth", e.target.value)
                      }
                    />

                    {traveller.dateOfBirth && (
                      <span
                        className={
                          age >= 20 ? "age-valid" : "age-invalid"
                        }
                      >
                        {age} years old
                        {age >= 20
                          ? " — 20 years or above — Eligible"
                          : " — Below 20 years — Not eligible"}
                      </span>
                    )}
                  </label>
                </div>

                <label className="booking-field">
                  Medical conditions, allergies or medication
                  <textarea
                    rows={2}
                    value={traveller.medicalInfo}
                    onChange={(e) =>
                      updateTraveller(index, "medicalInfo", e.target.value)
                    }
                    placeholder="Mention relevant medical information, or write None"
                  />
                  <span className="field-hint">
                    Share only information relevant to your safety during the trip.
                  </span>
                </label>
              </div>
            );
          })}
        </div>

        <div className="booking-form-section">
          <div className="booking-section-title">
            <Phone />
            <div>
              <h3>Lead traveller contact</h3>
              <p>We'll use these details for booking updates.</p>
            </div>
          </div>

          <div className="booking-fields-grid">
            <label className="booking-field">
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

            <label className="booking-field">
              Mobile number
              <input
                required
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter your mobile number"
              />
            </label>
          </div>
        </div>

        <div className="booking-form-section">
          <div className="booking-section-title">
            <HeartPulse />
            <div>
              <h3>Emergency contact</h3>
              <p>Someone we can contact if an emergency arises.</p>
            </div>
          </div>

          <div className="booking-fields-grid">
            <label className="booking-field">
              Contact person's name
              <input
                required
                value={emergencyName}
                onChange={(e) => setEmergencyName(e.target.value)}
                placeholder="Emergency contact name"
              />
            </label>

            <label className="booking-field">
              Relationship
              <input
                required
                value={emergencyRelationship}
                onChange={(e) => setEmergencyRelationship(e.target.value)}
                placeholder="e.g. Parent, sibling, friend"
              />
            </label>

            <label className="booking-field full-width">
              Emergency mobile number
              <input
                required
                type="tel"
                value={emergencyPhone}
                onChange={(e) => setEmergencyPhone(e.target.value)}
                placeholder="Emergency contact number"
              />
            </label>
          </div>
        </div>

        <div className="booking-form-section boarding-section">
          <div className="booking-section-title">
            <MapPin />
            <div>
              <h3>Boarding information</h3>
              <p>Your departure details.</p>
            </div>
          </div>

          <div className="boarding-info-card">
            <div>
              <span>Boarding point</span>
              <strong>Miyapur, Hyderabad</strong>
            </div>
            <div>
              <span>Departure</span>
              <strong>17 November 2026 · 6:00 PM</strong>
            </div>
            <div>
              <span>Arrival in Goa</span>
              <strong>18 November · Estimated</strong>
            </div>
          </div>
        </div>

        <div className="goa-payment-summary">
          <div className="booking-section-title">
            <CreditCard />
            <div>
              <h3>Payment summary</h3>
              <p>Review your trip amount before paying.</p>
            </div>
          </div>

          <div className="payment-row">
            <span>Price per traveller</span>
            <strong>{formatRupees(TOTAL_PER_PERSON)}</strong>
          </div>

          <div className="payment-row">
            <span>Number of travellers</span>
            <strong>{travellerCount}</strong>
          </div>

          <div className="payment-row total-row">
            <span>Total trip amount</span>
            <strong>{formatRupees(total)}</strong>
          </div>

          <div className="advance-payment-row">
            <div>
              <span>Full payment payable now</span>
              <strong>{formatRupees(total)}</strong>
            </div>
            <span className="payment-due-tag">Pay now</span>
          </div>

          <div className="payment-deadline">
            <CalendarDays size={19} />
            <p>
              <strong>Payment terms</strong>
              Pay ₹17,999 per traveller at booking. There is no remaining
              balance payment. Booking is subject to payment verification
              and organiser confirmation.
            </p>
          </div>
        </div>

        <div className="booking-rules">
          <div className="rules-heading">
            <FileText size={21} />
            <div>
              <h3>Trip rules & regulations</h3>
              <p>Please review these important guidelines before booking.</p>
            </div>
          </div>

          <details className="rules-details">
            <summary>Read all trip rules <span>+</span></summary>

            <div className="rules-content">
              <div className="rule-item">
                <IdCard />
                <div>
                  <strong>1. Identity documents</strong>
                  <p>
                    Carry your original Aadhaar card throughout the trip.
                    Submit one clear Aadhaar photocopy to the organisers
                    before departure. Keep your original document safe.
                    Carry a driving licence if you have one; it may be
                    required for applicable activities.
                  </p>
                </div>
              </div>

              <div className="rule-item">
                <CalendarDays />
                <div>
                  <strong>2. Age and reporting</strong>
                  <p>
                    Travellers must be 20 years or above on 17 November 2026. There is no maximum age limit.
                    Report at Miyapur, Hyderabad, on 17 November by the
                    communicated reporting time. Arrive at least 30 minutes
                    early. The bus departs at 6:00 PM.
                  </p>
                </div>
              </div>

              <div className="rule-item">
                <Users />
                <div>
                  <strong>3. Group behaviour</strong>
                  <p>
                    Respect fellow travellers, organisers, staff and local
                    residents. Harassment, abuse, fighting or disruptive
                    behaviour will not be tolerated. Follow organiser
                    instructions and inform them before leaving the group
                    or accommodation.
                  </p>
                </div>
              </div>

              <div className="rule-item">
                <ShieldCheck />
                <div>
                  <strong>4. Safety and activities</strong>
                  <p>
                    Follow safety instructions and accommodation rules.
                    Participate in water sports or other activities only
                    through authorised operators and at your own discretion.
                    Do not participate under the influence of alcohol or
                    other intoxicating substances.
                  </p>
                </div>
              </div>

              <div className="rule-item">
                <HeartPulse />
                <div>
                  <strong>5. Health and personal responsibility</strong>
                  <p>
                    Inform organisers about relevant medical conditions,
                    allergies or dietary needs. Take responsibility for
                    personal belongings and follow applicable local laws.
                    Travellers may be responsible for damage they cause
                    to accommodation or other property.
                  </p>
                </div>
              </div>

              <div className="rule-item">
                <MapPin />
                <div>
                  <strong>6. Itinerary changes</strong>
                  <p>
                    The itinerary and activities may change due to weather,
                    traffic, local restrictions, safety concerns or
                    operational requirements. Estimated arrival times
                    are not guaranteed.
                  </p>
                </div>
              </div>

              <div className="rule-item">
                <CreditCard />
                <div>
                  <strong>7. Payment and booking</strong>
                  <p>
                    The full trip amount of ₹17,999 per traveller is payable
                    at booking. A booking is subject to successful payment
                    verification and organiser confirmation. Cancellation
                    and refund requests are governed by the applicable
                    published cancellation policy. Personal expenses,
                    alcohol and optional activities are excluded unless
                    specifically listed as inclusions.
                  </p>
                </div>
              </div>
            </div>
          </details>

          <div className="document-reminder">
            <div className="document-icon">
              <IdCard size={22} />
            </div>
            <div>
              <strong>Documents to carry</strong>
              <p>
                Original Aadhaar card + one photocopy. Driving licence
                if applicable.
              </p>
            </div>
          </div>
        </div>

        <label className="booking-consent">
          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(e) => setAcceptedTerms(e.target.checked)}
          />
          <span>
            I have read and agree to the Trip Rules & Regulations. I confirm
            that all traveller details are accurate, everyone is at least 20
            years old on the departure date, and I understand the document requirements
            and full-payment terms.
            <strong> This agreement is required to proceed with payment.</strong>
          </span>
        </label>

        <button
          className="goa-pay-button"
          type="submit"
          disabled={loading || !acceptedTerms}
        >
          {loading
            ? "Processing..."
            : `Pay ${formatRupees(total)} & Reserve`}
        </button>

        {message && (
          <p role="status" className="goa-payment-message">
            {message}
          </p>
        )}

        {bookingReference && (
          <p className="goa-payment-reference">
            Payment reference: <strong>{bookingReference}</strong>
          </p>
        )}

        <p className="goa-payment-note">
          <ShieldCheck size={17} />
          Payment is subject to successful verification. Your booking awaits
          acknowledgement by the Chalo Mawa Trips organisers. Keep your
          payment reference safe.
        </p>
      </form>
    </section>
  );
}
