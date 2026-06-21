import SecureDataMask from './SecureDataMask';
import './CredentialCard.css';

/**
 * CredentialCard Component
 * Renders a premium, glassmorphic ID-style card representing a single digital credential.
 */
export default function CredentialCard({ credential }) {
  const { type, holderName, issueDate, status, sensitiveLabel, sensitiveValue } = credential;

  // Format Status class for semantic styling
  const getStatusClass = (statusStr) => {
    switch (statusStr.toLowerCase()) {
      case 'active':
      case 'verified':
        return 'status-success';
      case 'pending':
        return 'status-warning';
      default:
        return 'status-inactive';
    }
  };

  return (
    <article className="credential-card" data-testid="credential-card">
      <div className="credential-card-glow" />
      
      {/* Card Header: Type and Status Badge */}
      <div className="credential-card-header">
        <h3 className="credential-type">{type}</h3>
        <span className={`status-badge ${getStatusClass(status)}`}>
          {status}
        </span>
      </div>

      {/* Decorative Smart Chip Vector */}
      <div className="credential-chip-container" aria-hidden="true">
        <div className="credential-chip">
          <span className="chip-line horizontal" />
          <span className="chip-line vertical" />
        </div>
      </div>

      {/* Card Body: Holder name and issue date */}
      <div className="credential-card-body">
        <div className="credential-detail">
          <span className="credential-detail-label">Holder Name</span>
          <span className="credential-detail-value">{holderName}</span>
        </div>

        <div className="credential-detail">
          <span className="credential-detail-label">Issue Date</span>
          <span className="credential-detail-value">{issueDate}</span>
        </div>
      </div>

      {/* Card Footer: Secure Sensitive Mask component */}
      <div className="credential-card-footer">
        <SecureDataMask value={sensitiveValue} label={sensitiveLabel} />
      </div>
    </article>
  );
}
