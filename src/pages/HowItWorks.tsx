
import { Link } from "react-router-dom";
import { ArrowRight, Search, MessageCircle, Route } from "lucide-react";

const steps = [
  {
    number: "01",
    icon: Search,
    title: "Explore the journeys",
    description:
      "Browse our planned destinations and discover the experiences that interest you.",
  },
  {
    number: "02",
    icon: MessageCircle,
    title: "Send an enquiry",
    description:
      "Tell us which trip interests you and share your contact details. Each enquiry is for one individual traveller.",
  },
  {
    number: "03",
    icon: Route,
    title: "Get the details",
    description:
      "Once a trip is finalised, the confirmed dates, pricing, arrangements and next steps can be shared with interested travellers.",
  },
];

export default function HowItWorks() {
  return (
    <main className="page-container">
      <section className="page-heading">
        <p className="eyebrow">SIMPLE. THOUGHTFUL. SHARED.</p>
        <h1>How Chalo Mawa Trips works.</h1>
        <p>
          From discovering a destination to expressing your interest,
          getting started is simple.
        </p>
      </section>

      <section className="steps-grid">
        {steps.map((step) => {
          const Icon = step.icon;

          return (
            <article className="step-card" key={step.number}>
              <span className="step-number">{step.number}</span>
              <Icon size={32} />
              <h2>{step.title}</h2>
              <p>{step.description}</p>
            </article>
          );
        })}
      </section>

      <section className="how-note">
        <h2>A quick note about enquiries</h2>
        <p>
          Sending an enquiry does not reserve a place, confirm a trip or
          require payment. A trip becomes ready for booking only after its
          arrangements and details have been finalised and communicated.
        </p>
      </section>

      <section className="cta-section">
        <p className="eyebrow">YOUR JOURNEY BEGINS WITH CURIOSITY</p>
        <h2>Find a destination that calls to you.</h2>
        <Link to="/trips" className="btn btn-primary">
          Explore trips <ArrowRight size={18} />
        </Link>
      </section>
    </main>
  );
}
