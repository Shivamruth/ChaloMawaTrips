
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X, ArrowRight, Compass } from "lucide-react";
import "../Styles/Header.css";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <div className="nav-container">
        <Link to="/" className="brand" onClick={closeMenu}>
          <span className="brand-icon">
            <Compass size={27} />
          </span>

          <span className="brand-name">
            <strong>ChaloMawaTrip</strong>
            <small>TRAVEL • EXPLORE • MAKE MEMORIES</small>
          </span>
        </Link>

        <button
          className="mobile-menu"
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <nav className={menuOpen ? "nav-links open" : "nav-links"}>
          <NavLink to="/trips" onClick={closeMenu}>
            Explore Trips
          </NavLink>

          <NavLink to="/about" onClick={closeMenu}>
            About Us
          </NavLink>

          <NavLink to="/how-it-works" onClick={closeMenu}>
            How It Works
          </NavLink>

          <NavLink to="/faq" onClick={closeMenu}>
            FAQs
          </NavLink>

          <Link to="/trips" className="nav-button" onClick={closeMenu}>
            Find Your Trip <ArrowRight size={16} />
          </Link>
        </nav>
      </div>
    </header>
  );
}
