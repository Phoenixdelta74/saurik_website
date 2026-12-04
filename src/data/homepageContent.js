// FEAT-003 Amendment A1: company-first copy for the homepage opening (promoted to / by FEAT-007, ADR-008).
// Approved at Gate A on 2026-11-25 (spec A1.4, slots C-01 to C-11). The H1 intent line is FEAT-007 P-03 (Gate A 2026-12-04). Only fact tokens and the brand name are
// interpolated, so each sentence stays readable here. Imports only data modules so `node` can load it in tests.
import { COMPANY_INFO, ON_SITE_SUPPORT, SUPPORT_COMMITMENT } from './companyData.js';
import { HARDWARE_CONFIRMED_OFFERINGS } from './hardwareData.js';

const { amc, cctvIntercomInstallation } = HARDWARE_CONFIRMED_OFFERINGS;

// The homepage keeps the brand on one line (a1-design.md section 2); the component wraps this token in place.
export const HOMEPAGE_BRAND = COMPANY_INFO.shortName;

export const HOMEPAGE_HERO = {
  // P-03, rendered as two coloured sentences above the display line in the one h1 (FEAT-007 Q1 = A, design.md 2.1).
  // Joined with a space, the two sentences equal P-03.
  intentLine: {
    hardware: 'IT infrastructure in Tripura.',
    software: 'Software and AI across India.',
  },
  title: 'Infrastructure that runs. Software that thinks.',
  intro: `From CCTV, intercom and server installation to custom software and practical AI, ${COMPANY_INFO.shortName} is one partner for your infrastructure and software.`,
  actions: [
    { id: 'hardware', label: 'IT Infrastructure & Support', to: '/hardware' },
    { id: 'software', label: 'Software & AI', to: '/software' },
  ],
};

const divisionCard = (id, label, line, to) => ({ id, label, line, to, accessibleName: `${label}: ${line}` });

export const HOMEPAGE_DIVISION_CARDS = [
  divisionCard(
    'hardware',
    'IT Infrastructure',
    `${cctvIntercomInstallation.name}, server installation, computers and ${amc.name}.`,
    '/hardware',
  ),
  divisionCard('software', 'Software & AI', 'Custom apps, automation and AI that fits how you work.', '/software'),
];

export const HOMEPAGE_STRIP = ['One team', 'One point of contact', 'End-to-end support'];

// C-11 fallback (A1.9): rendered only if the owner withdraws the response commitment (SUPPORT_COMMITMENT.active = false).
export const HOMEPAGE_SUPPORT_FALLBACK = {
  title: 'Support that shows up.',
  text: `On-site in ${ON_SITE_SUPPORT.regions[0]} when needed, with support terms agreed in your quotation.`,
};

const supportReason = SUPPORT_COMMITMENT.active
  ? {
    title: 'Support that shows up.',
    text: `Issues resolved within ${SUPPORT_COMMITMENT.label} of your query, and on-site in ${ON_SITE_SUPPORT.regions[0]} when needed.`,
  }
  : HOMEPAGE_SUPPORT_FALLBACK;

export const HOMEPAGE_REASONS = {
  heading: `Why businesses choose ${COMPANY_INFO.shortName}`,
  items: [
    { title: 'One partner, full stack.', text: 'Hardware to software, with fewer handoffs between suppliers.' },
    { title: 'Built for your business.', text: 'We start from your workflow, not a template.' },
    supportReason,
  ],
};
