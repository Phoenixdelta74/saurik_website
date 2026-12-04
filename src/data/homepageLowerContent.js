// FEAT-006: copy for the lower sections (S-1 to S-6) of the homepage (promoted to / by FEAT-007, ADR-008).
// Approved at Gate A and Gate B on 2026-11-26 (spec section 5.3, slots D-01 to D-24 and D-26 to D-43; D-42 replaces
// D-18). Only fact tokens and the brand name are interpolated, so each sentence stays readable here. Imports only
// data modules so `node` can load it in tests; no window or document access.
import { COMPANY_INFO, COMPANY_LOCATION, DELIVERY_PROCESS, ON_SITE_SUPPORT, SOFTWARE_DELIVERY } from './companyData.js';
import { HARDWARE_CATEGORIES, HARDWARE_CONFIRMED_OFFERINGS } from './hardwareData.js';
import { SOFTWARE_CAPABILITIES } from './softwareData.js';

// Tree-shaking (technical-design LH-3): every export that reads facts is built by a function called with a
// /* @__PURE__ */ annotation, so a bundle that does not use the module drops it instead of keeping call and spread residue.
function facts() {
  const { amc, cctvIntercomInstallation: cctv } = HARDWARE_CONFIRMED_OFFERINGS;
  const [homeMarket, wideMarket] = SOFTWARE_DELIVERY.markets;
  return {
    amc,
    cctv,
    onSiteRegion: ON_SITE_SUPPORT.regions[0],
    markets: `${homeMarket} and ${wideMarket}`,
    delivered: `${SOFTWARE_DELIVERY.mode}ly`,
  };
}

// A renamed or removed /hardware anchor fails the import (and so `npm.cmd test` and the build), never renders empty.
function hardwareCategory(id) {
  const category = HARDWARE_CATEGORIES.find((entry) => entry.id === id);
  if (!category) throw new Error(`homepageLowerContent: hardware category "${id}" is missing from HARDWARE_CATEGORIES`);
  return category;
}

// Topics accepted by src/pages/Contact.jsx (checked by test/verify_homepage.cjs).
export const HOMEPAGE_LOWER_CONTACT_TOPICS = {
  cctvResidential: 'cctv_residential',
  cctvCommercial: 'cctv_commercial',
  hardwareQuote: 'hardware_quote',
  customApps: 'custom_apps',
};
const contactTopic = (topic) => `/contact?topic=${topic}`;

// The component wraps this token in a no-wrap span (a1-design.md section 2).
export const HOMEPAGE_LOWER_BRAND = /* @__PURE__ */ (() => COMPANY_INFO.shortName)();

// Story order, DOM ids and story labels (D-26 to D-31).
export const HOMEPAGE_LOWER_SECTIONS = [
  { id: 'S-1', anchor: 'who-we-work-with', headingId: 'who-we-work-with-heading', label: "Who it's for" },
  { id: 'S-2', anchor: 'service-paths', headingId: 'service-paths-heading', label: 'What we do' },
  { id: 'S-3', anchor: 'how-we-work', headingId: 'how-we-work-heading', label: 'How it goes' },
  { id: 'S-4', anchor: 'example', headingId: 'example-heading', label: 'What you end up with' },
  { id: 'S-5', anchor: 'about-saurik-it', headingId: 'about-saurik-it-heading', label: 'Who we are' },
  { id: 'S-6', anchor: 'start-enquiry', headingId: 'start-enquiry-heading', label: 'Talk to us' },
];

const DIVISION_LABELS = { hardware: 'IT Infrastructure', software: 'Software & AI' };
export const HOMEPAGE_AUDIENCE_DISCLOSURE = 'Illustrations are fictional.';

