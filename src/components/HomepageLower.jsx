import { Fragment, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  AppWindow,
  ArrowRight,
  Building2,
  Cctv,
  ChartLine,
  CircleCheck,
  Code2,
  Globe,
  House,
  Info,
  MapPin,
  Monitor,
  Server,
  Smartphone,
  Sparkles,
  Workflow,
  Wrench,
} from 'lucide-react';
import { ClosingBackdrop, ClosingVideoToggle } from './ClosingBandVideo';
import { ILLUSTRATIONS } from './HomepageLowerIllustrations';
import useClosingVideo from '../hooks/useClosingVideo';
import useSectionRise from '../hooks/useSectionRise';
import {
  HOMEPAGE_LOWER_ABOUT,
  HOMEPAGE_AUDIENCE_DISCLOSURE,
  HOMEPAGE_LOWER_AUDIENCE,
  HOMEPAGE_LOWER_BRAND,
  HOMEPAGE_LOWER_CLOSING,
  HOMEPAGE_LOWER_EXAMPLE,
  HOMEPAGE_LOWER_IMAGE_REGISTER,
  HOMEPAGE_LOWER_PROCESS,
  HOMEPAGE_LOWER_SECTIONS,
  HOMEPAGE_LOWER_SERVICES,
  hasClosingVideo,
} from '../data/homepageLowerContent';

// FEAT-006: the homepage's lower page (S-1 to S-6), rendered inside the opening root after "Why businesses choose".
// Every string comes from src/data/homepageLowerContent.js; icons stay here so the data module remains node-importable.
const PANEL_ICONS = { hardware: Monitor, software: Code2 };
const COVERAGE_ICONS = { hardware: MapPin, software: Globe };
const ITEM_ICONS = {
  cctv: Cctv,
  computers: Monitor,
  servers: Server,
  amc: Wrench,
  'data-analytics': ChartLine,
  'generative-ai': Sparkles,
  'agentic-ai': Workflow,
  'custom-apps': AppWindow,
  'web-design': Globe,
  'mobile-apps': Smartphone,
};
const ENQUIRY_ICONS = { home: House, business: Building2 };
// Lookups run at render time, never at module top level (technical-design LH-3).
const section = (id) => HOMEPAGE_LOWER_SECTIONS.find((entry) => entry.id === id);
const registerEntry = (id) => HOMEPAGE_LOWER_IMAGE_REGISTER.find((entry) => entry.id === id);

// An illustration renders only when both a register entry and its artwork exist (FR-19); otherwise nothing.
function artworkFor(id) {
  const entry = registerEntry(id);
  const Artwork = ILLUSTRATIONS[id];
  return entry && Artwork ? { entry, Artwork } : null;
}

// Keeps the brand name on one line without changing the text content (a1-design.md section 2).
function BrandText({ text }) {
  const index = text.indexOf(HOMEPAGE_LOWER_BRAND);
  if (index < 0) return text;
  return (
    <>
      {text.slice(0, index)}
      <span className="brand-name">{HOMEPAGE_LOWER_BRAND}</span>
      {text.slice(index + HOMEPAGE_LOWER_BRAND.length)}
    </>
  );
}

// `backdrop` and `after` sit outside .wrap, so the rise transform never moves or re-parents them (LH-V1-4).
function LowerSection({ id, className, backdrop, after, children }) {
  const { anchor, headingId } = section(id);
  return (
    <section className={`lower-section ${className}`} id={anchor} aria-labelledby={headingId} data-lower-section={id}>
      {backdrop}
      <div className="wrap" data-rise="">{children}</div>
      {after}
    </section>
  );
}

function SectionHead({ id, heading }) {
  const { headingId, label } = section(id);
  return (
    <>
      <p className="lower-label">{label}</p>
      <h2 id={headingId}><BrandText text={heading} /></h2>
    </>
  );
}

