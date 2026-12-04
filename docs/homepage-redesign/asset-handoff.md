# FEAT-003 — Homepage asset handoff

- **From** · Solution Architect
- **To** · Full Stack Developer and QA
- **Status** · Files verified and ready for preview integration. Follow the existing T-03 design gate.
- **References** · [Asset plan and provenance](asset-plan.md) · [Technical design](technical-design.md) · [Task checklist](task.md)

## Build inputs

Use the six verified WebP exports below. Both 1586 × 992 PNG masters stay in the design folder for future edits. The largest WebP pair totals 146,302 bytes and the smallest pair totals 33,564 bytes.

| Asset | Card and destination | 480w | 800w | 1200w | Alt text |
| --- | --- | --- | --- | --- | --- |
| HA-02 | IT Infrastructure, `/hardware` | [20,302 bytes](assets/ha-02-network-rack-480.webp) | [47,140 bytes](assets/ha-02-network-rack-800.webp) | [96,996 bytes](assets/ha-02-network-rack-1200.webp) | Network rack with neatly routed Ethernet cables. |
| HA-03 | Software & AI, `/software` | [13,262 bytes](assets/ha-03-software-workflow-480.webp) | [27,618 bytes](assets/ha-03-software-workflow-800.webp) | [49,306 bytes](assets/ha-03-software-workflow-1200.webp) | Desktop monitor showing an example invoice form. |

Give both images a visible **Illustrative image** caption. HA-02 is an example setup. HA-03 shows a generic invoicing concept. Keep the existing service copy as the source of claims and the existing CTA and enquiry links as the navigation.

## Integration contract

1. Extend the existing `#service-paths` section in `src/pages/Home.jsx`. Render HA-02 for `service.accent === 'hardware'` and HA-03 for `service.accent === 'software'`. Add them together, only when the explicit preview prop is active. Preserve existing service content, cards and contact topics. HA-01 continues to use the existing React/CSS hero design with a pre-rendered resting frame.
2. Add a small explicit list of the six WebP basenames in the preview build. When `HOMEPAGE_PREVIEW=true`, have `scripts/prerender.js` copy only those files from `docs/homepage-redesign/assets/` to `dist/homepage-preview-media/`. Use the resulting `/homepage-preview-media/<basename>` URLs in both React renders. Fail the enabled build if a listed source is missing. This gives the server-rendered and hydrated markup the same asset URLs and keeps the images out of a clean flag-off artifact. Review the images through the built preview served by `npm.cmd run preview`.
3. Use native `img` with the 800w file as `src`, all three width candidates in `srcSet`, and `sizes` matched to the padded cards. For the existing layout, start with `(min-width: 1280px) 530px, (min-width: 1024px) calc(50vw - 110px), (min-width: 640px) calc(100vw - 114px), calc(100vw - 82px)` and confirm against measured widths. Use `loading="lazy"` and `decoding="async"`. Reserve a shared 8:5 image area and check that the rack and invoice area stay in view. Keep an unobtrusive neutral surface and readable caption if a file fails to load.

## Developer and QA checks

- In the enabled build, verify that all six files are valid WebPs at the root-relative URLs and that the preview HTML contains both image mappings, width descriptors, reserved geometry, captions, and the existing service URLs and contact topics.
- In Chrome or Edge at 360, 390, 768, 1024, and 1440 px, check the two crops, right-size requests for the viewport and device density, layout stability and keyboard order. Scroll under mobile throttling, block the selected image URLs, and confirm the card copy and links stay usable.
- In the same enabled build, verify `/` has no card-image markup or requests for the six files. After a clean flag-off rebuild, check that the preview HTML and `dist/homepage-preview-media/` are absent. Record evidence in T-10 and TC-09.
