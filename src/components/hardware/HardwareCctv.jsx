import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Eye, HardDrive, House, Smartphone, Wrench } from 'lucide-react';
import GlassSwitch from './GlassSwitch';
import CctvSceneA from './CctvSceneA';
import { HARDWARE_PAGE } from '../../data/hardwareData';

// FEAT-008: the CCTV centrepiece (design.md section 2, row 2). Both premises blocks are always in the HTML; the checked
// premises radio decides which one shows (Hardware.css). Without :has() both show, one after the other.
const PREMISES_ICONS = { business: Building2, home: House };
const CARD_ICONS = { coverage: Eye, recording: HardDrive, installation: Wrench, viewing: Smartphone };
const contactPath = (topic) => `/contact?topic=${topic}`;

const HardwareCctv = () => {
  const { cctv } = HARDWARE_PAGE;
  const premisesOptions = cctv.premises.map(({ value, option }) => ({ value, label: option, Icon: PREMISES_ICONS[value] }));

  return (
    <section className="hw-section hw-section--rule hw-cctv" id="cctv" aria-labelledby="hw-cctv-heading">
      <div className="hw-wrap" data-rise="">
        <div className="hw-cctv__head">
          <p className="hw-label">{cctv.label}</p>
          <h2 id="hw-cctv-heading">{cctv.heading}</h2>
          <p className="hw-story">{cctv.story}</p>
          <p className="hw-intro">{cctv.invitation}</p>
          <GlassSwitch name="hw-premises" legend={cctv.premisesLegend} options={premisesOptions} defaultValue="business" variant="premises" />
        </div>

        <CctvSceneA />

        <div className="hw-cctv__actions">
          <div className="hw-cctv__cta">
            {cctv.premises.map(({ value, action }) => (
              <Link key={value} className={`hw-action hw-premises--${value}`} to={contactPath(action.topic)}>
                <span>{action.label}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            ))}
          </div>
          <Link className="hw-text-link" to={cctv.guide.to}>
            <span>{cctv.guide.label}</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <div className="hw-cctv__notes">
            <p className="hw-note">{cctv.quotationNote}</p>
            {cctv.intercomNote ? <p className="hw-note">{cctv.intercomNote}</p> : null}
          </div>
        </div>

        {cctv.premises.map(({ value, tag, lead, cards, note }) => {
          const PremisesIcon = PREMISES_ICONS[value];
          return (
            <div key={value} className={`hw-panel hw-plan hw-premises--${value}`}>
              <p className="hw-tag hw-tag--hardware hw-tag--icon">
                <PremisesIcon size={16} aria-hidden="true" />
                <span>{tag}</span>
              </p>
              <p className="hw-plan__lead">{lead}</p>
              <ul className="hw-plan__items">
                {cards.map(({ icon, title, text }) => {
                  const CardIcon = CARD_ICONS[icon];
                  return (
                    <li key={title} className="hw-feature">
                      <span className="hw-icon-box"><CardIcon size={20} aria-hidden="true" /></span>
                      <h3>{title}</h3>
                      <p>{text}</p>
                    </li>
                  );
                })}
              </ul>
              <p className="hw-plan__note">{note}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default HardwareCctv;
