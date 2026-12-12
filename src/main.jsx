import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary';
import './index.css';
// FEAT-007 (ADR-008, PR-D1): the homepage stylesheet joins the global bundle after Tailwind; every rule is scoped.
import './components/Homepage.css';
// FEAT-008 (ADR-010): the /hardware page-scoped stylesheet follows the homepage one; every rule starts with .hw-page.
import './pages/Hardware.css';
// FEAT-009 (ADR-012): /hardware hero stage; scoped to .hw-page, kept out of the Hardware.css parity file.
import './components/hardware/HardwareHeroStage.css';

const rootElement = document.getElementById('root');

if (rootElement) {
  const appElement = (
    <React.StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </React.StrictMode>
  );

  if (rootElement.hasChildNodes()) {
    try {
      ReactDOM.hydrateRoot(rootElement, appElement, {
        onRecoverableError(error, errorInfo) {
          console.warn('Hydration recoverable warning:', error, errorInfo);
        },
      });
    } catch (err) {
      console.error('Fatal hydration error encountered, falling back to fresh client render:', err);
      ReactDOM.createRoot(rootElement).render(appElement);
    }
  } else {
    ReactDOM.createRoot(rootElement).render(appElement);
  }
}

