
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { trips } from "../data/trips";
import TripCard from "../components/TripCard";
import "../Styles/Trips.css";

export default function Trips() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = [
    "All",
    ...Array.from(new Set(trips.map((trip) => trip.category))),
  ];

  const filteredTrips = useMemo(() => {
    return trips.filter((trip) => {
      const matchesSearch =
        trip.name.toLowerCase().includes(search.toLowerCase()) ||
        trip.destination.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        selectedCategory === "All" ||
        trip.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [search, selectedCategory]);

  return (
    <main className="page-container">
      <section className="page-heading">
        <p className="eyebrow">EXPLORE WITH Chalo Mawa Trips</p>
        <h1>Find your next trail.</h1>
        <p>
          New destinations, shared experiences, and people you'll be glad
          you met along the way.
        </p>
      </section>

      <section className="trip-search-section">
        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="Search by trip or destination..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <div className="category-filters">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={
                selectedCategory === category
                  ? "filter-button active"
                  : "filter-button"
              }
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      <section className="trips-section">
        <div className="section-top">
          <div>
            <h2>Explore our journeys</h2>
            <p>
              {filteredTrips.length}{" "}
              {filteredTrips.length === 1 ? "trip" : "trips"} found
            </p>
          </div>
        </div>

        {filteredTrips.length > 0 ? (
          <div className="trip-grid">
            {filteredTrips.map((trip) => (
              <TripCard key={trip.slug} trip={trip} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <h3>No trips found</h3>
            <p>Try another destination or category.</p>
            <button
              className="btn btn-secondary"
              onClick={() => {
                setSearch("");
                setSelectedCategory("All");
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
