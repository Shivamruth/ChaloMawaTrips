
import { useState } from "react";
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
  ChevronDown,
  Waves,
  PartyPopper,
  Bike,
  Martini,
  Camera,
  Palmtree,
  Sparkles,
} from "lucide-react";

import GoaBookingCheckout from "../components/GoaBookingCheckout";
import { trips } from "../data/trips";
import "../Styles/TripDetails.css";

const goaPlaces = [
  {
    name: "Dudhsagar Waterfalls",
    category: "Nature escape",
    image: "https://images.unsplash.com/photo-1432405972618-c60b0225b8f9?w=900",
  },
  {
    name: "Candolim Beach",
    category: "Beach time",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900",
  },
  {
    name: "Fort Aguada",
    category: "Heritage",
    image: "https://images.unsplash.com/photo-1518509562904-e7ef99cdcc86?w=900",
  },
  {
    name: "Chapora Fort",
    category: "Scenic views",
    image: "https://images.unsplash.com/photo-1473116763249-2faaef81ccda?w=900",
  },
  {
    name: "Anjuna Beach",
    category: "Beach vibes",
    image: "https://images.unsplash.com/photo-1519046904884-53103b34b206?w=900",
  },
  {
    name: "Panjim & Fontainhas",
    category: "Culture and colours",
    image: "https://images.unsplash.com/photo-1518005020951-eccb494ad742?w=900",
  },
];

const goaExperiences = [
  { icon: <Users size={25} />, title: "20+ People", description: "Meet new people and make memories together." },
  { icon: <BedDouble size={25} />, title: "Premium Stays", description: "Relax and recharge during your getaway." },
  { icon: <Bus size={25} />, title: "Comfortable Travel", description: "Travel together from Hyderabad to Goa." },
  { icon: <PartyPopper size={25} />, title: "Club Nights", description: "Enjoy music, nightlife and beach parties." },
  { icon: <Waves size={25} />, title: "Poolside Fun", description: "Make time for a little fun and relaxation." },
  { icon: <Bike size={25} />, title: "Bike Trip", description: "Explore Goa and enjoy the ride." },
  { icon: <Martini size={25} />, title: "House Party", description: "A private-venue house party experience." },
  { icon: <Utensils size={25} />, title: "Food Included", description: "Breakfast, lunch and dinner as advertised." },
];