// S-1 (D-32 to D-36). Groups carry the division tag text as well as colour (Gate B Q-1).
export const HOMEPAGE_LOWER_AUDIENCE = /* @__PURE__ */ buildAudience();
function buildAudience() {
  const { amc, cctv, onSiteRegion, markets, delivered } = facts();
  return {
    heading: 'Who we work with.',
    intro: `Whether you are protecting a home, running a shop or office, or building software for a growing business, here is where ${COMPANY_INFO.shortName} fits.`,
    groups: [
      {
        id: 'homes',
        division: 'hardware',
        tag: DIVISION_LABELS.hardware,
        title: `Homes in ${onSiteRegion}.`,
        line: `${cctv.name} for your home, installed on-site in ${onSiteRegion}. You do not need a company name to enquire.`,
        illustration: 'IL-01',
      },
      {
        id: 'businesses',
        division: 'hardware',
        tag: DIVISION_LABELS.hardware,
        title: `Shops, offices and businesses in ${onSiteRegion}.`,
        line: `${cctv.name} ${cctv.service}, computer sales and service, server installation and service, and ${amc.name}, on-site in ${onSiteRegion}.`,
        illustration: 'IL-02',
      },
      {
        id: 'software',
        division: 'software',
        tag: DIVISION_LABELS.software,
        title: `Businesses across ${markets}.`,
        line: `Software and AI, from data analytics and workflow automation to web and mobile apps, delivered ${delivered}.`,
        illustration: 'IL-03',
      },
    ],
  };
}

// S-2 (D-01 to D-11, D-37 to D-39). D-05 and D-06 keep the approved wording, keyed to their category ids (Gate B G-1).
export const HOMEPAGE_LOWER_SERVICES = /* @__PURE__ */ buildServices();
function buildServices() {
  const { amc, cctv, onSiteRegion, markets, delivered } = facts();
  return {
    heading: 'Find the service you need.',
    intro: 'Choose a service to see how it works, or start an enquiry with your topic already selected. Scope, pricing and support terms are confirmed in your quotation.',
    hardware: {
      label: DIVISION_LABELS.hardware,
      coverage: `Installed and serviced on-site in ${onSiteRegion}.`,
      items: [
        {
          id: 'cctv',
          categoryId: hardwareCategory('cctv').id,
          title: `${cctv.name} ${cctv.service}`,
          line: 'For homes and businesses.',
          to: `/hardware#${hardwareCategory('cctv').id}`,
          enquiries: [
            {
              id: 'home',
              label: 'For my home',
              accessibleName: `${cctv.name} for my home: start an enquiry`,
              to: contactTopic(HOMEPAGE_LOWER_CONTACT_TOPICS.cctvResidential),
            },
            {
              id: 'business',
              label: 'For my business',
              accessibleName: `${cctv.name} for my business: start an enquiry`,
              to: contactTopic(HOMEPAGE_LOWER_CONTACT_TOPICS.cctvCommercial),
            },
          ],
        },
        {
          id: 'computers',
          categoryId: hardwareCategory('computers').id,
          title: 'Computer sales and service',
          line: 'Requirements, upgrades, diagnostics and setup.',
          to: `/hardware#${hardwareCategory('computers').id}`,
        },
        {
          id: 'servers',
          categoryId: hardwareCategory('servers').id,
          title: 'Server installation and service',
          line: 'On-premise installation, configuration and servicing.',
          to: `/hardware#${hardwareCategory('servers').id}`,
        },
        {
          id: 'amc',
          categoryId: null,
          title: `${amc.name} (annual maintenance contract)`,
          line: 'Maintenance for your equipment, with terms agreed in your quotation.',
          to: contactTopic(HOMEPAGE_LOWER_CONTACT_TOPICS.hardwareQuote),
        },
      ],
      action: { label: 'Request a hardware quote', to: contactTopic(HOMEPAGE_LOWER_CONTACT_TOPICS.hardwareQuote) },
      illustration: 'IL-04',
    },
    software: {
      label: DIVISION_LABELS.software,
      coverage: `Delivered ${delivered} for businesses across ${markets}.`,
      items: SOFTWARE_CAPABILITIES.map(({ id, title, subtitle }) => ({ id, title, line: subtitle, to: `/software#${id}` })),
      action: { label: 'Discuss a software project', to: contactTopic(HOMEPAGE_LOWER_CONTACT_TOPICS.customApps) },
      illustration: 'IL-05',
    },
  };
}

