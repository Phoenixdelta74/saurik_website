import { CCTV_SCENE_REGISTER } from '../data/cctvSceneRegister.js';

// FEAT-008 (ADR-011, technical-design HW-7): where the CCTV scene stills live and the one predicate that decides
// whether they ship. Pure module (no DOM, fs or process) so the client, the SSR prerender and the tests share it.
// Files are tracked in media/cctv-scenes/ (outside public/) and copied to dist/media/cctv-scenes/ only when ready.
export const CCTV_MEDIA = {
  sourceDirectory: 'media/cctv-scenes',
  urlBase: '/media/cctv-scenes',
};

export const CCTV_SCENE_SLOTS = ['shop-with', 'shop-without', 'home-with', 'home-without'];

const PROVENANCE_TEXT_FIELDS = ['generator', 'author', 'date', 'processing', 'watermarkDecision'];
const filled = (value) => typeof value === 'string' && value.trim().length > 0;
const positive = (value) => Number.isInteger(value) && value > 0;

// Lists every missing or invalid field. An empty list means the register is complete. With reviewOverride, a slot whose
// status is 'concept' skips only the provenance and status checks (HW-7 override rule); everything else still applies.
export function cctvSceneProblems(register = CCTV_SCENE_REGISTER) {
  const problems = [];
  const slots = (register && register.slots) || {};
  for (const id of CCTV_SCENE_SLOTS) {
    const slot = slots[id];
    if (!slot) { problems.push(`${id}: slot is empty`); continue; }
    if (!positive(slot.width) || !positive(slot.height)) problems.push(`${id}: width and height are required`);
    if (!filled(slot.alt)) problems.push(`${id}: alt is required`);
    else if (!slot.alt.trim().endsWith('(illustration)')) problems.push(`${id}: alt must end with "(illustration)"`);
    const files = Array.isArray(slot.files) ? slot.files : [];
    if (files.length === 0) problems.push(`${id}: at least one file is required`);
    files.forEach((file, index) => {
      if (!file || !filled(file.name) || /[\\/]/.test(file.name)) problems.push(`${id}: file ${index + 1} needs a plain name`);
      if (!file || !positive(file.width)) problems.push(`${id}: file ${index + 1} needs a width`);
      if (!file || !/^[0-9a-f]{64}$/.test(String(file.sha256))) problems.push(`${id}: file ${index + 1} needs a 64-hex sha256`);
    });
    if (slot.type !== 'B') problems.push(`${id}: type must be 'B'`);
    const conceptReview = register.reviewOverride === true && slot.status === 'concept';
    if (conceptReview) continue;
    const provenance = slot.provenance || {};
    for (const field of PROVENANCE_TEXT_FIELDS) {
      if (!filled(provenance[field])) problems.push(`${id}: provenance.${field} is required`);
    }
    if (provenance.termsConfirmed !== true) problems.push(`${id}: provenance.termsConfirmed must be true`);
    if (slot.status !== 'approved') problems.push(`${id}: status must be 'approved'`);
  }
  return problems;
}

export function cctvScenesReady(register = CCTV_SCENE_REGISTER) {
  return Boolean(register && register.enabled === true) && cctvSceneProblems(register).length === 0;
}
