
import { useState } from "react";
import { Mail, MessageCircle, Send } from "lucide-react";

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <main className="page-container">
      <section className="page-heading">
        <p className="eyebrow">WE'RE HERE TO HELP</p>
        <h1>Let's start a conversation.</h1>
        <p>
          Have a question about a journey or want to know more about
          Chalo Mawa Trips? Send us a message.
        </p>
      </section>

      <section className="contact-layout">
        <div className="contact-info">
          <div className="contact-info-icon">
            <MessageCircle size={28} />
          </div>

          <h2>Every great journey starts with a conversation.</h2>

          <p>
            Whether you're curious about a destination, have a suggestion,
            or simply want to know more, we'd love to hear from you.
          </p>

          <div className="contact-method">
            <Mail size={21} />
            <div>
              <strong>Send us a message</strong>
              <p>Use the contact form to reach out.</p>
            </div>
          </div>
        </div>

        <form className="contact-form" onSubmit={handleSubmit}>
          {submitted ? (
            <div className="contact-success">
              <h2>Thank you for reaching out!</h2>
              <p>
                Your message has been submitted in this frontend
                demonstration. It has not been sent or saved yet.
              </p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setSubmitted(false);
                  setFormData({
                    name: "",
                    email: "",
                    subject: "",
                    message: "",
                  });
                }}
              >
                Send another message
              </button>
            </div>
          ) : (
            <>
              <h2>Send a message</h2>

              <div className="form-group">
                <label htmlFor="contact-name">Your name *</label>
                <input
                  id="contact-name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your name"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="contact-email">Email address *</label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="contact-subject">Subject *</label>
                <input
                  id="contact-subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="What would you like to discuss?"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="contact-message">Message *</label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Write your message..."
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary submit-button">
                Send message <Send size={17} />
              </button>
            </>
          )}
        </form>
      </section>
    </main>
  );
}
