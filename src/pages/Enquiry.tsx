
import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Send } from "lucide-react";

import { trips } from "../data/trips";
import { supabase } from "../lib/supabase";
import "../Styles/Enquiry.css";

export default function Enquiry() {
  const { slug } = useParams();
  const navigate = useNavigate();

  // Find the selected trip
  const trip = trips.find((item) => item.slug === slug);

  // Form state
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    travelDate: "",
    city: "",
    specialRequests: "",
    consent: false,
  });

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Handle invalid trip URL
  if (!trip) {
    return (
      <main className="empty-state page-container">
        <h2>Trip not found</h2>
        <p>Sorry, we couldn't find the trip you're looking for.</p>

        <Link to="/trips" className="btn btn-primary">
          <ArrowLeft size={18} />
          Explore trips
        </Link>
      </main>
    );
  }

  // TypeScript now knows this trip exists
  const selectedTrip = trip;

  // Handle input changes
  function handleChange(
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value, type } = event.target;

    const newValue =
      type === "checkbox"
        ? (event.target as HTMLInputElement).checked
        : value;

    setFormData((previous) => ({
      ...previous,
      [name]: newValue,
    }));
  }

  // Submit enquiry to Supabase
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    if (!supabase) {
      setErrorMessage(
        "The enquiry service is not configured. Please try again later."
      );
      return;
    }

    if (!formData.consent) {
      setErrorMessage(
        "Please agree to the consent statement before submitting."
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase
        .from("trip_enquiries")
        .insert({
          name: formData.fullName.trim(),
          email: formData.email.trim().toLowerCase(),
          phone: formData.phone.trim(),
          preferred_destination: selectedTrip.name,
          travel_period: formData.travelDate || null,
          traveller_count: 1,
          city: formData.city.trim() || null,
          message: formData.specialRequests.trim() || null,
          consent: formData.consent,
        });

      if (error) {
        console.error("Supabase error:", error);

        setErrorMessage(
          "We couldn't submit your enquiry. Please try again."
        );
        return;
      }

      // Navigate only after successful database insertion
      navigate("/enquiry-success", {
        state: {
          tripName: selectedTrip.name,
          travellerName: formData.fullName.trim(),
        },
      });
    } catch (error) {
      console.error("Unexpected submission error:", error);

      setErrorMessage(
        "Something went wrong. Please check your connection and try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="page-container enquiry-page">

      {/* Back link */}
      <Link
        to={`/trips/${selectedTrip.slug}`}
        className="back-link"
      >
        <ArrowLeft size={17} />
        Back to trip details
      </Link>

      {/* Page heading */}
      <section className="page-heading">
        <p className="eyebrow">TAKE THE FIRST STEP</p>

        <h1>Start your journey.</h1>

        <p>
          Tell us a little about yourself. We'll use these details to
          understand your interest in this group trip.
        </p>
      </section>

      <div className="enquiry-layout">

        {/* Enquiry form */}
        <form
          className="enquiry-form"
          onSubmit={handleSubmit}
        >
          <h2>Your details</h2>

          <p className="form-description">
            Fields marked with * are required.
          </p>

          {/* Full name */}
          <div className="form-group">
            <label htmlFor="fullName">Full name *</label>

            <input
              id="fullName"
              name="fullName"
              type="text"
              placeholder="Enter your full name"
              value={formData.fullName}
              onChange={handleChange}
              maxLength={120}
              autoComplete="name"
              required
            />
          </div>

          {/* Email and phone */}
          <div className="form-row">

            <div className="form-group">
              <label htmlFor="email">Email address *</label>

              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                maxLength={254}
                autoComplete="email"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone number *</label>

              <input
                id="phone"
                name="phone"
                type="tel"
                placeholder="Enter your phone number"
                value={formData.phone}
                onChange={handleChange}
                autoComplete="tel"
                required
              />
            </div>

          </div>

          {/* Preferred travel date */}
          <div className="form-group">
            <label htmlFor="travelDate">
              Preferred travel date (optional)
            </label>

            <input
              id="travelDate"
              name="travelDate"
              type="date"
              value={formData.travelDate}
              onChange={handleChange}
            />
          </div>

          {/* City */}
          <div className="form-group">
            <label htmlFor="city">Your city (optional)</label>

            <input
              id="city"
              name="city"
              type="text"
              placeholder="Where are you travelling from?"
              value={formData.city}
              onChange={handleChange}
              maxLength={120}
              autoComplete="address-level2"
            />
          </div>

          {/* Special requests */}
          <div className="form-group">
            <label htmlFor="specialRequests">
              Anything you'd like us to know? (optional)
            </label>

            <textarea
              id="specialRequests"
              name="specialRequests"
              rows={4}
              placeholder="Share your questions or special requests..."
              value={formData.specialRequests}
              onChange={handleChange}
              maxLength={2000}
            />
          </div>

          {/* Consent */}
          <label className="consent-label">
            <input
              type="checkbox"
              name="consent"
              checked={formData.consent}
              onChange={handleChange}
              required
            />

            <span>
              I agree to be contacted about this trip enquiry and understand
              that submitting this form does not confirm a booking.
            </span>
          </label>

          {/* Error message */}
          {errorMessage && (
            <p className="enquiry-error" role="alert">
              {errorMessage}
            </p>
          )}

          {/* Submit button */}
          <button
            type="submit"
            className="btn btn-primary submit-button"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Submitting..." : "Submit enquiry"}
            <Send size={17} />
          </button>

        </form>

        {/* Selected trip summary */}
        <aside className="enquiry-summary">

          <img
            src={selectedTrip.image}
            alt={selectedTrip.destination}
          />

          <div className="enquiry-summary-content">

            <p className="eyebrow">YOUR SELECTED TRIP</p>

            <h3>{selectedTrip.name}</h3>

            <p>{selectedTrip.destination}</p>

            <div className="detail-info">
              <span>Duration</span>
              <strong>{selectedTrip.duration}</strong>
            </div>

            <div className="detail-info">
              <span>Status</span>
              <strong>{selectedTrip.status}</strong>
            </div>

            <p className="sidebar-note">
              No payment is required at this stage. This form only expresses
              your interest in the trip.
            </p>

          </div>
        </aside>

      </div>
    </main>
  );
}
