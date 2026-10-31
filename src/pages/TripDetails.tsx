import GoaBookingCheckout from "../components/GoaBookingCheckout";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  MapPin,
  Bus,
  Users,
  CalendarDays,
  BedDouble,
  Utensils,
  Info,
  ChevronDown
} from "lucide-react";
import { useState } from "react";
import { trips } from "../data/trips";
import "../Styles/TripDetails.css";

export default function TripDetails() {
  const { slug } = useParams();
  const trip = trips.find((item) => item.slug === slug);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  if (!trip) {
    return (
      <main className="empty-state page-container">
        <h2>Trip not found</h2>
        <p>We couldn't find the journey you're looking for.</p>
        <Link to="/trips" className="btn btn-primary">
          <ArrowLeft size={18} /> Explore trips
        </Link>
      </main>
    );
  }

  return (
    <main className="trip-details-page page-container">
      <Link to="/trips" className="back-link">
        <ArrowLeft size={17} /> Back to trips
      </Link>

      {/* HERO */}
      <section className="trip-detail-hero">
        <img src={trip.image} alt={trip.destination} />

        <div className="trip-detail-overlay">
          <span className="trip-status">{trip.status}</span>
          <p className="eyebrow">STRANGER TRAILS JOURNEY</p>
          <h1>{trip.name}</h1>
          <p>
            <MapPin size={17} /> {trip.destination}
          </p>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="trip-detail-intro">
        <div>
          <p className="eyebrow">ABOUT THIS JOURNEY</p>
          <h2>Discover something different.</h2>
          <p>{trip.longDescription || trip.description}</p>
        </div>

        <div className="trip-detail-quick-info">
          <div>
            <Clock size={20} />
            <span>Duration</span>
            <strong>{trip.duration}</strong>
          </div>

          <div>
            <MapPin size={20} />
            <span>Destination</span>
            <strong>{trip.destination}</strong>
          </div>
        </div>
      </section>

      {/* TRIP HIGHLIGHTS */}
      <section className="trip-detail-section">
        <div className="trip-section-heading">
          <p className="eyebrow">THE GOOD STUFF</p>
          <h2>Trip highlights</h2>
          <p>A few experiences this journey is being planned around.</p>
        </div>

        <div className="detail-highlights-grid">
          {trip.highlights.map((highlight, index) => (
            <div className="detail-highlight-card" key={index}>
              <CheckCircle2 size={20} />
              <span>{highlight}</span>
            </div>
          ))}
        </div>
      </section>

      {/* TRAVEL OVERVIEW */}
      {(trip.departureCity ||
        trip.proposedTravelPeriod ||
        trip.groupSize ||
        trip.accommodation) && (
        <section className="trip-detail-section trip-overview-section">
          <div className="trip-section-heading">
            <p className="eyebrow">BEFORE YOU GO</p>
            <h2>The journey at a glance</h2>
          </div>

          <div className="trip-overview-grid">
            {trip.departureCity && (
              <div className="trip-overview-card">
                <Bus size={23} />
                <span>Starting from</span>
                <strong>{trip.departureCity}</strong>
              </div>
            )}

            {trip.proposedTravelPeriod && (
              <div className="trip-overview-card">
                <CalendarDays size={23} />
                <span>Proposed travel period</span>
                <strong>{trip.proposedTravelPeriod}</strong>
              </div>
            )}

            {trip.groupSize && (
              <div className="trip-overview-card">
                <Users size={23} />
                <span>Group size</span>
                <strong>{trip.groupSize}</strong>
              </div>
            )}

            {trip.accommodation && (
              <div className="trip-overview-card">
                <BedDouble size={23} />
                <span>Accommodation plan</span>
                <strong>{trip.accommodation}</strong>
              </div>
            )}
          </div>
        </section>
      )}

      {/* VISUAL ITINERARY */}
      {trip.itinerary && trip.itinerary.length > 0 && (
        <section className="trip-detail-section itinerary-section">
          <div className="trip-section-heading">
            <p className="eyebrow">THE PLAN</p>
            <h2>Explore the journey, day by day.</h2>
            <p>
              Take a visual look at the places planned for each day.
              The final schedule may change once arrangements are confirmed.
            </p>
          </div>

          <div className="itinerary-list">
            {trip.itinerary.map((day, index) => (
              <article className="itinerary-card" key={day.day}>
                <div className="itinerary-day">
                  <span>{day.day}</span>
                  {index !== trip.itinerary!.length - 1 && (
                    <div className="itinerary-line" />
                  )}
                </div>

                <div className="itinerary-content">
                  <h3>{day.title}</h3>
                  <p>{day.description}</p>

                  {/* DESTINATION PHOTOS */}
                  {day.photos && day.photos.length > 0 && (
                    <div className="itinerary-photos">
                      {day.photos.map((photo, photoIndex) => (
                        <figure
                          className="itinerary-photo"
                          key={`${day.day}-${photoIndex}`}
                        >
                          <img
                            src={photo.image}
                            alt={photo.alt}
                            loading="lazy"
                          />
                          <figcaption>{photo.place}</figcaption>
                        </figure>
                      ))}
                    </div>
                  )}

                  {/* ACTIVITIES */}
                  <div className="itinerary-activities">
                    <h4>What's planned</h4>

                    <ul>
                      {day.activities.map((activity, activityIndex) => (
                        <li key={activityIndex}>
                          <CheckCircle2 size={16} />
                          <span>{activity}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {day.note && (
                    <div className="itinerary-note">
                      <Info size={16} />
                      <span>{day.note}</span>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>

          <p className="itinerary-disclaimer">
            This is a proposed itinerary, not a confirmed schedule.
            The sequence and availability of activities may change.
          </p>
        </section>
      )}

      {/* FOOD PLAN */}
      {trip.foodPlan && trip.foodPlan.length > 0 && (
        <section className="trip-detail-section">
          <div className="trip-section-heading">
            <p className="eyebrow">A TASTE OF THE TRAIL</p>
            <h2>Food along the way.</h2>
            <p>
              The current food plan is an outline. Final meals and dining
              arrangements will be shared before confirmation.
            </p>
          </div>

          <div className="trip-list-panel">
            <div className="trip-list-icon">
              <Utensils size={25} />
            </div>

            <ul>
              {trip.foodPlan.map((item, index) => (
                <li key={index}>
                  <CheckCircle2 size={17} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* INCLUSIONS AND EXCLUSIONS */}
      {(trip.proposedInclusions || trip.potentialExclusions) && (
        <section className="trip-detail-section">
          <div className="trip-section-heading">
            <p className="eyebrow">KNOW BEFORE YOU GO</p>
            <h2>What's in the plan?</h2>
            <p>
              These are proposed package components, not confirmed inclusions
              or exclusions. The final package will specify exactly what is
              covered.
            </p>
          </div>

          <div className="inclusion-exclusion-grid">
            {trip.proposedInclusions && (
              <div className="package-list-card">
                <h3>Proposed inclusions</h3>
                <ul>
                  {trip.proposedInclusions.map((item, index) => (
                    <li key={index}>
                      <CheckCircle2 size={17} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {trip.potentialExclusions && (
              <div className="package-list-card exclusion-card">
                <h3>Potential exclusions</h3>
                <ul>
                  {trip.potentialExclusions.map((item, index) => (
                    <li key={index}>
                      <Info size={17} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      {/* IMPORTANT INFORMATION */}
      {trip.importantInformation &&
        trip.importantInformation.length > 0 && (
          <section className="trip-detail-section important-info-section">
            <div className="trip-section-heading">
              <p className="eyebrow">A FEW IMPORTANT THINGS</p>
              <h2>Before you express interest.</h2>
            </div>

            <div className="important-info-list">
              {trip.importantInformation.map((item, index) => (
                <div className="important-info-item" key={index}>
                  <Info size={18} />
                  <p>{item}</p>
                </div>
              ))}
            </div>
          </section>
        )}

      {/* FAQ */}
      {trip.faqs && trip.faqs.length > 0 && (
        <section className="trip-detail-section trip-faq-section">
          <div className="trip-section-heading">
            <p className="eyebrow">GOT QUESTIONS?</p>
            <h2>Frequently asked questions.</h2>
          </div>

          <div className="trip-faq-list">
            {trip.faqs.map((faq, index) => (
              <article className="trip-faq-item" key={index}>
                <button
                  type="button"
                  className="trip-faq-question"
                  onClick={() =>
                    setOpenFaq(openFaq === index ? null : index)
                  }
                  aria-expanded={openFaq === index}
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    size={20}
                    className={
                      openFaq === index
                        ? "faq-chevron open"
                        : "faq-chevron"
                    }
                  />
                </button>

                {openFaq === index && (
                  <div className="trip-faq-answer">
                    <p>{faq.answer}</p>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

     
      {/* FINAL CTA */}
      <section className="trip-detail-cta">
        <p className="eyebrow">YOUR NEXT STORY COULD START HERE</p>

        {trip.slug === "goa" ? (
          <>
            <h2>Come as a stranger. Leave with stories.</h2>
            <p>
              Your Goa adventure awaits! Reserve your place with a
              70% advance payment.
            </p>

            <GoaBookingCheckout />

            <span>
              Your booking is subject to successful payment verification
              and confirmation by Stranger Trails.
            </span>
          </>
        ) : (
          <>
            <h2>Interested in joining the trail?</h2>
            <p>
              Tell us you're interested. We'll share further details
              when the journey and arrangements are finalised.
            </p>

            <Link
              to={`/enquire/${trip.slug}`}
              className="btn btn-primary"
            >
              I'm interested <ArrowRight size={18} />
            </Link>

            <span>
              This is an expression of interest, not a confirmed
              booking or payment.
            </span>
          </>
        )}
      </section>
    </main>
  );
}
