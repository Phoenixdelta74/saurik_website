import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageCircle, Mic, Sparkles, X } from 'lucide-react';
import { COMPANY_INFO } from '../data/companyData';
import AssistantNudge from './AssistantNudge';
import useAssistantNudge from '../hooks/useAssistantNudge';

// FEAT-003 DEF-08: compact floating controls, rendered on the homepage (/) only (FEAT-007 FR-09, ADR-008).
// Every other route keeps the legacy launchers. Callers switch on useCompactFloatingControls() at runtime.
// Styles live in Homepage.css, which is bundled globally; its pv-* rules match only markup rendered here.

const REVEAL_SCROLL_Y = 48;
const PULSE_MS = 1250;
// One reveal pulse per launcher per page load.
const pulsedLaunchers = {};
const whatsappState = { open: false, listeners: [] };
const subscribeWhatsApp = (listener) => { whatsappState.listeners.push(listener); return () => { whatsappState.listeners = whatsappState.listeners.filter((item) => item !== listener); }; };
const getWhatsAppOpen = () => whatsappState.open;
const setWhatsAppOpen = (open) => { if (whatsappState.open !== open) { whatsappState.open = open; whatsappState.listeners.forEach((listener) => listener()); } };

const WHATSAPP_GLYPH = 'M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z';

// True only for the homepage "/" (trailing slashes are normalised).
export const isHomePath = (pathname = '') => (pathname.replace(/\/+$/, '') || '/') === '/';

// True on the homepage route. A plain runtime path check, so callers may use it unconditionally.
export const useCompactFloatingControls = () => isHomePath(useLocation().pathname);

const prefersReducedMotion = () => typeof window !== 'undefined'
  && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Shared reveal rule: shown once scrollY > 48, when the page cannot scroll, or while the panel is open.
// Focus reveal is handled in CSS with :focus-within. Starts hidden so SSR and hydration agree.
export const useFloatingControlReveal = (key, isOpen) => {
  const [scrolledOrStatic, setScrolledOrStatic] = useState(false);
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const doc = document.documentElement;
      const cannotScroll = doc.scrollHeight - window.innerHeight <= REVEAL_SCROLL_Y;
      setScrolledOrStatic(window.scrollY > REVEAL_SCROLL_Y || cannotScroll);
    };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const revealed = isOpen || scrolledOrStatic;

  useEffect(() => {
    if (!revealed || pulsedLaunchers[key]) return undefined;
    pulsedLaunchers[key] = true;
    if (prefersReducedMotion()) return undefined;
    setPulse(true);
    const timer = window.setTimeout(() => setPulse(false), PULSE_MS);
    return () => { window.clearTimeout(timer); setPulse(false); };
  }, [key, revealed]);

  return { revealed, pulse };
};

const WhatsAppGlyph = () => (
  <svg className="pv-fab-glyph" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d={WHATSAPP_GLYPH} />
  </svg>
);

export const CompactWhatsAppCTA = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { revealed, pulse } = useFloatingControlReveal('whatsapp', isOpen);
  const launcherRef = useRef(null);
  const chatLinkRef = useRef(null);

  useEffect(() => { setWhatsAppOpen(isOpen); return () => setWhatsAppOpen(false); }, [isOpen]);

  const close = useCallback(() => {
    setIsOpen(false);
    launcherRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;
    chatLinkRef.current?.focus();
    const onKeyDown = (event) => { if (event.key === 'Escape') close(); };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, close]);

  return (
    <aside
      aria-label="WhatsApp quick contact"
      className="pv-fab pv-fab--whatsapp"
      data-revealed={revealed ? 'true' : 'false'}
      data-pulse={pulse ? 'true' : undefined}
    >
      {isOpen && (
        <div className="pv-fab-popover" id="pv-whatsapp-popover">
          <div className="pv-fab-popover-head">
            <span className="pv-fab-popover-title">
              <span className="pv-fab-popover-dot" aria-hidden="true" />
              SAURIK IT Enquiry
            </span>
            <button type="button" className="pv-fab-popover-close" onClick={close} aria-label="Close WhatsApp chat popup">
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <p className="pv-fab-popover-text">
            Have a question about software or IT hardware? Open a WhatsApp conversation with SAURIK IT.
          </p>
          <div className="pv-fab-popover-phone">{COMPANY_INFO.phoneDisplay}</div>
          <a ref={chatLinkRef} className="pv-fab-popover-link" href={COMPANY_INFO.whatsappLink} target="_blank" rel="noopener noreferrer">
            <WhatsAppGlyph />
            <span>Start WhatsApp Chat</span>
          </a>
        </div>
      )}
      <button
        ref={launcherRef}
        type="button"
        className="pv-fab-launcher"
        onClick={() => setIsOpen((open) => !open)}
        aria-label={isOpen ? 'Close WhatsApp contact options' : 'WhatsApp enquiry: open contact options'}
        aria-expanded={isOpen}
        aria-controls={isOpen ? 'pv-whatsapp-popover' : undefined}
      >
        {!isOpen && <span className="pv-fab-label">WhatsApp enquiry</span>}
        <span className="pv-fab-circle">
          {isOpen ? <X size={24} aria-hidden="true" /> : <WhatsAppGlyph />}
        </span>
      </button>
    </aside>
  );
};

export const CompactChatLauncher = ({ isOpen, onToggle, buttonRef, onNudgeQuestion }) => {
  const { revealed, pulse } = useFloatingControlReveal('chat', isOpen);
  const bubbleRef = useRef(null);
  const whatsappOpen = useSyncExternalStore(subscribeWhatsApp, getWhatsAppOpen, () => false);
  const nudge = useAssistantNudge({ revealed, isOpen, whatsappOpen, launcherRef: buttonRef, bubbleRef });

  return (
    <aside
      aria-label="SAURIK IT Voice and Chat Advisor"
      className="pv-fab pv-fab--chat"
      data-revealed={revealed ? 'true' : 'false'}
      data-pulse={pulse ? 'true' : undefined}
      data-nudge-pulse={nudge.pulse ? 'true' : undefined}
    >
      <button
        ref={buttonRef}
        type="button"
        className="pv-fab-launcher"
        onClick={onToggle}
        aria-label={isOpen ? 'Close assistant' : 'AI Voice & Chat, Talk or Ask: open assistant'}
        aria-expanded={isOpen}
      >
        <span className="pv-fab-circle">
          {isOpen ? <X size={24} aria-hidden="true" /> : (
            <span className="pv-fab-chat-icon" aria-hidden="true">
              <MessageCircle size={24} />
              <span className="pv-fab-mic"><Mic size={10} /></span>
              <Sparkles size={12} className="pv-fab-sparkle" />
            </span>
          )}
        </span>
        {!isOpen && <span className="pv-fab-label">AI Voice &amp; Chat · <strong>Talk or Ask</strong></span>}
      </button>
      <AssistantNudge nudge={nudge} bubbleRef={bubbleRef} onQuestion={onNudgeQuestion} />
    </aside>
  );
};

export const COMPACT_FOOTER_CLASS = 'bg-surface border-t border-border-subtle pt-16 mt-20 text-ink-secondary pv-fab-footer';
