# Retired homepage (v1)

- **Origin:** `src/pages/Home.jsx`, the homepage served at `/` before FEAT-007. It also hosted the build-gated
  `/homepage-preview` switch (`<Home preview />`), which FEAT-007 retired.
- **Retired:** 2026-12-04, by FEAT-007 (homepage promotion, D-1 and owner answer Q5 = archive). See
  `docs/homepage-promotion/spec.md` and ADR-008 in `docs/decisions.md`.
- **Replaced by:** `src/components/Homepage.jsx` (the promoted FEAT-003 A1 / FEAT-005 / FEAT-006 homepage), rendered by
  the new thin `src/pages/Home.jsx`.
- **Status:** Not built and not routed. Nothing under `src/` imports it, and `archive/` is outside Tailwind's content
  globs. Its relative imports (`../components/...`, `../config/homepagePreview`) are intentionally broken here.
- **Restore:** do not hand-restore this file. Revert the FEAT-007 commit instead, because the old metadata, preview
  wiring and tests would also need restoring.
