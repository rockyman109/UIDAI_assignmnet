import { useEffect } from 'react';
import { Provider } from 'react-redux';
import { store } from './app/store';
import Header from './components/Header';
import CredentialDashboard from './components/CredentialDashboard';
import * as serviceWorkerRegistration from './registerServiceWorker';
import './App.css';

/**
 * Main application content wrapper.
 * Registers PWA service worker and handles visual wrapper layout.
 */
function AppContent() {
  useEffect(() => {
    // Register service worker to facilitate local offline-first capability
    serviceWorkerRegistration.register();
  }, []);

  return (
    <div className="app-layout">
      <Header />
      <div className="app-content-area">
        <CredentialDashboard />
      </div>
      
      <footer className="app-footer-info">
        <p>CredWallet — Secure Credential Locker</p>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}
