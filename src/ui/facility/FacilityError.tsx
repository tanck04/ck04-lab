import { Link } from "react-router";

interface FacilityErrorProps {
  message: string;
  detail?: string;
  onRetry?: () => void;
}

/**
 * Shared error surface (interaction-contracts.md §16): a plain description,
 * a retry action when one is available, and a working link to the normal
 * project route — leaving always works.
 */
export function FacilityError({ message, detail, onRetry }: FacilityErrorProps) {
  return (
    <div className="ck-facility-status" role="alert">
      <p className="ck-label">Facility unavailable</p>
      <p className="ck-lede">{message}</p>
      {detail && <p className="ck-muted">{detail}</p>}
      <div className="ck-actions">
        {onRetry && (
          <button type="button" className="ck-button" onClick={onRetry}>
            Retry
          </button>
        )}
        <Link className="ck-button ck-button--secondary" to="/projects/wsss">
          View the WSSS case study
        </Link>
      </div>
    </div>
  );
}
