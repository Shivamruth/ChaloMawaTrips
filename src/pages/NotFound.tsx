
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <main className="empty-state page-container not-found">
      <p className="eyebrow">404 — WRONG TRAIL</p>
      <h1>Looks like you've wandered off the map.</h1>
      <p>
        The page you're looking for doesn't exist or may have moved.
      </p>

      <Link to="/" className="btn btn-primary">
        <ArrowLeft size={18} /> Back to home
      </Link>
    </main>
  );
}
