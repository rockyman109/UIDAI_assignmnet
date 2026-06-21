# Verifiable Credential Wallet PWA

A secure, high-fidelity, and fully responsive Progressive Web App (PWA) built as a frontend-only digital wallet. It allows users to manage and safely inspect their digital identity records (like Aadhaar, Driving License, eKYC Profile, and ABHA Health Card) using mock data.

## Features & Implementation

### 1. State Management & Dashboard (Redux Toolkit)
- **Redux Slice:** `src/features/credentials/credentialsSlice.js` manages credential arrays and connection states (`idle`, `loading`, `succeeded`, `failed`).
- **Async Thunk:** `fetchCredentials` dispatches API fetch requests. If the service worker is active, it intercepts the call. In test environments or initial load (before the SW takes control), the request falls back seamlessly to our local Mock database `src/mocks/credentialsMock.js`.
- **UI States:** Explicitly handles:
  - **Loading:** Shows 3 animated skeleton card skeletons reflecting card structural layout.
  - **Error:** Displays a clean connection failure notification with a **Retry Connection** action.
  - **Empty:** Renders a wallet-empty notification prompting document load syncs.
- **Dynamic Scenario Switching:** A control panel at the top right of the page allows reviewers to switch between **Success (with data)**, **Empty**, and **Failure** scenarios in real-time, instantly reflecting how the dashboard handles each status.

### 2. Secure Sensitive Data Masking (`SecureDataMask` Component)
- **Automatic Masking:** Masked by default (`••••-••••-9012`), showing only the last 4 characters.
- **Dynamic Toggling:** Features a standard accessible eye button to reveal the original value.
- **Security Timeout:** Instantly starts a **10-second security timer** on reveal. When the timer expires, the value is automatically masked and its unmasked value is cleared from local component state. Timers are cleaned up on unmount and reset if toggled manually.
- **Local State Policy:** Sensitive unmasked value is held only in local component state (`useState`), never stored in Redux, preventing exposure.
- **WCAG Accessibility compliance:**
  - Real semantic HTML `<button>` which is keyboard-navigable and supports focus visual rings.
  - Fully reactive `aria-pressed` and dynamic `aria-label` attribute toggles ("Reveal sensitive value" / "Hide sensitive value").
  - Visually hidden `aria-live="polite"` announce region notifying screen readers instantly upon reveal/re-masking.

### 3. Offline Service Worker (PWA Capability)
- **Vanilla Service Worker:** Configured at `public/service-worker.js` and registered from `src/registerServiceWorker.js`.
- **Network-First Strategy:** Intercepts GET requests matching `/api/credentials`.
  - On a successful network load, it clones and caches the response.
  - On network failure (offline mode), it falls back to serve the latest cached response.
  - If nothing is cached, it serves a graceful offline JSON response containing friendly offline messaging.
- **Web App Manifest:** `public/manifest.json` links matching icons and display properties.
- **App Icons:** High-quality generated 192x192 and 512x512 icons saved under `public/`.

---

## Technical Stack
- **Core Framework:** React JS (Vite Bundler)
- **State Management:** Redux Toolkit + react-redux
- **Service Worker:** Vanilla JavaScript Cache Storage API
- **Testing:** Jest + React Testing Library (RTL) + Babel
- **Styles:** Custom Vanilla CSS featuring HSL, glassmorphism, responsive grid system, and skeleton load keyframes.

---

## Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (version 18+ recommended).

### 1. Installation
Extract the project, navigate to the folder, and run:
```bash
npm install
```

### 2. Development Server
Start the local server in developer mode:
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 3. Automated Tests
Run the Jest test suites:
```bash
npm run test
```
The test suite validates:
- `SecureDataMask` initial mask renders, click reveal value, fake timer 10s expiration re-masking, keyboard trigger, and screen reader announcements.
- `CredentialDashboard` rendering loading skeletons, connection errors (with dispatch re-tries), and empty wallets.

### 4. Build & Preview
To run the production bundle:
```bash
# Build the production bundle
npm run build

# Preview the production build locally
npm run preview
```
In preview mode, the browser can trigger service worker cache lookups and PWA install capabilities.

---

## Folder Structure

```
├── public/
│   ├── icon-192.png          # Generated PWA App Icon
│   ├── icon-512.png          # Generated PWA App Icon
│   ├── manifest.json         # PWA Manifest metadata
│   └── service-worker.js     # Vanilla Service Worker
├── src/
│   ├── app/
│   │   └── store.js          # Redux Store registration
│   ├── components/
│   │   ├── __tests__/        # Automated tests folder
│   │   │   ├── CredentialDashboard.test.jsx
│   │   │   └── SecureDataMask.test.jsx
│   │   ├── CredentialCard.jsx
│   │   ├── CredentialCard.css
│   │   ├── CredentialDashboard.jsx
│   │   ├── CredentialDashboard.css
│   │   ├── Header.jsx
│   │   ├── Header.css
│   │   ├── SecureDataMask.jsx
│   │   └── SecureDataMask.css
│   ├── features/
│   │   └── credentials/
│   │       └── credentialsSlice.js   # State slice + Thunks
│   ├── mocks/
│   │   ├── credentialsMock.js        # Mock DB & scenario controls
│   │   └── styleMock.js              # Jest mock mapping for CSS
│   ├── App.jsx
│   ├── App.css
│   ├── index.css             # Global design tokens
│   ├── main.jsx
│   └── registerServiceWorker.js # SW registration utility
├── babel.config.cjs          # Babel configuration for Jest
├── jest.config.cjs           # Jest environment configuration
├── jest.setup.js             # Testing Library globals
├── package.json              # Script dependencies
└── vite.config.js            # Vite configuration
```