// S-3 (D-12 to D-14). The steps are the shared delivery process, verbatim.
export const HOMEPAGE_LOWER_PROCESS = /* @__PURE__ */ (() => ({
  heading: 'From requirement to agreed handover.',
  intro: 'The detail varies by engagement, but every conversation follows four stages, so responsibilities and outputs are clear.',
  steps: DELIVERY_PROCESS,
}))();

// S-4 (D-15 to D-17, D-42). The diagram node labels are HTML text beside the IL-06 glyphs.
export const HOMEPAGE_LOWER_EXAMPLE = /* @__PURE__ */ buildExample();
function buildExample() {
  const { onSiteRegion } = facts();
  return {
    notice: 'Illustrative example — not a client case study',
    heading: 'One requirement can involve both infrastructure and software.',
    body: 'This hypothetical example shows the kind of scope we could discuss. It does not describe completed work or measured outcomes.',
    nodes: [
      { id: 'cameras', label: 'Cameras' },
      { id: 'recorder', label: 'Recorder or server' },
      { id: 'dashboard', label: 'Permission-aware dashboard' },
    ],
    steps: [
      {
        id: 'requirement',
        label: 'Requirement',
        text: `A business with several premises in ${onSiteRegion} wants to review security incidents and equipment status in one place.`,
      },
      {
        id: 'scope',
        label: 'Possible scope',
        text: 'Review the existing cameras and recording equipment, then define a permission-aware dashboard for event records and follow-up tasks.',
      },
      {
        id: 'output',
        label: 'Agreed output',
        text: 'The quotation would identify selected equipment, software functions, access roles, delivery stages, and support terms.',
      },
    ],
    illustration: 'IL-06',
  };
}

// S-5 (D-19 to D-21, D-40, D-41). The body is D-20 followed by D-40, as one paragraph.
export const HOMEPAGE_LOWER_ABOUT = /* @__PURE__ */ buildAbout();
function buildAbout() {
  const { onSiteRegion, markets, delivered } = facts();
  return {
    heading: COMPANY_INFO.tagline,
    body: `${COMPANY_INFO.name} works across IT infrastructure and software. We start with your requirement, then agree the scope and terms with you before work begins. On-site support is available in ${onSiteRegion}. Software and AI projects are delivered ${delivered} for businesses across ${markets}.`,
    location: `Based in ${COMPANY_LOCATION.label}.`,
    link: { label: `About ${COMPANY_INFO.shortName}`, to: '/about' },
  };
}

// S-6 (D-22 to D-24). The contact page prepares a draft; nothing here claims an enquiry is sent.
export const HOMEPAGE_LOWER_CLOSING = {
  heading: 'Tell us what you need to install, build or service.',
  body: 'Describe your requirement on the contact page. It prepares an email draft or a WhatsApp message with your topic included, and you send it yourself.',
  action: { label: 'Discuss your requirement', to: '/contact' },
};

// S-6 background video control (D-44, Amendment V1). The name stays the same in both states; aria-pressed carries the state.
export const HOMEPAGE_LOWER_CLOSING_VIDEO = { pauseLabel: 'Pause background video' };

// Image register (FR-19, AC-25). S-1 uses generated raster illustrations; the remaining artwork is inline SVG.
const originalArtwork = (entry) => ({
  type: 'B',
  source: 'Original artwork, inline SVG in src/components/HomepageLowerIllustrations.jsx',
  author: 'SAURIK IT (designer agent draft, FEAT-006)',
  licence: 'Original, SAURIK IT',
  consentRecord: null,
  date: '2026-11-26',
  permittedUse: 'Homepage and site use',
  ...entry,
});

// Owner-supplied AI-generated media (Amendment V1, FR-V1-11, LH-V1-7). Type B: never presented as a real installation.
// The owner confirmed the generator account's commercial-use terms on 2026-12-04 (GV-4, FEAT-007 Gate A).
const aiGeneratedMedia = (entry) => ({
  type: 'B',
  section: 'S-6',
  source: 'AI-generated (Google Gemini), abstract, no people',
  author: 'Owner, generated with Google Gemini',
  generator: 'Google Gemini',
  licence: 'Owner-supplied AI-generated media; provenance recorded',
  provenance: 'Generated 2026-11-26; visible watermark cropped out, as the owner directed at Gate A (VQ-7); account terms confirmed by the owner on 2026-12-04 (GV-4); SynthID retained; 1280x400 seamless loop, darkened, desaturated, lightly blurred, audio removed',
  termsConfirmed: true,
  consentRecord: null,
  date: '2026-11-26',
  permittedUse: 'Decorative background, S-6, homepage',
  alt: '',
  caption: null,
  width: 1280,
  height: 400,
  ...entry,
});

