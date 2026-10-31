
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Compass,
  Users,
  Map,
  Heart,
  MapPin,
  Sparkles,
  MoveRight,
} from "lucide-react";

import { trips } from "../data/trips";
import TripCard from "../components/TripCard";
import "../Styles/Home.css";

export default function Home() {
  const featuredTrips = trips.slice(0, 3);
  const heroTrip = trips.find((trip) => trip.slug === "goa") ?? trips[0];

  return (
    <main className="home-page">
      {/* HERO SECTION */}
      <section
        className="home-hero"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(13, 43, 39, 0.82), rgba(13, 43, 39, 0.35)), url("${heroTrip.image}")`,
        }}
      >
        <div className="home-hero-content">
          <span className="home-hero-tag">
            <Compass size={16} />
            TRAVEL DIFFERENTLY
          </span>

          <h1>
            Come as strangers.
            <br />
            <span>Leave with stories.</span>
          </h1>

          <p>
            Discover new places, meet like-minded people and make memories
            that stay long after the journey ends.
          </p>

          <div className="home-hero-actions">
            <Link to="/trips" className="home-primary-button">
              Find Your Trip <ArrowRight size={18} />
            </Link>

            <Link to="/about" className="home-text-button">
              Discover our story <MoveRight size={18} />
            </Link>
          </div>

          <div className="home-hero-note">
            Curated group journeys for individual travellers.
          </div>
        </div>

        <div className="home-hero-bottom">
          <span>NEW PLACES</span>
          <span className="hero-dot" />
          <span>NEW PEOPLE</span>
          <span className="hero-dot" />
          <span>NEW STORIES</span>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="home-intro section-container">
        <div className="home-intro-label">
          <span className="home-section-kicker">A DIFFERENT WAY TO TRAVEL</span>
        </div>

        <div className="home-intro-content">
          <h2>
            You don't need a travel group.
            <br />
            <span>You just need to start somewhere.</span>
          </h2>

          <p>
            Chalo Mawa Trips brings individual travellers together through
            thoughtfully planned group journeys. Whether you're travelling
            solo or simply looking to meet new people, there's a trail waiting
            to be explored.
          </p>

          <Link to="/about" className="home-inline-link">
            Get to know us <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      {/* FEATURED TRIPS */}
      <section className="home-trips-section">
        <div className="section-container">
          <div className="home-section-heading">
            <div>
              <span className="home-section-kicker">YOUR NEXT ADVENTURE</span>
              <h2>Find your kind of escape.</h2>
              <p>
                From coastal days to mountain air, discover the journeys
                we're dreaming up.
              </p>
            </div>

            <Link to="/trips" className="home-view-all">
              View all journeys <ArrowRight size={17} />
            </Link>
          </div>

          <div className="home-featured-grid">
            {featuredTrips.map((trip) => (
              <TripCard key={trip.slug} trip={trip} />
            ))}
          </div>
        </div>
      </section>

      {/* WHY Chalo Mawa Trips */}
      <section className="home-why-section">
        <div className="section-container">
          <div className="home-centered-heading">
            <span className="home-section-kicker">MORE THAN JUST A TRIP</span>
            <h2>It's about who you meet along the way.</h2>
            <p>
              The best travel memories aren't always about the destination.
              Sometimes, they're about the people who become part of the story.
            </p>
          </div>

          <div className="home-benefits-grid">
            <article className="home-benefit-card">
              <div className="home-benefit-icon">
                <Users size={25} />
              </div>
              <h3>Come solo, belong together</h3>
              <p>
                You can join as an individual traveller and experience the
                journey alongside a group of new people.
              </p>
            </article>

            <article className="home-benefit-card">
              <div className="home-benefit-icon">
                <Map size={25} />
              </div>
              <h3>Journeys with a plan</h3>
              <p>
                Explore thoughtfully structured itineraries designed to
                balance sightseeing, shared experiences and free time.
              </p>
            </article>

            <article className="home-benefit-card">
              <div className="home-benefit-icon">
                <Heart size={25} />
              </div>
              <h3>Experiences worth sharing</h3>
              <p>
                Discover places, try new things and create stories with
                people you might never have met otherwise.
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="home-how-section section-container">
        <div className="home-how-heading">
          <span className="home-section-kicker">YOUR JOURNEY STARTS HERE</span>
          <h2>Three steps to a new story.</h2>
          <p>
            Getting started is simple. Find a journey that interests you
            and take the first step.
          </p>
        </div>

        <div className="home-steps-grid">
          <article className="home-step">
            <span className="home-step-number">01</span>
            <div className="home-step-icon">
              <MapPin size={23} />
            </div>
            <h3>Explore journeys</h3>
            <p>
              Browse destinations and discover the trips currently being
              planned.
            </p>
          </article>

          <article className="home-step">
            <span className="home-step-number">02</span>
            <div className="home-step-icon">
              <Sparkles size={23} />
            </div>
            <h3>Share your interest</h3>
            <p>
              Send us an enquiry about the journey you'd like to be part of.
            </p>
          </article>

          <article className="home-step">
            <span className="home-step-number">03</span>
            <div className="home-step-icon">
              <Users size={23} />
            </div>
            <h3>Get ready to connect</h3>
            <p>
              Once arrangements are finalised, we'll share the details and
              next steps with interested travellers.
            </p>
          </article>
        </div>

        <div className="home-how-link">
          <Link to="/how-it-works" className="home-inline-link">
            Learn how it works <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="home-cta-section">
        <div className="home-cta-content">
          <span className="home-section-kicker">THE WORLD IS BETTER SHARED</span>
          <h2>Your next story could start with a stranger.</h2>
          <p>
            Take a look at our upcoming journeys and tell us where you'd
            like to go.
          </p>

          <Link to="/trips" className="home-primary-button">
            Explore journeys <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </main>
  );
}
