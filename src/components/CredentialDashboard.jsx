import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCredentials } from '../features/credentials/credentialsSlice';
import CredentialCard from './CredentialCard';
import './CredentialDashboard.css';

/**
 * CredentialDashboard Component
 * Manages loading state, connection error state, empty wallet state,
 * and the responsive credentials card grid.
 */
export default function CredentialDashboard() {
  const dispatch = useDispatch();
  
  // Extract state elements from the credentials slice
  const { items, status, error, isOfflineFallback, fallbackMessage } = useSelector(
    (state) => state.credentials
  );

  // Trigger dispatch on mount
  useEffect(() => {
    dispatch(fetchCredentials());
  }, [dispatch]);

  const handleRetry = () => {
    dispatch(fetchCredentials());
  };

  // 1. LOADING STATE - Renders animated skeletons imitating the card layout
  if (status === 'loading') {
    return (
      <main className="dashboard-container" aria-busy="true" data-testid="dashboard-loading">
        <h2 className="dashboard-title">Your Digital Credentials</h2>
        <div className="dashboard-info-bar">
          <span className="pulse-dot" />
          <p className="loading-status">Synchronizing secure credential vault...</p>
        </div>
        <div className="credential-grid">
          {[1, 2, 3].map((id) => (
            <div key={id} className="credential-card skeleton-card" data-testid="skeleton-card">
              <div className="skeleton-line skeleton-header skeleton-animated" />
              <div className="skeleton-line skeleton-chip skeleton-animated" />
              <div className="skeleton-details">
                <div className="skeleton-line skeleton-label skeleton-animated" />
                <div className="skeleton-line skeleton-value skeleton-animated" />
                <div className="skeleton-line skeleton-label skeleton-animated" />
                <div className="skeleton-line skeleton-value skeleton-animated" />
              </div>
              <div className="skeleton-footer">
                <div className="skeleton-line skeleton-button skeleton-animated" />
              </div>
            </div>
          ))}
        </div>
      </main>
    );
  }

  // 2. ERROR STATE - Informative state with immediate re-fetch retry triggers
  if (status === 'failed') {
    return (
      <main className="dashboard-container">
        <h2 className="dashboard-title">Your Digital Credentials</h2>
        <div className="dashboard-error-state" role="alert" data-testid="error-state">
          <div className="error-icon-container">
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              className="error-icon"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>
          <h3 className="error-title">Vault Connection Failed</h3>
          <p className="error-message">{error || 'Unable to connect to the credential database.'}</p>
          <button 
            type="button" 
            onClick={handleRetry} 
            className="retry-btn"
            data-testid="retry-button"
          >
            Retry Connection
          </button>
        </div>
      </main>
    );
  }

  // 3. EMPTY STATE - Encouraging state when query resolves empty
  if (status === 'succeeded' && items.length === 0) {
    return (
      <main className="dashboard-container">
        <h2 className="dashboard-title">Your Digital Credentials</h2>
        <div className="dashboard-empty-state" data-testid="empty-state">
          <div className="empty-icon-container">
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="1.5" 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              className="empty-icon"
            >
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <line x1="7" y1="8" x2="17" y2="8" />
              <line x1="7" y1="12" x2="13" y2="12" />
            </svg>
          </div>
          <h3 className="empty-title">Wallet Empty</h3>
          <p className="empty-message">
            No verifiable credentials found. Ensure you have loaded documents onto your account or sync again.
          </p>
          <button type="button" onClick={handleRetry} className="retry-btn">
            Sync Wallet
          </button>
        </div>
      </main>
    );
  }

  // 4. SUCCESS STATE - Grid renders responsive columns with cards
  return (
    <main className="dashboard-container">
      <div className="dashboard-header-row">
        <h2 className="dashboard-title">Your Digital Credentials</h2>
        <span className="credential-count">
          {items.length} {items.length === 1 ? 'Credential' : 'Credentials'}
        </span>
      </div>

      {/* Offline indicators served from service worker caches */}
      {isOfflineFallback && (
        <div className="offline-banner-row" role="status">
          <span className="offline-badge-indicator" />
          <p className="offline-banner-msg">
            {fallbackMessage || 'Offline Mode: Displaying cached credential records.'}
          </p>
        </div>
      )}

      <div className="credential-grid" data-testid="credential-grid">
        {items.map((credential) => (
          <CredentialCard key={credential.id} credential={credential} />
        ))}
      </div>
    </main>
  );
}