export default function TripDetails() {
  const { slug } = useParams();
  const trip = trips.find((item) => item.slug === slug);

  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [showBookingForm, setShowBookingForm] = useState(false);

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

  const isGoa = trip.slug === "goa";

  return (
    <main className={`trip-details-page ${isGoa ? "goa-details-page" : ""}`}>
      <div className="trip-details-container">

        <Link to="/trips" className="back-link">
          <ArrowLeft size={17} /> Back to trips
        </Link>

        {/* HERO */}
        <section className="trip-detail-hero">
          <img src={trip.image} alt={trip.destination} />

          <div className="trip-detail-overlay">
            <span className="trip-status">{trip.status}</span>

            <p className="eyebrow">
              CHALOMAWATRIP PRESENTS
            </p>

            <h1>{isGoa ? "Goa Getaway" : trip.name}</h1>

            <p className="hero-destination">
              <MapPin size={18} /> {trip.destination}
            </p>

            {isGoa && (
              <div className="hero-trip-tags">
                <span>4 Nights / 5 Days</span>
                <span>Group Adventure</span>
                <span>Beach • Travel • Memories</span>
              </div>
            )}

            <a href="#trip-booking" className="hero-book-button">
              Explore this trip <ArrowRight size={18} />
            </a>
          </div>

          {isGoa && (
            <div className="hero-side-note">
              <span>Not just a trip...</span>
              <strong>It's a story you'll tell forever.</strong>
            </div>
          )}
        </section>

        {/* INTRODUCTION */}
        <section className="trip-detail-intro">
          <div className="trip-intro-copy">
            <p className="eyebrow">YOUR NEXT GETAWAY</p>

            <h2>
              {isGoa
                ? "Not just a trip. A whole lot of stories."
                : "Discover something different."}
            </h2>

            <p>{trip.longDescription || trip.description}</p>

            {isGoa && (
              <p className="goa-intro-extra">
                Come with your friends or come solo. Meet new people,
                explore beautiful places and enjoy Goa together.
              </p>
            )}
          </div>

          <div className="trip-detail-quick-info">
            <div>
              <Clock size={22} />
              <span>Duration</span>
              <strong>{isGoa ? "4 Nights / 5 Days" : trip.duration}</strong>
            </div>

            <div>
              <MapPin size={22} />
              <span>Destination</span>
              <strong>{trip.destination}</strong>
            </div>

            {isGoa && (
              <>
                <div>
                  <CalendarDays size={22} />
                  <span>Departure</span>
                  <strong>17 November • 6 PM</strong>
                </div>

                <div>
                  <Users size={22} />
                  <span>Arrival</span>
                  <strong>18 November • 12 Noon</strong>
                </div>
              </>
            )}
          </div>
        </section>

        {/* EXPERIENCES */}
        {isGoa && (
          <section className="goa-experiences-section">
            <div className="trip-section-heading">
              <p className="eyebrow">MORE THAN JUST SIGHTSEEING</p>
              <h2>What makes this getaway special?</h2>
              <p>
                From comfortable travel to beach parties, here's a glimpse
                of the experiences featured in our Goa getaway.
              </p>
            </div>

            <div className="goa-experiences-grid">
              {goaExperiences.map((experience) => (
                <article className="goa-experience-card" key={experience.title}>
                  <div className="goa-experience-icon">{experience.icon}</div>
                  <h3>{experience.title}</h3>
                  <p>{experience.description}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* DESTINATIONS */}
        {isGoa && (
          <section className="goa-places-section">
            <div className="trip-section-heading">
              <p className="eyebrow">PLACES TO EXPLORE</p>
              <h2>Goa is calling. Are you coming?</h2>
              <p>
                Discover beaches, waterfalls, heritage spots and colourful streets.
              </p>
            </div>

            <div className="goa-places-grid">
              {goaPlaces.map((place, index) => (
                <article className="goa-place-card" key={place.name}>
                  <div className="goa-place-image">
                    <img src={place.image} alt={place.name} loading="lazy" />
                    <span className="goa-place-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="goa-place-info">
                    <span>{place.category}</span>
                    <h3>{place.name}</h3>
                  </div>
                </article>
              ))}
            </div>

            <p className="goa-places-note">
              <Info size={16} />
              Places and activities are planned highlights. Final visits and
              schedules are subject to arrangements and availability.
            </p>
          </section>
        )}

        {/* HIGHLIGHTS */}
        <section className="trip-detail-section">
          <div className="trip-section-heading">
            <p className="eyebrow">THE GOOD STUFF</p>
            <h2>Trip highlights</h2>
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
        {(trip.departureCity || trip.proposedTravelPeriod ||
          trip.groupSize || trip.accommodation) && (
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
                  <span>Travel period</span>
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

        {/* COLLAPSIBLE ITINERARY */}
        {trip.itinerary && trip.itinerary.length > 0 && (
          <section className="trip-detail-section compact-section">
            <details className="trip-expandable">
              <summary>
                <div>
                  <span className="eyebrow">THE PLAN</span>
                  <h2>Explore the journey, day by day</h2>
                  <p>Open to view the complete itinerary.</p>
                </div>
                <ChevronDown className="expand-icon" />
              </summary>

              <div className="expandable-content">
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
              </div>
            </details>
          </section>
        )}

        {/* COLLAPSIBLE FOOD PLAN */}
        {trip.foodPlan && trip.foodPlan.length > 0 && (
          <section className="trip-detail-section compact-section">
            <details className="trip-expandable">
              <summary>
                <div>
                  <span className="eyebrow">A TASTE OF THE TRAIL</span>
                  <h2>Food along the way</h2>
                  <p>Open to view the current food plan.</p>
                </div>
                <ChevronDown className="expand-icon" />
              </summary>

              <div className="expandable-content">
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
              </div>
            </details>
          </section>
        )}

        {/* COLLAPSIBLE INCLUSIONS */}
        {(trip.proposedInclusions || trip.potentialExclusions) && (
          <section className="trip-detail-section compact-section">
            <details className="trip-expandable">
              <summary>
                <div>
                  <span className="eyebrow">KNOW BEFORE YOU GO</span>
                  <h2>What's in the plan?</h2>
                  <p>Open to view proposed inclusions and exclusions.</p>
                </div>
                <ChevronDown className="expand-icon" />
              </summary>

              <div className="expandable-content">
                <p className="expandable-disclaimer">
                  These are proposed package components, not confirmed
                  inclusions or exclusions. The final package will specify
                  exactly what is covered.
                </p>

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
              </div>
            </details>
          </section>
        )}

        {/* COLLAPSIBLE IMPORTANT INFORMATION */}
        {trip.importantInformation &&
          trip.importantInformation.length > 0 && (
            <section className="trip-detail-section compact-section">
              <details className="trip-expandable">
                <summary>
                  <div>
                    <span className="eyebrow">PLEASE READ</span>
                    <h2>Important information</h2>
                    <p>Open to read the important travel details.</p>
                  </div>
                  <ChevronDown className="expand-icon" />
                </summary>

                <div className="expandable-content">
                  <div className="important-info-list">
                    {trip.importantInformation.map((item, index) => (
                      <div className="important-info-item" key={index}>
                        <Info size={18} />
                        <p>{item}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </details>
            </section>
          )}

        {/* FAQ */}
        {trip.faqs && trip.faqs.length > 0 && (
          <section className="trip-detail-section trip-faq-section">
            <div className="trip-section-heading">
              <p className="eyebrow">GOT QUESTIONS?</p>
              <h2>Frequently asked questions</h2>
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
                        openFaq === index ? "faq-chevron open" : "faq-chevron"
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

        {/* BOOKING */}
        <section className="trip-detail-cta" id="trip-booking">
          <div className="booking-cta-decoration">
            <Sparkles size={24} />
            <Palmtree size={38} />
          </div>

          <p className="eyebrow">YOUR NEXT STORY COULD START HERE</p>

          {isGoa ? (
            <>
              <h2>Come as strangers. Leave with stories.</h2>

              <p>
                Your Goa getaway awaits. Ready to reserve your place?
              </p>

              <button
                type="button"
                className="booking-toggle-button"
                onClick={() => setShowBookingForm((previous) => !previous)}
                aria-expanded={showBookingForm}
              >
                {showBookingForm ? "Close Booking Form" : "Book Now – As a Stranger"}
                <ArrowRight size={18} />
              </button>

              {showBookingForm && (
                <div className="booking-form-wrapper">
                  <GoaBookingCheckout />
                </div>
              )}

              <span>
                Your booking is subject to successful payment verification
                and confirmation by ChaloMawaTrip.
              </span>
            </>
          ) : (
            <>
              <h2>Interested in joining the journey?</h2>

              <p>
                Tell us you're interested. We'll share further details
                when the journey and arrangements are finalised.
              </p>

              <Link to={`/enquire/${trip.slug}`} className="btn btn-primary">
                I'm interested <ArrowRight size={18} />
              </Link>

              <span>
                This is an expression of interest, not a confirmed booking
                or payment.
              </span>
            </>
          )}
        </section>

        <div className="trip-details-footer-note">
          <Camera size={18} />
          <span>CHALOMAWATRIP • TRAVEL • EXPLORE • MAKE MEMORIES</span>
        </div>
      </div>
    </main>
  );
}
