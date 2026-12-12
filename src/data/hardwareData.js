import { ON_SITE_SUPPORT } from './companyData.js';

export const HARDWARE_CATEGORIES = [
  {
    id: 'cctv',
    topicKey: 'hardware_cctv',
    title: 'CCTV Sales & Services',
    subtitle: 'Surveillance requirements for business and residential premises',
    summary: 'Discuss camera coverage, recording, viewing, cabling, installation, and service needs before equipment is selected.',
    routes: [
      {
        id: 'business',
        label: 'For My Business',
        context: 'Commercial premises',
        description: 'A business enquiry can cover entrances, work areas, storage, recording access, cabling routes, and existing equipment.',
        features: ['Required coverage areas and lighting conditions', 'Recording duration and access requirements', 'Cabling, network, power, and mounting constraints', 'User access and remote-viewing needs', 'Installation or service scope requested'],
        idealFor: 'Offices, shops, workshops, storage areas, and other business premises',
      },
      {
        id: 'home',
        label: 'For My Home',
        context: 'Residential premises',
        description: 'A residential enquiry can begin with the areas to cover, whether equipment already exists, and any installation constraints.',
        features: ['Indoor or outdoor coverage areas', 'Day, night, audio, and alert preferences', 'Local recording and viewing requirements', 'Cabling and placement considerations', 'Mobile access requested by the household'],
        idealFor: 'Houses, apartments, and other residential premises',
      },
    ],
    buyingAdvice: 'A site discussion or assessment may be proposed when coverage, cabling, power, or mounting cannot be established from the initial enquiry.',
  },
  {
    id: 'computers',
    topicKey: 'hardware_computers',
    title: 'Computer Sales & Services',
    subtitle: 'Computer requirements, upgrades, diagnostics, and setup',
    summary: 'Define intended use, quantity, software needs, existing equipment, and service context before a model or repair scope is proposed.',
    scope: ['Laptop or desktop requirements for individuals or teams', 'Workstation requirements based on the intended software and workload', 'Storage, memory, graphics, and other component upgrades', 'Operating-system and workplace configuration included in the quote', 'Diagnostics and repair options after equipment assessment'],
    procurementNote: 'Brand, condition, availability, warranty, invoice, configuration, and delivery terms are confirmed in the quotation before purchase.',
  },
  {
    id: 'servers',
    topicKey: 'hardware_servers',
    title: 'Server Installation & Service',
    subtitle: 'On-premise server installation, configuration, and servicing',
    summary: 'Assess owned server equipment and the site environment before defining installation, configuration, or maintenance work.',
    scope: ['Rack or tower placement, cabling, power, and cooling review', 'Storage and RAID configuration included in the accepted scope', 'Operating-system and local service configuration', 'Backup requirements and available target systems', 'Inspection and preventive service tasks agreed after assessment'],
    clarification: 'The confirmed offering is on-premise server installation and service. Public cloud hosting and server rental are not advertised as services.',
  },
];

export const BUYING_PROCESS = [
  { step: '01', title: 'Requirement', description: 'Share the intended use, quantity, existing equipment, site context, and whether advice, supply, installation, or service is needed.' },
  { step: '02', title: 'Recommendation & Quotation', description: 'Review a quotation that identifies the proposed equipment or work, assumptions, availability, pricing, warranty terms, and exclusions.' },
  { step: '03', title: 'Supply & Setup', description: 'After acceptance, complete only the supply, configuration, installation, and testing recorded in the quotation.' },
  { step: '04', title: 'Handover & Agreed Support', description: 'Confirm the delivered items, basic operation, documentation, warranty information, and any support arrangement included in the quotation.' },
];

export const HARDWARE_FAQS = [
  { q: 'Is a site assessment available for CCTV?', a: 'A site discussion or assessment may be recommended when camera coverage, lighting, cable routes, power, mounting, or existing equipment cannot be confirmed remotely. Availability and any assessment charge are confirmed for the enquiry.' },
  { q: 'Can remote CCTV viewing be included?', a: 'Remote viewing can be considered when the selected equipment, internet connection, account setup, and security requirements support it. Devices, features, recurring costs, and configuration responsibilities are confirmed in the quotation.' },
  { q: 'What condition and warranty apply to computers or components?', a: 'Brand, model, condition, included accessories, invoice details, and manufacturer or seller warranty terms are identified in the quotation. Do not assume a warranty or sealed-new condition unless it is recorded there.' },
  { q: 'What can server servicing include?', a: 'The scope may include hardware inspection, storage-health checks, cleaning, cooling review, firmware review, or backup checks. The actual tasks depend on the equipment, access, condition, and accepted service quotation.' },
];

