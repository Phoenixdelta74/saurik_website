import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Camera, ClipboardCheck, MapPin, MessageCircle, Monitor, Server } from 'lucide-react';
import HardwareCctv from '../components/hardware/HardwareCctv';
import HardwareServicePanel from '../components/hardware/HardwareServicePanel';
import HardwareFaq from '../components/hardware/HardwareFaq';
import { HardwareHeroBackdrop, HardwareHeroScene, useHardwareHeroMotion } from '../components/hardware/HardwareHeroStage';
import useSectionRise from '../hooks/useSectionRise';
import { HOMEPAGE_FONT_URL } from '../config/homepageMedia';
import { BUYING_PROCESS, HARDWARE_FAQS, HARDWARE_PAGE } from '../data/hardwareData';
import { COMPANY_INFO } from '../data/companyData';

// FEAT-008 (spec section 4, D-10; technical-design HW-2.5): one site with the homepage, CCTV straight after the hero.
// Styles: src/pages/Hardware.css (ADR-010). Copy: HARDWARE_PAGE. The retired page is in archive/hardware-v1/.
const JUMP_ICONS = { cctv: Camera, computers: Monitor, servers: Server };
const contactPath = (topic) => `/contact?topic=${topic}`;

const Hardware = () => {
  const rootRef = useRef(null);
  const heroRef = useRef(null);
  useSectionRise(rootRef);
  // FEAT-009 (ADR-012): hero 3D scene and signal backdrop; idle motion only while a mouse is over the hero.
  const heroMotion = useHardwareHeroMotion(heroRef);
  const { hero, process, amc, faq, closing } = HARDWARE_PAGE;

  return (
    <div className="hw-page" ref={rootRef}>
      {/* ADR-010 Decision 2: the same font preload as /, inside <main>, so no route's <head> changes. */}
      <link rel="preload" href={HOMEPAGE_FONT_URL} as="font" type="font/woff2" crossOrigin="" />

      {/* 1. Hero */}
      <section className="hw-hero" aria-labelledby="hw-title" ref={heroRef} {...heroMotion.sectionProps}>
        <HardwareHeroBackdrop heroRef={heroRef} />
        <div className="hw-wrap">
          <p className="hw-label">{hero.label}</p>
          <h1 id="hw-title">{hero.title}</h1>
          <p className="hw-hero__intro">{hero.intro}</p>
          {hero.location ? (
            <p className="hw-location">
              <MapPin size={16} aria-hidden="true" />
              <span>{hero.location}</span>
            </p>
          ) : null}
          <div className="hw-hero-actions">
            <Link className="hw-hero-action hw-hardware" to={contactPath(hero.quoteAction.topic)}>
              <span>{hero.quoteAction.label}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <a className="hw-hero-action hw-hardware hw-hardware--quiet" href={COMPANY_INFO.whatsappLink} target="_blank" rel="noopener noreferrer">
              <span>{hero.whatsappAction.label}<span className="hw-sr-only"> {hero.whatsappAction.newTabNote}</span></span>
              <MessageCircle size={16} aria-hidden="true" />
            </a>
          </div>
          <HardwareHeroScene motion={heroMotion} />
          <nav className="hw-jump" aria-labelledby="hw-jump-label">
            {/* DES-01: a real element (not CSS content), so the name is announced once; shown at 1024 px and wider. */}
            <p id="hw-jump-label" className="hw-jump__label">{hero.jumpLabel}</p>
            <ul className="hw-chips">
              {hero.jumpLinks.map(({ id, label }) => {
                const JumpIcon = JUMP_ICONS[id];
                return (
                  <li key={id}>
                    <a className="hw-chip" href={`#${id}`}>
                      <JumpIcon size={16} aria-hidden="true" />
                      <span>{label}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </section>

      {/* 2. CCTV */}
      <HardwareCctv />

      {/* 3. Computers and 4. Servers */}
      <HardwareServicePanel content={HARDWARE_PAGE.computers} band />
      <HardwareServicePanel content={HARDWARE_PAGE.servers} />

      {/* 5. How it works, then the AMC general service line (Gate B Q3) */}
      <section className="hw-section hw-section--band" aria-labelledby="hw-process-heading">
        <div className="hw-wrap" data-rise="">
          <div className="hw-head-split">
            <div>
              <p className="hw-label">{process.label}</p>
              <h2 id="hw-process-heading">{process.heading}</h2>
            </div>
            <p className="hw-intro">{process.intro}</p>
          </div>
          <ol className="hw-steps">
            {BUYING_PROCESS.map((step) => (
              <li key={step.step} className="hw-step">
                <span className="hw-step__num" aria-hidden="true">{step.step}</span>
                <h3><span className="hw-sr-only">{`${process.stepPrefix} ${Number(step.step)}: `}</span>{step.title}</h3>
                <p className="hw-step__desc">{step.description}</p>
              </li>
            ))}
          </ol>
          {amc ? (
            <div className="hw-amc">
              <span className="hw-icon-box"><ClipboardCheck size={20} aria-hidden="true" /></span>
              <div>
                <h3 className="hw-item-title">
                  <Link to={contactPath(amc.topic)}>
                    <span>{amc.title}</span>
                    <ArrowRight className="hw-arrow" size={16} aria-hidden="true" />
                  </Link>
                </h3>
                <p className="hw-item-line">{amc.line}</p>
              </div>
            </div>
          ) : null}
        </div>
      </section>

      {/* 6. Questions */}
      <section className="hw-section" aria-labelledby="hw-faq-heading">
        <div className="hw-wrap hw-faq__grid" data-rise="">
          <div>
            <p className="hw-label">{faq.label}</p>
            <h2 id="hw-faq-heading">{faq.heading}</h2>
          </div>
          <HardwareFaq items={HARDWARE_FAQS} />
        </div>
      </section>

      {/* 7. Closing dark band (homepage S-6 pattern, D-10) */}
      <section className="hw-section hw-section--dark" aria-labelledby="hw-closing-heading">
        <div className="hw-wrap hw-closing__grid" data-rise="">
          <div>
            <p className="hw-label">{closing.label}</p>
            <h2 id="hw-closing-heading">{closing.heading}</h2>
            <p className="hw-intro">{closing.body}</p>
          </div>
          <Link className="hw-cta" to={contactPath(closing.action.topic)}>
            <span>{closing.action.label}</span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Hardware;