// FEAT-007 / ADR-008: owner-reviewed switch. true adds VID-01 and VID-02 to the register, ships the S-6 video
// and poster, and extends the privacy notice. Preconditions: TC-V1-08 by eye, O-9 decided, media tracked.
export const CLOSING_VIDEO_ENABLED = false;

// S-6 background video and its poster (Amendment V1). Kept in source so re-enabling is the one line above (OD-2).
export const CLOSING_VIDEO_REGISTER_ENTRIES = /* @__PURE__ */ (() => [
  aiGeneratedMedia({ id: 'VID-01', medium: 'video' }),
  aiGeneratedMedia({ id: 'VID-02', medium: 'poster' }),
])();

export const HOMEPAGE_LOWER_IMAGE_REGISTER = /* @__PURE__ */ (() => [
  originalArtwork({
    id: 'IL-01',
    section: 'S-1',
    src: '/images/audience/home.jpg',
    generator: 'OpenAI image generation',
    source: 'AI-generated fictional illustration, 2026-11-27',
    author: 'SAURIK IT using OpenAI image generation',
    licence: 'Owner-generated artwork; provenance recorded',
    date: '2026-11-27',
    alt: 'Illustration of a home entrance with CCTV and an intercom',
    caption: null,
    width: 800,
    height: 500,
  }),
  originalArtwork({
    id: 'IL-02',
    section: 'S-1',
    src: '/images/audience/business.jpg',
    generator: 'OpenAI image generation',
    source: 'AI-generated fictional illustration, 2026-11-27',
    author: 'SAURIK IT using OpenAI image generation',
    licence: 'Owner-generated artwork; provenance recorded',
    date: '2026-11-27',
    alt: 'Illustration of a person at a shop workstation with a CCTV camera',
    caption: null,
    width: 800,
    height: 500,
  }),
  originalArtwork({
    id: 'IL-03',
    section: 'S-1',
    src: '/images/audience/software.jpg',
    generator: 'OpenAI image generation',
    source: 'AI-generated fictional illustration, 2026-11-27',
    author: 'SAURIK IT using OpenAI image generation',
    licence: 'Owner-generated artwork; provenance recorded',
    date: '2026-11-27',
    alt: 'Illustration of a laptop and phone showing an example software interface',
    caption: 'Example interface',
    width: 800,
    height: 500,
  }),
  originalArtwork({
    id: 'IL-04',
    section: 'S-2',
    alt: 'Line illustration of a CCTV camera, an intercom unit and a tower server',
    caption: null,
    width: 560,
    height: 220,
  }),
  originalArtwork({
    id: 'IL-05',
    section: 'S-2',
    alt: 'Generic dashboard with a trend chart and a workflow that pauses at a human review step',
    caption: 'Example interface',
    width: 560,
    height: 220,
  }),
  // Three node glyphs registered as one entry (Gate B Q-3). Decorative: the HTML node labels carry the meaning.
  originalArtwork({
    id: 'IL-06',
    section: 'S-4',
    alt: '',
    caption: null,
    width: 120,
    height: 80,
  }),
  // S-6 background video and its poster (Amendment V1) join only when CLOSING_VIDEO_ENABLED is true (ADR-008).
  ...(CLOSING_VIDEO_ENABLED ? CLOSING_VIDEO_REGISTER_ENTRIES : []),
])();

// The single predicate for "the closing video ships": used by HomepageLower.jsx (render), scripts/prerender.js
// (media copy), livingSiteContent.js (privacy wording) and test/verify_homepage.cjs, so all four agree.
export function hasClosingVideo(register = HOMEPAGE_LOWER_IMAGE_REGISTER) {
  return ['VID-01', 'VID-02'].every((id) => register.some((entry) => entry.id === id));
}
