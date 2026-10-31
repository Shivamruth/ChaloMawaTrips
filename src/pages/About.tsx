
import { Link } from "react-router-dom";
import { ArrowRight, Compass, Heart, Users } from "lucide-react";
import "../Styles/About.css";

export default function About() {
  return (
    <main className="page-container">
      <section className="page-heading">
        <p className="eyebrow">THE STORY BEHIND THE TRAIL</p>
        <h1>We believe the best journeys bring people together.</h1>
        <p>
          Chalo Mawa Trips is being built around a simple idea: you don't
          need to know everyone before you travel. Sometimes, the best
          connections begin along the way.
        </p>
      </section>

      <section className="about-hero">
        <img
          src="https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=1400"
          alt="Friends enjoying time together outdoors"
        />
      </section>

      <section className="about-story">
        <div>
          <p className="eyebrow">OUR PURPOSE</p>
          <h2>Travel beyond the usual.</h2>
        </div>

        <div>
          <p>
            Chalo Mawa Trips is a travel startup focused on curated group
            journeys for individual travellers. Our idea is to bring people
            together through thoughtfully planned experiences and shared
            discoveries.
          </p>
          <p>
            Whether it's a quiet escape into nature or an adventure in a
            new destination, we want every journey to create opportunities
            for new friendships and meaningful memories.
          </p>
        </div>
      </section>

      <section className="values-section">
        <div className="section-top">
          <div>
            <p className="eyebrow">WHAT WE BELIEVE IN</p>
            <h2>The spirit of Chalo Mawa Trips</h2>
          </div>
        </div>

        <div className="value-grid">
          <article className="value-card">
            <Compass size={30} />
            <h3>Discover more</h3>
            <p>
              Explore places and experiences that take you beyond your
              everyday routine.
            </p>
          </article>

          <article className="value-card">
            <Users size={30} />
            <h3>Connect naturally</h3>
            <p>
              Meet other individual travellers and share the journey
              together.
            </p>
          </article>

          <article className="value-card">
            <Heart size={30} />
            <h3>Travel thoughtfully</h3>
            <p>
              Build journeys around shared experiences, care and respect
              for the places we visit.
            </p>
          </article>
        </div>
      </section>

      <section className="cta-section">
        <p className="eyebrow">READY TO EXPLORE?</p>
        <h2>Your next story could start here.</h2>
        <Link to="/trips" className="btn btn-primary">
          Explore trips <ArrowRight size={18} />
        </Link>
      </section>
    </main>
  );
}
