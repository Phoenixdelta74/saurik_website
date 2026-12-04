export const COMPANY_INFO = {
  name: 'SAURIK IT Private Limited',
  shortName: 'SAURIK IT',
  legalName: 'SAURIK IT Private Limited',
  tagline: 'Technology, Deliberately.',
  description: 'Data analytics, Generative and Agentic AI, custom web and mobile applications, website services, and IT hardware sales and services shaped around specific requirements.',
  email: 'contact@saurikit.in',
  phone: '9862087157',
  phoneDisplay: '+91 98620 87157',
  whatsappNumber: '919862087157',
  whatsappLink: 'https://wa.me/919862087157?text=Hello%20Saurik%20IT%2C%20I%20would%20like%20to%20discuss%20a%20requirement.',
  availability: 'Availability and service location are confirmed for each enquiry.',
};

export const WORKING_PRINCIPLES = [
  {
    id: 'scoping',
    title: 'Scope Before Delivery',
    description: 'The proposal can record the requested functions, data, equipment, responsibilities, and exclusions before work begins.',
  },
  {
    id: 'accountability',
    title: 'Named Responsibilities',
    description: 'The engagement plan identifies the contacts responsible for review, implementation decisions, approvals, and handover.',
  },
  {
    id: 'pragmatism',
    title: 'Fit-for-purpose Choices',
    description: 'Recommendations are evaluated against the stated operational need, existing environment, constraints, and budget.',
  },
  {
    id: 'support',
    title: 'Agreed Handover and Support',
    description: 'Documentation, access transfer, training, maintenance, and support are included only as described in the accepted quotation or contract.',
  },
];

export const DELIVERY_PROCESS = [
  {
    step: '01',
    name: 'Understand',
    summary: 'Requirement review',
    description: 'Review the workflow, users, information, equipment, or site context relevant to the enquiry.',
    output: 'A requirement summary for the customer to review.',
  },
  {
    step: '02',
    name: 'Plan',
    summary: 'Proposed scope',
    description: 'Define the proposed solution, responsibilities, assumptions, commercial terms, and delivery stages.',
    output: 'A proposal or quotation with scope-specific terms.',
  },
  {
    step: '03',
    name: 'Deliver',
    summary: 'Implementation',
    description: 'Carry out the software work, configuration, supply, installation, or service included in the accepted scope.',
    output: 'The agreed implementation and its verification evidence.',
  },
  {
    step: '04',
    name: 'Support',
    summary: 'Handover and next steps',
    description: 'Complete the agreed handover and identify any maintenance or support arrangements included in the engagement.',
    output: 'The handover items and support terms stated in the agreement.',
  },
];

// FEAT-003 A1 (FR-16): owner-confirmed support facts. Used only by the homepage preview copy for now;
// existing pages, the chat grounding, and the API do not read these exports.
export const SUPPORT_COMMITMENT = {
  active: true,
  measure: 'resolution',
  scope: 'all-customers',
  hours: 48,
  unit: 'working-hours',
  startsFrom: 'query',
  label: '48 working hours',
  source: 'FEAT-003 A1 Gate A, 2026-11-25',
};

export const ON_SITE_SUPPORT = {
  available: true,
  regions: ['Tripura'],
  source: 'FEAT-003 A1 Q5',
};

// FEAT-006 (Q9a): owner-approved company location. Used only by the homepage preview for now.
export const COMPANY_LOCATION = {
  city: 'Agartala',
  region: 'Tripura',
  label: 'Agartala, Tripura',
  source: 'FEAT-006 Q9a',
};

// FEAT-006 (Q9): software and AI are delivered remotely, across India and worldwide.
// Infrastructure geography stays in ON_SITE_SUPPORT (Tripura only).
export const SOFTWARE_DELIVERY = {
  mode: 'remote',
  markets: ['India', 'worldwide'],
  source: 'FEAT-006 Q9',
};
