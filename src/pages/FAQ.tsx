
import { useState } from "react";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    question: "What is Chalo Mawa Trips?",
    answer:
      "Chalo Mawa Trips is a travel startup focused on curated group journeys for individual travellers who want to explore destinations and meet new people.",
  },
  {
    question: "Can I join a trip alone?",
    answer:
      "Yes. The concept is designed for individual travellers. You can express interest in a trip on your own.",
  },
  {
    question: "Do I need to know the other travellers?",
    answer:
      "No. The idea is to bring individual travellers together so they can share a group travel experience.",
  },
  {
    question: "Does submitting an enquiry confirm my booking?",
    answer:
      "No. An enquiry only expresses your interest. It does not reserve a place, confirm a booking or require payment.",
  },
  {
    question: "Where can I find trip dates and prices?",
    answer:
      "Trip dates, pricing and final arrangements will be published or shared once they have been confirmed.",
  },
  {
    question: "What is the age requirement for the Goa trip?",
    answer:
      "All travellers must be 20 years or above on the 17 November 2026 departure date. There is no maximum age limit.",
  },
  {
    question: "Can I ask questions before expressing interest?",
    answer:
      "Yes. You can use the Contact page to send a question or ask for more information.",
  },
];

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <main className="page-container">
      <section className="page-heading">
        <p className="eyebrow">GOOD QUESTIONS, CLEAR ANSWERS</p>
        <h1>Frequently asked questions.</h1>
        <p>
          Here's some information to help you understand how Stranger
          Trails works.
        </p>
      </section>

      <section className="faq-list">
        {faqs.map((faq, index) => (
          <article className="faq-item" key={faq.question}>
            <button
              type="button"
              className="faq-question"
              onClick={() =>
                setOpenIndex(openIndex === index ? null : index)
              }
              aria-expanded={openIndex === index}
            >
              <span>{faq.question}</span>
              <ChevronDown
                size={20}
                className={openIndex === index ? "faq-chevron open" : "faq-chevron"}
              />
            </button>

            {openIndex === index && (
              <div className="faq-answer">
                <p>{faq.answer}</p>
              </div>
            )}
          </article>
        ))}
      </section>
    </main>
  );
}
