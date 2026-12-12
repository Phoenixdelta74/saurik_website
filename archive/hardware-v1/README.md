# Retired hardware page (v1)

- **Origin:** `src/pages/Hardware.jsx`, the `/hardware` page before FEAT-008, and `src/components/CCTVSelector.jsx`,
  the home/business CCTV selector it imported (nothing else imported it).
- **Retired:** 2026-12-11, by FEAT-008 (hardware page uplift with the CCTV deterrence story; Gate B answer G-10 =
  archive). See `docs/cctv-deterrence/spec.md`, `docs/cctv-deterrence/technical-design.md`, and ADR-010 and ADR-011 in
  `docs/decisions.md`.
- **Replaced by:** the new `src/pages/Hardware.jsx`, `src/pages/Hardware.css` and `src/components/hardware/`. The page
  copy moved to `HARDWARE_PAGE` in `src/data/hardwareData.js`; the selector's planning text was folded into the new CCTV
  section with its meaning kept (G-6).
- **Status:** Not built and not routed. Nothing under `src/` imports it, and `archive/` is outside Tailwind's content
  globs. Its relative imports (`../components/...`, `../data/...`) are intentionally broken here.
- **Restore:** do not hand-restore these files. Revert the FEAT-008 commit instead, because the new data, stylesheet and
  tests would also need reverting.
