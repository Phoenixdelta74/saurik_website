import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import Header from './components/Header';
import Footer from './components/Footer';
import WhatsAppCTA from './components/WhatsAppCTA';
import ChatWidget from './components/ChatWidget';
import PageMetadata from './components/PageMetadata';

import Home from './pages/Home';
import Software from './pages/Software';
import Hardware from './pages/Hardware';
import About from './pages/About';
import Contact from './pages/Contact';
import Privacy from './pages/Privacy';
import NotFound from './pages/NotFound';
import Track from './pages/Track';
import Arthos from './pages/Arthos';
import UseCases from './pages/UseCases';
import WebsiteDevelopment from './pages/services/WebsiteDevelopment';
import CctvInstallation from './pages/services/CctvInstallation';
import CustomSoftware from './pages/services/CustomSoftware';
import AiChatbot from './pages/AiChatbot';
import Terms from './pages/Terms';
import RefundPolicy from './pages/RefundPolicy';

// Helper component to handle scrolling on route change or hash change
const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    window.siteMetrics?.view();
    if (hash) {
      const element = document.getElementById(hash.replace('#', ''));
      if (element) {
        element.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        return;
      }
    }
    window.scrollTo(0, 0);
    document.getElementById('main-content')?.focus({ preventScroll: true });
  }, [pathname, hash]);

  return null;
};

const AppContent = () => {
  const { pathname } = useLocation();
  const isTrackPage = pathname === '/track' || pathname === '/track/';
  const isArthosPage = pathname === '/arthos' || pathname === '/arthos/';

  if (isTrackPage) {
    return (
      <div className="min-h-screen flex flex-col bg-canvas text-ink-primary selection:bg-accent-teal selection:text-white">
        <main id="main-content" tabIndex={-1} className="flex-grow focus:outline-none">
          <Routes>
            <Route path="/track" element={<Track />} />
            <Route path="/track/" element={<Track />} />
          </Routes>
        </main>
        <WhatsAppCTA />
        <ChatWidget />
      </div>
    );
  }

  if (isArthosPage) {
    return (
      <div className="min-h-screen flex flex-col bg-canvas text-ink-primary selection:bg-accent-teal selection:text-white">
        <main id="main-content" tabIndex={-1} className="flex-grow focus:outline-none">
          <Routes>
            <Route path="/arthos" element={<Arthos />} />
            <Route path="/arthos/" element={<Arthos />} />
          </Routes>
        </main>
        <WhatsAppCTA />
        <ChatWidget />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink-primary selection:bg-accent-teal selection:text-white">
      {/* Persistent Sticky Header */}
      <Header />

      {/* Dynamic Route Content */}
      <main id="main-content" tabIndex={-1} className="flex-grow focus:outline-none">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/software" element={<Software />} />
          <Route path="/hardware" element={<Hardware />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/use-cases" element={<UseCases />} />
          <Route path="/use-cases/fmcg-demand-planning" element={<UseCases />} />
          <Route path="/use-cases/manufacturing-demand-planning" element={<UseCases />} />
          <Route path="/use-cases/apparel-demand-planning" element={<UseCases />} />
          <Route path="/services/website-development" element={<WebsiteDevelopment />} />
          <Route path="/services/cctv-installation" element={<CctvInstallation />} />
          <Route path="/services/custom-software" element={<CustomSoftware />} />
          <Route path="/ai-chatbot" element={<AiChatbot />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/refund-policy" element={<RefundPolicy />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      {/* Global Floating WhatsApp Assistance Widget */}
      <WhatsAppCTA />

      {/* Global Floating Chat Assistant Widget */}
      <ChatWidget />

      {/* Global Footer */}
      <Footer />
    </div>
  );
};

function App() {
  return (
    <Router>
      <ScrollToTop />
      <PageMetadata />
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 bg-white p-3">Skip to content</a>
      <AppContent />
      <Analytics />
    </Router>
  );
}

export default App;
