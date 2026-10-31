
import { Link, useLocation } from "react-router-dom";
import { CheckCircle2, ArrowRight } from "lucide-react";

export default function EnquirySuccess() {
  const location = useLocation();

  const tripName = location.state?.tripName;
  const travellerName = location.state?.travellerName;

  return (
    <main className="success-page page-container">
      <div className="success-content">
        <CheckCircle2 size={64} className="success-icon" />

        <p className="eyebrow">THANK YOU FOR REACHING OUT</p>

        <h1>Your journey starts with a hello.</h1>

        <p>
          {travellerName ? `Thank you, ${travellerName}. ` : "Thank you. "}
          Your enquiry has been completed in this demo.
        </p>

        {tripName && (
          <p>
            Your selected trip: <strong>{tripName}</strong>
          </p>
        )}

        <p className="success-note">
          This is currently a frontend demonstration. Your enquiry has not
          been saved or sent to Chalo Mawa Trips yet.
        </p>

        <Link to="/trips" className="btn btn-primary">
          Explore more trips <ArrowRight size={18} />
        </Link>
      </div>
    </main>
  );
}
