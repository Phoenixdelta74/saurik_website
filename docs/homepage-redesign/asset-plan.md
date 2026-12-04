# FEAT-003 — Homepage image and motion plan

**Recommendation** · Three visual placements for the full homepage, using one built-in animation and two still images. The opening preview needs only the built-in animation.  
**References** · [Refined mockup](refined.html) · [Product spec](spec.md) · [Technical design](technical-design.md) · [Developer handoff](asset-handoff.md)

## Asset inventory

| ID | Placement | What the visitor sees | Source and format |
| --- | --- | --- | --- |
| HA-01 | Hero, next to the copy on desktop and after both buttons on mobile | A Saurik Track scene that connects an office and customer site, highlights a check-in, then settles on the recorded visit | Build from the approved 2D mockup in React and CSS. Keep the resting frame in HTML. Zero image or GIF uploads. |
| HA-02 | IT Infrastructure card farther down the homepage | An illustrative network rack and structured cabling | Use the generated WebP set below for preview. A future representative installation photo can replace it when available and approved. |
| HA-03 | Software & AI card alongside the infrastructure card | An illustrative invoicing workflow on a workstation | Use the generated WebP set below for preview. A future capture from an approved company-owned product can replace it. |

Reuse the hero’s visual language in the short Saurik Track story directly below it. The text and three steps carry the story, with an optional crop from HA-01 in review materials. Keep the service proof pair below that story. Reuse the existing brand mark and page icons.

## Sourcing criteria for future replacements

1. **One infrastructure photo.** Choose an uncluttered subject with good daylight or neutral lighting. Leave room around the subject for mobile cropping. Obtain permission where needed and check the image for visible faces, customer identifiers, or equipment credentials.
2. **One software screenshot.** Capture a real, specific workflow with dummy data. Crop around the part that explains the workflow. Use clean framing and similar visual weight to the infrastructure photo. Keep the action label and description in HTML.

If only one suitable image is available, keep the service pair text-led until both images are ready. This preserves the balance between the two paths.

## Delivery and checks

- **Still-image exports** · Two source masters. Start with responsive widths of 480, 800, and 1200 px for each approved image. Target up to 90 KB for the small export and 160 KB for the largest export, subject to visual quality. The browser should request one appropriate size per image. Reserve the dimensions and lazy-load both below the fold. Check the screenshot export for text clarity. [MDN image format guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types)
- **Motion** · One deliberate sequence that plays once and rests on the finished state. Keep the static scene available with reduced motion and JavaScript disabled. The hero headline and both buttons remain visible from the initial render. [MDN reduced motion](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@media/prefers-reduced-motion)
- **Review** · Check the image pair at desktop and 360–390 px mobile widths, confirm that key details survive the crop, and add alt text when the image conveys information the adjacent copy does not. Test the built page on a slow mobile connection.

## Sequence

1. Use HA-01 in the opt-in homepage preview. Review the opening on desktop and mobile.
2. Prepare the generated HA-02 and HA-03 WebP files for the lower service section as a follow-up to the current opening and Saurik Track scope. Label both illustrations visibly.
3. Place the pair together, then compare the final layout and loading against the text-led version.

## HA-02 generated illustration

The built-in ImageGen tool produced a photorealistic network-rack illustration for review. Use it as illustrative imagery if approved for the card. The [1586 × 992 PNG master](assets/ha-02-network-rack-master.png) has WebP exports at [480 px](assets/ha-02-network-rack-480.webp), [800 px](assets/ha-02-network-rack-800.webp), and [1200 px](assets/ha-02-network-rack-1200.webp).

**ImageGen prompt**

> Generate one photorealistic horizontal documentary photograph for an IT infrastructure service card on a premium, light corporate website. Landscape 8:5 composition around 1600×1000 or larger, center-crop safe. An eye-level slightly angled close-up of a technician-installed mid-size black network rack in a modest contemporary Indian office equipment room. Frame the rack's upper and middle sections, with a real-looking row of 24-port patch panels and Ethernet switches, blue and charcoal patch leads visibly seated in ports and routed neatly through a cable management bar with natural gravity and subtle irregularity. Small restrained green indicator LEDs. The subject is centered slightly right, with breathing room on the left from a matte warm-gray wall. Neutral practical overhead light with a touch of window bounce. Authentic handheld editorial photography, believable microtexture on painted metal and rubber cable jackets, subtle sensor grain, natural shadows, gentle depth of field with the patching sharp and legible as objects. Preserve the small imperfections of a real working installation. No plastic smoothing, airbrushing, exaggerated bokeh, neon illumination, heavy grading, futuristic graphics, added typography, visible logos, client stickers, watermark, people, or claims. Keep it understated and credible.

## HA-03 generated illustration

The built-in ImageGen tool produced a companion workstation image showing an illustrative invoicing workflow. The [1586 × 992 PNG master](assets/ha-03-software-workflow-master.png) has WebP exports at [480 px](assets/ha-03-software-workflow-480.webp), [800 px](assets/ha-03-software-workflow-800.webp), and [1200 px](assets/ha-03-software-workflow-1200.webp).

**ImageGen prompt**

> Create one photorealistic horizontal documentary photograph for HA-03, the Software & AI card on a premium Indian IT company homepage. Landscape 8:5, about 1600×1000 pixels or larger, crop-safe. Match a companion photograph of a black network rack with blue cables, warm gray wall, and soft window daylight: restrained documentary look, believable material texture, and neutral grading. Show a contemporary matte charcoal desktop monitor on a modest office desk, photographed fairly close from a subtle three-quarter angle, mostly straight enough that the software screen remains legible. Position the monitor face in the central-right part of frame, leave breathing room from a warm gray wall on the left. The monitor fills a large share of frame. On screen show an original, understated invoice workflow concept with a warm white app background, navy typography, fine gray lines and muted teal accents. One clear heading exactly 'New invoice', a few visually simple form lines, a compact line-item grid and a realistic small teal action exactly 'Save draft'. Use empty lines and simple placeholder numerals where useful. This is a generic illustrative demo, so no product name, brand logo, real names, or personal data. Outside the screen use only subtle desk details like the edge of a keyboard and one visible cord; no human subject. Authentic window bounce, slight screen reflection at a corner, nuanced shadows, genuine matte surfaces and subtle sensor grain. Keep the important part of the screen crisply focused. No airbrushing, waxy smoothing, dramatic bokeh, neon graphics, glowing AI symbols, floating UI panels, glossy CGI, added poster text, or watermark.