function Figure({ illustration, className, mediaClassName }) {
  const art = artworkFor(illustration);
  if (!art) return null;
  const { entry, Artwork } = art;
  return (
    <figure className={className}>
      <div className={mediaClassName}>
        {entry.src
          ? <img className="lower-scene__image" data-illustration={entry.id} src={entry.src} alt={entry.alt} width={entry.width} height={entry.height} loading="lazy" decoding="async" />
          : <Artwork entry={entry} />}
      </div>
      {entry.caption && <figcaption className="lower-caption">{entry.caption}</figcaption>}
    </figure>
  );
}

function Audience() {
  const { heading, intro, groups } = HOMEPAGE_LOWER_AUDIENCE;
  return (
    <LowerSection id="S-1" className="lower-section--rule lower-audience">
      <div className="lower-head">
        <SectionHead id="S-1" heading={heading} />
        <p className="lower-intro"><BrandText text={intro} /></p>
        <p className="lower-caption">{HOMEPAGE_AUDIENCE_DISCLOSURE}</p>
      </div>
      <ul className="lower-scenes">
        {groups.map(({ id, division, tag, title, line, illustration }) => (
          <li key={id} className={`lower-scene lower-scene--${division}`}>
            <Figure illustration={illustration} className="lower-scene__figure" mediaClassName="lower-scene__media" />
            <div className="lower-scene__text">
              <p className={`lower-tag lower-tag--${division}`}>{tag}</p>
              <h3>{title}</h3>
              <p className="lower-scene__line">{line}</p>
            </div>
          </li>
        ))}
      </ul>
    </LowerSection>
  );
}