// FEAT-003 A1 (FR-16): owner-confirmed hardware offerings. No AMC terms are published (publishedTerms: null).
// Networking is intentionally absent (A1.10 item 3). Not read by contact or the chat grounding. Since FEAT-008 (D-12,
// D-13), /hardware renders lines derived from these facts through HARDWARE_PAGE below; components never import them.
export const HARDWARE_CONFIRMED_OFFERINGS = {
  amc: { offered: true, name: 'AMC', publishedTerms: null },
  cctvIntercomInstallation: {
    offered: true,
    name: 'CCTV and intercom',
    systems: ['CCTV', 'intercom'],
    service: 'installation',
  },
};

// FEAT-008 (technical-design HW-2.4): every visible string on /hardware. Components read copy and contact topics only
// from here. Existing page wording moves verbatim with sentence case (Gate B G-5, G-7); the CCTV planning text is the
// retired selector's text with its meaning kept (G-6). Derived lines are null when their fact no longer qualifies.
const cctvRoute = (id) => HARDWARE_CATEGORIES[0].routes.find((route) => route.id === id);
const { amc: amcOffering, cctvIntercomInstallation: intercomOffering } = HARDWARE_CONFIRMED_OFFERINGS;

export const HARDWARE_PAGE = {
  hero: {
    label: 'Hardware & IT Support',
    title: 'Computer and CCTV sales. Server installation and service.',
    intro: 'Discuss computer purchasing or service, residential and business CCTV, or installation and servicing for your owned on-premise server equipment.',
    // P-05 (D-13): shown only while on-site support is available.
    location: ON_SITE_SUPPORT.available ? `Installed and serviced on-site in ${ON_SITE_SUPPORT.regions[0]}.` : null,
    quoteAction: { label: 'Request a quotation', topic: 'hardware_quote' },
    whatsappAction: { label: 'WhatsApp equipment enquiry', newTabNote: '(opens in a new tab)' },
    // Gate B Q5: compact in-page chips replace the "On this page" panel.
    jumpLabel: 'On this page',
    jumpLinks: [
      { id: 'cctv', label: 'CCTV and intercom' },
      { id: 'computers', label: 'Computers' },
      { id: 'servers', label: 'Servers' },
    ],
  },
  cctv: {
    treatment: 'A',
    label: 'CCTV and intercom',
    heading: 'CCTV installation for homes and businesses in Tripura',
    story: 'A visible camera can make someone think twice.',
    invitation: "Tell us which areas you'd like to cover.",
    premisesLegend: 'Choose your premises',
    viewLegend: 'Compare the entrance',
    viewOptions: [
      { value: 'with', label: 'With visible CCTV' },
      { value: 'without', label: 'Without visible CCTV' },
    ],
    sceneTag: 'Illustration',
    guide: { label: 'Read the CCTV installation guide', to: '/services/cctv-installation' },
    quotationNote: 'Your quotation sets out the equipment and installation work included.',
    // P-08 (D-12): shown only while intercom installation is an offered service.
    intercomNote: intercomOffering.offered ? 'Intercom installation can be included in the same enquiry.' : null,
    premises: [
      {
        value: 'business',
        option: 'For my business',
        tag: cctvRoute('business').context,
        lead: 'Business premises and shared operational sites',
        action: { label: 'Discuss CCTV for my business', topic: 'cctv_commercial' },
        cards: [
          { icon: 'coverage', title: 'Coverage & camera options', text: 'Discuss entrances, work areas, storage, lighting, image detail, viewing angles, and any existing cameras before models are selected.' },
          { icon: 'recording', title: 'Recording & access', text: 'Recording duration, recorder capacity, storage options, user permissions, and playback needs influence the proposed setup.' },
          { icon: 'installation', title: 'Cabling & installation context', text: 'Cable routes, distances, mounting surfaces, power, network equipment, weather exposure, and access constraints are reviewed for the site.' },
        ],
        note: 'The accepted quotation identifies any assessment, equipment, cabling, installation, configuration, and handover included.',
      },
      {
        value: 'home',
        option: 'For my home',
        tag: cctvRoute('home').context,
        lead: 'Houses, apartments, and other residential premises',
        action: { label: 'Discuss CCTV for my home', topic: 'cctv_residential' },
        cards: [
          { icon: 'coverage', title: 'Home coverage', text: 'Identify the entrances, indoor or outdoor areas, lighting conditions, viewing preferences, and privacy considerations relevant to the home.' },
          { icon: 'recording', title: 'Recording options', text: 'Discuss local or provider-supported recording, retention needs, account ownership, recurring costs, and access before equipment is chosen.' },
          { icon: 'viewing', title: 'Installation & viewing', text: 'Cable routing, finishes, mounting, internet access, compatible phones, and the people who need viewing access form part of the discussion.' },
        ],
        note: 'Company name is optional. You can begin with the areas to cover and whether this is a new installation or service request.',
      },
    ],
  },
  computers: {
    id: 'computers',
    label: 'Computers',
    heading: 'Computer sales & upgrades',
    intro: 'Computer requirements for individual users, teams, and specialist workloads',
    body: 'Start with intended use, quantity, software needs, existing equipment, and budget. Brand, model, condition, configuration, availability, invoice, and warranty terms are then identified in the quotation.',
    clarification: null,
    scopeHeading: 'Possible computer service scope',
    scope: [
      'Laptop or desktop purchasing based on intended use, quantity, and preferred specifications.',
      'Custom workstations configured for CAD rendering, 3D modelling, and machine learning.',
      'Component upgrades: high-speed NVMe SSD replacements, DDR4/DDR5 RAM, and GPU installations.',
      'OS deployment, corporate domain joining, antivirus endpoint setup, and driver optimization.',
    ],
    action: { label: 'Request computer quotation', topic: 'hardware_computers' },
    panelHeading: 'Terms to confirm before purchase',
    panelItems: [
      { icon: 'warranty', title: 'Warranty & invoice', text: 'The applicable manufacturer or seller warranty and invoice details are stated in the quotation.' },
      { icon: 'handover', title: 'Configuration & handover', text: 'Operating-system, application, account, and handover tasks are included only when listed in the accepted scope.' },
      { icon: 'repair', title: 'Diagnostics & chip-level repairs', text: 'Available diagnostic and repair options are identified after the device and fault have been assessed.' },
    ],
  },
  servers: {
    id: 'servers',
    label: 'Servers',
    heading: 'Server installation & service',
    intro: 'On-premise rack and tower server setup, RAID storage configuration, and preventive maintenance',
    body: 'The service can cover physical placement, local storage and operating-system configuration, or preventive maintenance for equipment you own.',
    clarification: {
      title: 'Service clarification',
      text: 'We provide on-premise installation, physical deployment, and preventive servicing for your owned server equipment. We do not provide public cloud hosting or third-party web server rental.',
    },
    scopeHeading: 'Server deployment scope',
    scope: [
      'Physical server rack mounting, cable dressing, PDU power management, and cooling review.',
      'Hardware RAID configuration selected for the agreed storage and redundancy requirement; RAID does not replace a backup.',
      'Operating system installation: Windows Server (Active Directory, DNS, File Share) or Linux.',
      'Preventive servicing: thermal paste renewal, dust extraction, fan diagnostics, and firmware upgrades.',
    ],
    action: { label: 'Request server installation service', topic: 'hardware_servers' },
    panelHeading: 'Possible maintenance checks',
    panelItems: [
      { icon: 'storage', title: 'RAID health & SMART monitoring', text: 'Review of available controller status, disk health indicators, and rebuild state where supported by the equipment.' },
      { icon: 'server', title: 'Thermal & power redundancy', text: 'Inspection of cooling and power status using the checks supported by the equipment and accepted service scope.' },
      { icon: 'backup', title: 'Backup requirement review', text: 'Existing backup targets, schedules, restoration needs, and responsibilities can be reviewed as part of the scope.' },
    ],
  },
  process: {
    label: 'How it works',
    heading: 'How our equipment quotation and deployment works',
    intro: 'Exact availability, model selection, itemized pricing, warranties, and deployment arrangements are confirmed in writing.',
    stepPrefix: 'Step',
  },
  // P-09 (D-12, Gate B Q3): a general service line after the process steps, not the end of Servers. Rendered only while
  // AMC is offered with no published terms; equal to the homepage S-2 AMC item (checked by test/verify_hardware.cjs).
  amc: amcOffering.offered && amcOffering.publishedTerms === null
    ? { title: `${amcOffering.name} (annual maintenance contract)`, line: 'Maintenance for your equipment, with terms agreed in your quotation.', topic: 'hardware_quote' }
    : null,
  faq: {
    label: 'Questions',
    heading: 'Common questions regarding hardware and installations',
  },
  closing: {
    label: 'Talk to us',
    heading: 'Need an itemized quotation for your facility or home?',
    body: 'Share your equipment list, site context, or service request so the email or WhatsApp conversation can begin with useful details.',
    action: { label: 'Request itemized quotation', topic: 'hardware_quote' },
  },
};
