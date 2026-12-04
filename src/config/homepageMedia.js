// FEAT-007 (ADR-008): stable, unhashed public URLs for homepage assets. The prerender script uses the Vite dev SSR
// loader, so any URL rendered into SSR markup must be identical on server and client (technical-design PR-1).

// Latin subset of Inter Variable (opsz + wght axes), served from public/fonts/. The full master stays in
// docs/homepage-redesign and never ships. Rename the file if it ever changes (unhashed, ETag revalidation).
export const HOMEPAGE_FONT_URL = '/fonts/InterVariable-latin.woff2';

// FEAT-006 Amendment V1: the S-6 background video and poster. Tracked at media/closing-band/ (outside public/);
// scripts/prerender.js copies them to dist/media/closing-band/ only when hasClosingVideo() is true.
export const CLOSING_MEDIA = {
  sourceDirectory: 'media/closing-band',
  urlBase: '/media/closing-band',
  webm: 'closing-band-1280x400.webm',
  mp4: 'closing-band-1280x400.mp4',
  posterWebp: 'closing-band-poster-1280x400.webp',
  posterJpg: 'closing-band-poster-1280x400.jpg',
  width: 1280,
  height: 400,
};
