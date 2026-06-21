import { useState, useEffect, useRef } from 'react';
import './SecureDataMask.css';

/**
 * SecureDataMask Component
 * Displays a masked version of a sensitive value by default, providing a button to reveal it.
 * Automatically re-masks the value after 10 seconds for security.
 *
 * Props:
 *  - value: String (sensitive value, e.g. Aadhaar number)
 *  - label: String (optional field label)
 */
export default function SecureDataMask({ value, label }) {
  const [isRevealed, setIsRevealed] = useState(false);
  
  // Store the revealed value locally, resetting it when masked for security.
  const [revealedValue, setRevealedValue] = useState(null);
  
  // State for accessibility screen reader announcements
  const [srAnnouncement, setSrAnnouncement] = useState('');
  
  const timerRef = useRef(null);

  // Clears the active security timer
  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  // Starts the 10-second security auto-masking timer
  const startTimer = () => {
    clearTimer();
    timerRef.current = setTimeout(() => {
      setIsRevealed(false);
      setRevealedValue(null);
      setSrAnnouncement('Security timeout: sensitive value has been re-masked.');
    }, 10000); // 10 seconds
  };

  // Toggle handlers for mouse/keyboard
  const handleToggle = () => {
    if (isRevealed) {
      setIsRevealed(false);
      setRevealedValue(null);
      clearTimer();
      setSrAnnouncement('Sensitive value is now hidden.');
    } else {
      setIsRevealed(true);
      setRevealedValue(value);
      startTimer();
      setSrAnnouncement('Sensitive value is now revealed. It will automatically mask in 10 seconds.');
    }
  };

  // Clean up timer on component unmount
  useEffect(() => {
    return () => {
      clearTimer();
    };
  }, []);

  // Format values to look like secure credit card / code values, e.g. "••••-••••-1234"
  const getMaskedText = (val) => {
    if (!val) return '';
    const len = val.length;
    let masked = '';
    for (let i = 0; i < len; i++) {
      if (i < len - 4) {
        if (val[i] === '-' || val[i] === ' ') {
          masked += val[i];
        } else {
          masked += '•'; // Bullet representation
        }
      } else {
        masked += val[i];
      }
    }
    return masked;
  };

  const displayedText = isRevealed ? revealedValue : getMaskedText(value);

  return (
    <div className="secure-data-container">
      {label && <span className="secure-data-label">{label}</span>}
      
      <div className="secure-data-wrapper">
        <span 
          className={`secure-data-value ${isRevealed ? 'revealed' : 'masked'}`}
          data-testid="secure-value"
        >
          {displayedText}
        </span>

        <button
          type="button"
          onClick={handleToggle}
          className={`secure-data-toggle-btn ${isRevealed ? 'active' : ''}`}
          aria-label={isRevealed ? "Hide sensitive value" : "Reveal sensitive value"}
          aria-pressed={isRevealed}
          data-testid="reveal-button"
          title={isRevealed ? "Hide value" : "Tap to Reveal"}
        >
          {isRevealed ? (
            // Eye slash icon
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              className="eye-icon"
              aria-hidden="true"
            >
              <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
              <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
              <path d="M6.61 6.61A13.52 13.52 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
              <line x1="2" y1="2" x2="22" y2="22" />
            </svg>
          ) : (
            // Eye open icon
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              className="eye-icon"
              aria-hidden="true"
            >
              <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          )}
          <span className="btn-label-text">{isRevealed ? "Hide" : "Tap to Reveal"}</span>
          <span className="secure-tooltip" role="tooltip">
            {isRevealed ? "Hide sensitive value" : "Tap to Reveal"}
          </span>
        </button>

        {/* Visual Countdown Indicator */}
        {isRevealed && (
          <div className="secure-timer-bar-container" aria-hidden="true">
            <div className="secure-timer-bar" />
          </div>
        )}
      </div>

      {/* Visually Hidden Aria-Live Region to announce mask/unmask actions to screen readers */}
      <div 
        className="sr-only" 
        aria-live="polite" 
        aria-atomic="true"
        data-testid="aria-live-region"
      >
        {srAnnouncement}
      </div>
    </div>
  );
}