function ServicePanel({ division }) {
  const { label, coverage, items, action, illustration } = HOMEPAGE_LOWER_SERVICES[division];
  const PanelIcon = PANEL_ICONS[division];
  const CoverageIcon = COVERAGE_ICONS[division];
  return (
    <div className={`lower-panel lower-panel--${division}`}>
      <div className="lower-panel__head">
        <span className="lower-panel__icon"><PanelIcon size={22} aria-hidden="true" /></span>
        <p className="lower-panel__label">{label}</p>
        <p className="lower-coverage"><CoverageIcon size={16} aria-hidden="true" />{coverage}</p>
      </div>
      <Figure illustration={illustration} className="lower-panel__visual" mediaClassName="lower-panel__media" />
      <ul className="lower-items">
        {items.map(({ id, title, line, to, enquiries }) => {
          const ItemIcon = ITEM_ICONS[id];
          return (
            <li key={id} className="lower-item">
              <span className="lower-item__icon">{ItemIcon && <ItemIcon size={18} aria-hidden="true" />}</span>
              <div>
                <h3><Link to={to}>{title}<ArrowRight className="lower-arrow" size={16} aria-hidden="true" /></Link></h3>
                <p className="lower-item__line">{line}</p>
                {enquiries && (
                  <div className="lower-chips">
                    {enquiries.map((enquiry) => {
                      const EnquiryIcon = ENQUIRY_ICONS[enquiry.id];
                      return (
                        <Link key={enquiry.id} to={enquiry.to} className="lower-chip" aria-label={enquiry.accessibleName}>
                          {EnquiryIcon && <EnquiryIcon size={16} aria-hidden="true" />}{enquiry.label}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      <div className="lower-panel__action">
        <Link to={action.to} className="lower-action">{action.label}<ArrowRight size={16} aria-hidden="true" /></Link>
      </div>
    </div>
  );
}

function Services() {
  const { heading, intro } = HOMEPAGE_LOWER_SERVICES;
  return (
    <LowerSection id="S-2" className="lower-services">
      <div className="lower-head">
        <SectionHead id="S-2" heading={heading} />
        <p className="lower-intro">{intro}</p>
      </div>
      <div className="lower-paths">
        <ServicePanel division="hardware" />
        <ServicePanel division="software" />
      </div>
    </LowerSection>
  );
}

function Process() {
  const { heading, intro, steps } = HOMEPAGE_LOWER_PROCESS;
  return (
    <LowerSection id="S-3" className="lower-section--band lower-process">
      <div className="lower-head-split">
        <div><SectionHead id="S-3" heading={heading} /></div>
        <p className="lower-intro">{intro}</p>
      </div>
      <ol className="lower-steps">
        {steps.map(({ step, name, description, output }) => (
          <li key={step} className="lower-step">
            <span className="lower-step__num">{step}</span>
            <div className="lower-step__body">
              <h3>{name}</h3>
              <p className="lower-step__desc">{description}</p>
              <p className="lower-step__out"><CircleCheck size={16} aria-hidden="true" />{output}</p>
            </div>
          </li>
        ))}
      </ol>
    </LowerSection>
  );
}

function Example() {
  const { notice, heading, body, nodes, steps, illustration } = HOMEPAGE_LOWER_EXAMPLE;
  const art = artworkFor(illustration);
  const DiagramGlyph = art?.Artwork;
  return (
    <LowerSection id="S-4" className="lower-example">
      <div className="lower-example__grid">
        <div>
          <p className="lower-label">{section('S-4').label}</p>
          <p className="lower-notice"><Info size={16} aria-hidden="true" />{notice}</p>
          <h2 id={section('S-4').headingId}>{heading}</h2>
          <p className="lower-example__body">{body}</p>
        </div>
        {art && (
          <figure className="lower-diagram">
            <div className="lower-nodes">
              {nodes.map(({ id, label }, index) => (
                <Fragment key={id}>
                  {index > 0 && <ArrowRight className="lower-node-arrow" size={20} aria-hidden="true" />}
                  <div className="lower-node">
                    <DiagramGlyph entry={art.entry} part={id} />
                    <span className="lower-node__label">{label}</span>
                  </div>
                </Fragment>
              ))}
            </div>
          </figure>
        )}
      </div>
      <ol className="lower-ex-steps">
        {steps.map(({ id, label, text }) => (
          <li key={id} className={`lower-ex-step lower-ex-step--${id}`}>
            <h3>{label}</h3>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </LowerSection>
  );
}

function About() {
  const { heading, body, location, link } = HOMEPAGE_LOWER_ABOUT;
  return (
    <LowerSection id="S-5" className="lower-section--rule lower-about">
      <div className="lower-about__grid">
        <div>
          <SectionHead id="S-5" heading={heading} />
          <p className="lower-location"><MapPin size={18} aria-hidden="true" />{location}</p>
        </div>
        <div className="lower-about__body">
          <p><BrandText text={body} /></p>
          <Link to={link.to} className="lower-text-link">
            <span><BrandText text={link.label} /></span><ArrowRight size={18} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </LowerSection>
  );
}

function Closing() {
  const { heading, body, action } = HOMEPAGE_LOWER_CLOSING;
  // Amendment V1 / ADR-008: no media DOM at all (no poster, overlay or toggle) unless the CLOSING_VIDEO_ENABLED
  // switch puts VID-01 and VID-02 in the register (FEAT-007 FR-07, design.md 5).
  const media = hasClosingVideo();
  const video = useClosingVideo(media);
  return (
    <LowerSection
      id="S-6"
      className="lower-section--dark lower-closing"
      backdrop={media && <ClosingBackdrop video={video} />}
      after={media && video.showControl && <ClosingVideoToggle video={video} />}
    >
      <div className="lower-closing__grid">
        <div>
          <SectionHead id="S-6" heading={heading} />
          <p className="lower-intro">{body}</p>
        </div>
        <Link to={action.to} className="lower-cta" data-nudge-avoid>{action.label}<ArrowRight size={18} aria-hidden="true" /></Link>
      </div>
    </LowerSection>
  );
}

export default function HomepageLower() {
  const rootRef = useRef(null);
  useSectionRise(rootRef);
  return (
    <div className="lower" data-homepage-lower ref={rootRef}>
      <Audience />
      <Services />
      <Process />
      <Example />
      <About />
      <Closing />
    </div>
  );
}
