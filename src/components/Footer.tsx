

import { Link } from "react-router-dom";
import { Compass } from "lucide-react";
import "../Styles/Footer.css";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-container">

        <div className="footer-brand">
          <Link to="/" className="brand">
            <Compass size={25} />
            <span>Chalo Mawa Trips</span>
          </Link>

          <p>
            New faces. Unfamiliar places.
            <br />
            Stories worth sharing.
          </p>

          <h3>
            Come as strangers.
            <br />
            Leave with stories.
          </h3>
        </div>

        <div className="footer-column">
          <h4>Explore</h4>
          <Link to="/trips">Explore Trips</Link>
          <Link to="/about">About Us</Link>
          <Link to="/how-it-works">How It Works</Link>
          <Link to="/faq">FAQs</Link>
        </div>

        <div className="footer-column">
          <h4>Information</h4>
          <Link to="/contact">Contact</Link>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms & Conditions</Link>
        </div>

      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} Chalo Mawa Trips. All rights reserved.</p>
        <p>Come as strangers. Leave with stories.</p>
      </div>
    </footer>
  );
}
