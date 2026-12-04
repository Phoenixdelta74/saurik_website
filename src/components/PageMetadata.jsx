import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { USE_CASE_PAGES } from '../data/useCaseAnalytics';

const useCaseMeta = Object.fromEntries(
  Object.entries(USE_CASE_PAGES).map(([path, page]) => [path, [page.title, page.description]])
);

// FEAT-007 Part B (spec section 8, P-01 to P-19b, approved at Gate A 2026-12-04): infrastructure is on-site in Tripura
// only; software is delivered across India. index.html and public/arthos/index.html carry the same static values.
export const PAGE_METADATA = {
  ...useCaseMeta,
  '/': [
    'IT Infrastructure in Tripura, Software & AI Across India',
    'CCTV, intercom and server installation on-site in Tripura, and custom software and AI for businesses across India. Talk to SAURIK IT in Agartala.'
  ],
  '/software': [
    'Software Development, AI & Operational Systems',
    'Explore custom operational software, predictive data analytics, and carefully bounded agentic AI workflows with mandatory human review.'
  ],
  '/hardware': [
    'CCTV, Computers & Server Infrastructure',
    'Commercial and residential CCTV surveillance, business computer sales and servicing, and server installation and service in Tripura.'
  ],
  '/about': [
    'About SAURIK IT',
    'Learn about the operational technology, software engineering, and regional IT infrastructure services offered by SAURIK IT Private Limited in Agartala, Tripura.'
  ],
  '/contact': [
    'Discuss your requirement',
    'Prepare an email enquiry or open WhatsApp to discuss your field operations, custom software, CCTV, or hardware requirement.'
  ],
  '/privacy': [
    'Privacy Policy & DPDP 2025 Notice',
    "Understand how SAURIK IT handles personal data, multi-tenant AI RAG isolation, and rights under India's Digital Personal Data Protection Act."
  ],
  '/terms': [
    'Terms of Service & Business Terms',
    'Terms and conditions governing SAURIK IT software platforms, Saurik AI Chatbot subscriptions, IT hardware sales, and engineering services.'
  ],
  '/refund-policy': [
    'Cancellation & Refund Policy',
    'Transparent cancellation, refund processing, and warranty terms for SAURIK IT SaaS subscriptions, AI setup packages, and hardware sales.'
  ],
  '/track': [
    'Saurik Track — GPS Attendance & Van-Stock Tracking for Field Teams',
    "Know who's on shift, where visits happened, and what's left in the van. Saurik Track pairs GPS attendance with live inventory for field sales and service teams. Free 30-day trial."
  ],
  '/track/': [
    'Saurik Track — GPS Attendance & Van-Stock Tracking for Field Teams',
    "Know who's on shift, where visits happened, and what's left in the van. Saurik Track pairs GPS attendance with live inventory for field sales and service teams. Free 30-day trial."
  ],
  '/arthos': [
    'Arthos Invoice Studio — Local-First GST Invoicing',
    'GST-aware invoicing, collections tracking and price history for small businesses, with your data stored locally on your computer. Arthos Cloud is planned.'
  ],
  '/arthos/': [
    'Arthos Invoice Studio — Local-First GST Invoicing',
    'GST-aware invoicing, collections tracking and price history for small businesses, with your data stored locally on your computer. Arthos Cloud is planned.'
  ],
  '/services/website-development': [
    'Website Development & Design for Businesses in India',
    'Mobile-first business websites, catalogues and portals, designed around your requirement and delivered remotely for businesses across India.'
  ],
  '/services/cctv-installation': [
    'CCTV Installation & Maintenance in Tripura',
    'High-definition IP surveillance, NVR storage, and remote mobile viewing for commercial, retail, and residential premises across Agartala and Tripura.'
  ],
  '/services/custom-software': [
    'Custom Software Development Company in India',
    'Custom web applications, operational portals, inventory tracking and workflow automation, built around your workflow and delivered remotely across India.'
  ],
  '/ai-chatbot': [
    'AI Chatbot for Business Websites in India',
    'AI assistant trained only on your approved business content. It answers customer questions with source citations, captures leads and hands off to WhatsApp.'
  ],
};

export default function PageMetadata() {
  const { pathname } = useLocation();
  useEffect(() => {
    const [title, description] = PAGE_METADATA[pathname] || ['Page not found', 'Find your way back to SAURIK IT services and contact information.'];
    const pageTitle = (pathname === '/track' || pathname === '/track/') ? title : `${title} | SAURIK IT`;
    document.title = pageTitle;
    const meta = (key, value, attribute = 'name') => {
      let node = document.head.querySelector(`meta[${attribute}="${key}"]`);
      if (!node) { node = document.createElement('meta'); node.setAttribute(attribute, key); document.head.append(node); }
      node.content = value;
    };
    meta('description', description);
    meta('og:title', document.title, 'property');
    meta('og:description', description, 'property');
    // FEAT-007 AC-20: keep the Twitter card in step with the built head after client-side navigation.
    meta('twitter:title', document.title);
    meta('twitter:description', description);
    meta('og:type', 'website', 'property');
    meta('robots', PAGE_METADATA[pathname] ? 'index,follow' : 'noindex,follow');

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.append(canonical);
    }
    // Trailing slash consistency: /track/ and /arthos/ have trailing slashes; other pages don't
    const cleanPath = (pathname === '/track' || pathname === '/track/') ? '/track/' : (pathname === '/arthos' || pathname === '/arthos/') ? '/arthos/' : pathname;
    canonical.href = `https://www.saurikit.in${cleanPath}`;
    meta('og:url', canonical.href, 'property');
    meta('og:locale', 'en_IN', 'property');
    meta('twitter:url', canonical.href);
  }, [pathname]);
  return null;
}
