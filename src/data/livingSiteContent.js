import { hasClosingVideo } from './homepageLowerContent.js';

export const ASSISTANT_NUDGE_COPY = {
  message: 'Hi! Ask me about CCTV, computers, servers or software.',
  suggestions: ['Do you install CCTV at home?', 'Do you build custom software?', 'Can you service my server?'],
  suggestionsLabel: 'Suggested questions',
  dismissLabel: 'Dismiss assistant suggestion',
};
export const LIVING_BACKGROUND_COPY = { pauseLabel: 'Pause background animation' };

// FEAT-007 FR-10: /privacy note on the homepage's functional browser storage (P-20, Gate A 2026-12-04).
// The video wording is the owner-pre-approved variant (OD-3, Gate B) and applies only when the closing video ships.

const STORAGE_NOTICE_WITHOUT_VIDEO = 'On our homepage, your browser may store small settings on your device: whether you paused the moving background and when the assistant invitation was last shown. They contain no personal data, are never sent to us, and you can clear them in your browser settings.';
const STORAGE_NOTICE_WITH_VIDEO = 'On our homepage, your browser may store small settings on your device: whether you paused the moving background or the background video, and when the assistant invitation was last shown. They contain no personal data, are never sent to us, and you can clear them in your browser settings.';

export const HOMEPAGE_STORAGE_NOTICE = hasClosingVideo() ? STORAGE_NOTICE_WITH_VIDEO : STORAGE_NOTICE_WITHOUT_VIDEO;
