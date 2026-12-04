import { useEffect, useState } from 'react';
import { ArrowRight, Code2, Monitor } from 'lucide-react';
import { Link } from 'react-router-dom';
import HomepageLower from './HomepageLower';
import LivingHeroStage from './LivingBackground';
import { HOMEPAGE_FONT_URL } from '../config/homepageMedia';
import {
  HOMEPAGE_BRAND,
  HOMEPAGE_DIVISION_CARDS,
  HOMEPAGE_HERO,
  HOMEPAGE_REASONS,
  HOMEPAGE_STRIP,
} from '../data/homepageContent';

// Icons stay here, not in the data module, so the copy module remains importable by `node` in tests.
const DIVISION_ICONS = { hardware: Monitor, software: Code2 };

// Keeps the brand name on one line without changing the text content (a1-design.md section 2).
function WithBrand({ text }) {
  const index = text.indexOf(HOMEPAGE_BRAND);
  if (index < 0) return text;
  return (
    <>
      {text.slice(0, index)}
      <span className="brand-name">{HOMEPAGE_BRAND}</span>
      {text.slice(index + HOMEPAGE_BRAND.length)}
    </>
  );
}

function DivisionPanel() {
  // Server and first client render emit the resting layout; the one-time settle starts after mount.
  const [motionReady, setMotionReady] = useState(false);
  useEffect(() => setMotionReady(true), []);

  return (
    <div className="division-panel" data-motion={motionReady ? 'ready' : undefined}>
      <ul className="division-cards" data-nudge-avoid>
        {HOMEPAGE_DIVISION_CARDS.map(({ id, label, line, to, accessibleName }) => {
          const Icon = DIVISION_ICONS[id];
          return (
            <li key={id}>
              <Link to={to} className={`division-card division-card--${id}`} aria-label={accessibleName}>
                <span className="division-card__icon"><Icon size={20} aria-hidden="true" /></span>
                <span className="division-card__label">{label}</span>
                <ArrowRight className="division-card__arrow" size={18} aria-hidden="true" />
                <span className="division-card__line">{line}</span>
              </Link>
            </li>
          );
        })}
      </ul>
      <ul className="hero-strip">
        {HOMEPAGE_STRIP.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </div>
  );
}

// FEAT-007 (ADR-008): the promoted homepage at /. Its stylesheet (Homepage.css) is bundled globally from main.jsx.
export default function Homepage() {
  return (
    <div className="homepage-opening" data-homepage>
      <link rel="preload" href={HOMEPAGE_FONT_URL} as="font" type="font/woff2" crossOrigin="" />
      <LivingHeroStage><section className="hero wrap" aria-labelledby="home-hero-title">
        <div className="intro">
          {/* One h1 (FEAT-007 Q1 = A, design.md 2.1): the P-03 intent line as two coloured sentences, then the
              display line. Literal spaces keep the accessible name readable between the block spans. */}
          <h1 id="home-hero-title">
            <span className="hero-title__intent">
              <span className="hero-title__hw">{HOMEPAGE_HERO.intentLine.hardware}</span>
              {' '}
              <span className="hero-title__sw">{HOMEPAGE_HERO.intentLine.software}</span>
            </span>
            {' '}
            <span className="hero-title__display">{HOMEPAGE_HERO.title}</span>
          </h1>
          <p><WithBrand text={HOMEPAGE_HERO.intro} /></p>
          <div className="actions" data-nudge-avoid>
            {HOMEPAGE_HERO.actions.map(({ id, label, to }) => (
              <Link key={id} to={to} className={`action ${id}`} data-placement="hero">
                {label}<ArrowRight size={15} aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
        <DivisionPanel />
      </section></LivingHeroStage>
      <section className="story wrap" aria-labelledby="home-reasons-title">
        <h2 id="home-reasons-title"><WithBrand text={HOMEPAGE_REASONS.heading} /></h2>
        <ul className="story-grid">
          {HOMEPAGE_REASONS.items.map(({ title, text }) => (
            <li key={title}><h3>{title}</h3><p>{text}</p></li>
          ))}
        </ul>
      </section>
      <HomepageLower />
    </div>
  );
}
