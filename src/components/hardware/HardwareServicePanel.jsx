import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CircleCheck, DatabaseBackup, HardDrive, Info, Server, ShieldCheck, Truck, Wrench } from 'lucide-react';

// FEAT-008: the computers and servers sections (design.md section 2, rows 3 and 4). Copy comes from HARDWARE_PAGE.
const PANEL_ICONS = { warranty: ShieldCheck, handover: Truck, repair: Wrench, storage: HardDrive, server: Server, backup: DatabaseBackup };

const HardwareServicePanel = ({ content, band = false }) => {
  const headingId = `hw-${content.id}-heading`;
  return (
    <section className={band ? 'hw-section hw-section--band' : 'hw-section'} id={content.id} aria-labelledby={headingId}>
      <div className="hw-wrap hw-split" data-rise="">
        <div>
          <p className="hw-label">{content.label}</p>
          <h2 id={headingId}>{content.heading}</h2>
          <p className="hw-intro">{content.intro}</p>
          <p className="hw-body">{content.body}</p>
          {content.clarification ? (
            <div className="hw-callout">
              <Info size={18} aria-hidden="true" />
              <div>
                <strong>{content.clarification.title}</strong>
                <p>{content.clarification.text}</p>
              </div>
            </div>
          ) : null}
          <h3 className="hw-sub">{content.scopeHeading}</h3>
          <ul className="hw-checks">
            {content.scope.map((item) => (
              <li key={item}>
                <CircleCheck size={18} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="hw-split__action">
            <Link className="hw-action" to={`/contact?topic=${content.action.topic}`}>
              <span>{content.action.label}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
        <div className="hw-panel hw-terms">
          <h3 className="hw-panel__label">{content.panelHeading}</h3>
          <ul>
            {content.panelItems.map(({ icon, title, text }) => {
              const ItemIcon = PANEL_ICONS[icon];
              return (
                <li key={title}>
                  <span className="hw-icon-box"><ItemIcon size={20} aria-hidden="true" /></span>
                  <div>
                    <strong>{title}</strong>
                    <p>{text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default HardwareServicePanel;
