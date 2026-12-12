// FEAT-008 (ADR-011): CCTV scene stills. Editing this file and media/cctv-scenes/ is the only change needed to
// add, swap or withdraw a still. An entry ships only when every field is complete and `enabled` is true.
// D-17 closed by the owner on 2026-12-12 (Gate C): source is Saurik, no watermark.
const PROVENANCE = {
  generator: 'Saurik (owner-supplied source, confirmed by the owner on 2026-12-12)',
  author: 'SAURIK IT Private Limited',
  date: '2026-12-12',
  processing: 'Encoded to WebP at 960 w and 1600 w (1600 x 900 display ratio) with headless Edge canvas toBlob, from the owner-supplied PNG originals',
  watermarkDecision: 'No watermark (owner decision, 2026-12-12)',
  termsConfirmed: true,
};

const slot = (name, sha960, sha1600, alt) => ({
  files: [
    { name: `${name}-960.webp`, width: 960, sha256: sha960 },
    { name: `${name}-1600.webp`, width: 1600, sha256: sha1600 },
  ],
  width: 1600,
  height: 900,
  alt,
  type: 'B',
  status: 'approved',
  provenance: PROVENANCE,
});

export const CCTV_SCENE_REGISTER = {
  enabled: true,           // owner switch; false withdraws all stills without deleting provenance
  reviewOverride: false,   // local concept review only (G-4); npm test fails while true; refused on Vercel
  slots: {
    'shop-with': slot('cctv-shop-with',
      '5abe66f617767559ff9cce5bed14dd0c82141bea931258e03759e66221bd45d7',
      'ca29d5c9d6fc830889c8bb936d0f047276c4fe2e358930cf3fc119a1a28184f1',
      'Shop entrance with a visible CCTV camera above the door (illustration)'),
    'shop-without': slot('cctv-shop-without',
      'ac58e48b8b25753cbcfabc2a0de25a0b1b69849102990d578122c8dae7878041',
      'b0703c3f93b7b37a836aec15ac68f36731239798bb011cff2b47f67f1787b594',
      'The same shop entrance without a visible CCTV camera (illustration)'),
    'home-with': slot('cctv-home-with',
      '0aca86024e5b51f610ce2e58ffc66b84b60b85ebcda262b985760d6d70eb1035',
      '0ab18d8a81a41e11f92feb20223b0ce7ebcf699eaca351bac92a32083638c18d',
      'Home gate with a visible CCTV camera on the house wall (illustration)'),
    'home-without': slot('cctv-home-without',
      '659488f78ba07f96c0f0208354d45c30c989a63d492c1e9893fbaa642462ffab',
      '7f2f077d81b7145fe097cba8df14ece3126ee422e475e916215f929b67cc4c6b',
      'The same home gate without a visible CCTV camera (illustration)'),
  },
};
