
import { Link } from "react-router-dom";
import { MapPin, Clock, ArrowUpRight } from "lucide-react";
import type { Trip } from "../data/trips";
import "../Styles/TripCard.css";

type TripCardProps = {
  trip: Trip;
};

export default function TripCard({ trip }: TripCardProps) {
  return (
    <article className="trip-card">

      <Link
        to={`/trips/${trip.slug}`}
        className="trip-image"
        aria-label={`Explore ${trip.name}`}
      >
        <img src={trip.image} alt={trip.name} />

        <span className="trip-status">
          {trip.status}
        </span>

        <span className="trip-image-arrow">
          <ArrowUpRight size={21} />
        </span>
      </Link>

      <div className="trip-card-content">

        <div className="trip-meta">
          <span className="trip-category">
            {trip.category}
          </span>

          <span className="trip-location">
            <MapPin size={15} />
            {trip.destination}
          </span>
        </div>

        <h3 className="trip-card-title">
          <Link to={`/trips/${trip.slug}`}>
            {trip.name}
          </Link>
        </h3>

        <p className="trip-card-description">
          {trip.description}
        </p>

        <div className="trip-card-bottom">
          <span className="trip-duration">
            <Clock size={16} />
            {trip.duration}
          </span>

          <Link
            to={`/trips/${trip.slug}`}
            className="trip-explore-link"
          >
            Explore <ArrowUpRight size={17} />
          </Link>
        </div>

      </div>
    </article>
  );
}
