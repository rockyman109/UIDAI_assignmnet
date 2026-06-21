import { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { fetchCredentials } from '../features/credentials/credentialsSlice';
import './Header.css';

/**
 * Header Component
 * Renders the brand logo, wallet name, network connection indicator,
 * and the simulator panel to toggle API response scenarios.
 */
export default function Header() {
  const dispatch = useDispatch();
  
  // Maintain active scenario in state (synced with localStorage)
  const [activeScenario, setActiveScenario] = useState(
    localStorage.getItem('MOCK_API_SCENARIO') || 'SUCCESS_DATA'
  );
  
  // Track browser connection status
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Update scenario, persist in localStorage, and re-fetch credentials
  const handleScenarioChange = (scenario) => {
    localStorage.setItem('MOCK_API_SCENARIO', scenario);
    setActiveScenario(scenario);
    dispatch(fetchCredentials());
  };

  return (
    <header className="app-header">
      <div className="header-brand-container">
        <div className="header-logo-container" aria-hidden="true">
          {/* Shield Key logo representation */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            className="brand-logo"
          >
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <circle cx="12" cy="11" r="3" />
            <path d="m12 14 1.5 3h-3Z" />
          </svg>
        </div>
        <div className="header-title-wrapper">
          <h1 className="header-title">CredWallet</h1>
          <p className="header-subtitle">Secure Credential Locker</p>
        </div>
      </div>

      <div className="header-controls">
        {/* Connection status tag */}
        <div className="connection-status">
          <span className={`network-dot ${isOnline ? 'online' : 'offline'}`} />
          <span className="network-text">{isOnline ? 'Online' : 'Offline'}</span>
        </div>

        {/* Simulator controller panel */}
        <div className="scenario-switcher">
          <span className="switcher-label">Display Mode:</span>
          <div className="switcher-buttons" role="group" aria-label="Toggle API response modes">
            <button
              type="button"
              onClick={() => handleScenarioChange('SUCCESS_DATA')}
              className={`switcher-btn ${activeScenario === 'SUCCESS_DATA' ? 'active' : ''}`}
            >
              Success
            </button>
            <button
              type="button"
              onClick={() => handleScenarioChange('SUCCESS_EMPTY')}
              className={`switcher-btn ${activeScenario === 'SUCCESS_EMPTY' ? 'active' : ''}`}
            >
              Empty
            </button>
            <button
              type="button"
              onClick={() => handleScenarioChange('FAILURE')}
              className={`switcher-btn ${activeScenario === 'FAILURE' ? 'active' : ''}`}
            >
              Failure
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
