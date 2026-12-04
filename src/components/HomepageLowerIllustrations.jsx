// FEAT-006 type B illustrations (designer-drawn drafts, design.md section 8; Gate B Q-8). Inline SVG only:
// no text, ids, defs, hrefs or images, so wording stays in src/data and nothing is fetched (technical-design LH-8).
// Accessible names come from HOMEPAGE_LOWER_IMAGE_REGISTER; an empty alt makes the artwork decorative.

const INK = '#12283e';
const BLUE = '#2456a6';
const TEAL = '#087f72';
const HW_TINT = '#dbe6f7';
const SW_TINT = '#ecf6f3';
const CANVAS = '#f7f9f8';
const GROUND = '#9fb2c2';

function Artwork({ entry, part, children }) {
  const naming = entry.alt ? { role: 'img', 'aria-label': entry.alt } : { 'aria-hidden': 'true', focusable: 'false' };
  return (
    <svg
      className="lower-illustration"
      data-illustration={entry.id}
      data-part={part}
      viewBox={`0 0 ${entry.width} ${entry.height}`}
      width={entry.width}
      height={entry.height}
      fill="none"
      stroke={INK}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...naming}
    >
      {children}
    </svg>
  );
}

// IL-01: home entrance with a wall camera and an intercom panel.
function HomeEntrance({ entry }) {
  return (
    <Artwork entry={entry}>
      <path d="M24 176h272" stroke={GROUND} />
      <path d="M78 176V70h164v106" fill="#fff" />
      <path d="M64 74 160 22l96 52Z" fill={HW_TINT} />
      <rect x="142" y="104" width="40" height="72" rx="3" fill={HW_TINT} />
      <circle cx="173" cy="142" r="2" fill={INK} />
      <rect x="94" y="108" width="34" height="30" rx="2" fill={CANVAS} />
      <path d="M111 108v30M94 123h34" strokeWidth="1.5" />
      <rect x="194" y="122" width="16" height="26" rx="3" fill="#fff" />
      <circle cx="202" cy="130" r="2.5" fill={BLUE} stroke="none" />
      <path d="M198 138h8M198 142h8" strokeWidth="1.5" />
      <path d="M216 80h16" />
      <rect x="190" y="74" width="28" height="13" rx="4" fill="#fff" transform="rotate(14 204 80)" />
      <circle cx="191" cy="77" r="3" fill={BLUE} stroke="none" />
      <path d="M188 82 150 132 128 104Z" fill={BLUE} fillOpacity=".10" stroke="none" />
      <path d="M262 176v-22m0 0c-10-2-12-14-6-20 6 4 8 12 6 20Zm0 0c10-4 12-14 6-20-6 4-8 12-6 20Z" stroke={TEAL} strokeWidth="1.6" />
    </Artwork>
  );
}

// IL-02: office desk with a desktop computer and a ceiling dome camera.
function OfficeDesk({ entry }) {
  return (
    <Artwork entry={entry}>
      <path d="M24 176h272" stroke={GROUND} />
      <path d="M24 18h272" stroke={GROUND} />
      <path d="M250 18v6" />
      <path d="M236 24h28a14 14 0 0 1-28 0Z" fill="#fff" />
      <circle cx="250" cy="30" r="3" fill={BLUE} stroke="none" />
      <path d="M244 36 196 120h100Z" fill={BLUE} fillOpacity=".08" stroke="none" />
      <rect x="104" y="58" width="104" height="64" rx="5" fill="#fff" />
      <rect x="112" y="66" width="88" height="46" rx="2" fill={HW_TINT} stroke="none" />
      <path d="M120 78h40M120 88h56M120 98h30" stroke={BLUE} strokeWidth="3" strokeOpacity=".55" />
      <path d="M156 122v10M140 132h32" />
      <path d="M40 136h236" strokeWidth="2.5" />
      <path d="M52 136v40M264 136v40" />
      <rect x="118" y="126" width="52" height="6" rx="2" fill="#fff" strokeWidth="1.5" />
      <rect x="222" y="142" width="28" height="34" rx="3" fill="#fff" />
      <path d="M228 150h16M228 156h16" strokeWidth="1.5" />
      <circle cx="236" cy="168" r="2" fill={BLUE} stroke="none" />
      <path d="M66 136v-16h22v16" fill="#fff" />
      <path d="M77 120v-12m0 0c-8-2-9-11-4-16 5 3 6 10 4 16Zm0 0c8-3 9-11 4-16-5 3-6 10-4 16Z" stroke={TEAL} strokeWidth="1.6" />
    </Artwork>
  );
}

// IL-03: browser window and phone with a generic app layout (placeholder bars only).
function SoftwareWindow({ entry }) {
  return (
    <Artwork entry={entry}>
      <rect x="38" y="26" width="206" height="142" rx="9" fill="#fff" />
      <path d="M38 46h206" />
      <circle cx="52" cy="36" r="2.5" fill={GROUND} stroke="none" />
      <circle cx="61" cy="36" r="2.5" fill={GROUND} stroke="none" />
      <circle cx="70" cy="36" r="2.5" fill={GROUND} stroke="none" />
      <rect x="48" y="56" width="42" height="102" rx="4" fill={SW_TINT} stroke="none" />
      <path d="M56 68h26M56 80h20M56 92h24M56 104h18" stroke={TEAL} strokeWidth="3" strokeOpacity=".5" />
      <rect x="100" y="56" width="134" height="58" rx="4" fill={CANVAS} strokeWidth="1.5" />
      <path d="m110 102 22-14 18 8 24-22 22 10 24-16" stroke={TEAL} strokeWidth="2.5" />
      <rect x="100" y="122" width="62" height="36" rx="4" fill={CANVAS} strokeWidth="1.5" />
      <rect x="172" y="122" width="62" height="36" rx="4" fill={CANVAS} strokeWidth="1.5" />
      <path d="M110 134h34M110 144h22M182 134h34M182 144h22" stroke={GROUND} strokeWidth="3" />
      <rect x="222" y="74" width="62" height="108" rx="11" fill="#fff" />
      <path d="M246 82h14" />
      <rect x="230" y="92" width="46" height="24" rx="4" fill={SW_TINT} stroke="none" />
      <path d="M236 128h34M236 138h26M236 148h30" stroke={GROUND} strokeWidth="3" />
      <rect x="232" y="158" width="42" height="12" rx="6" fill={TEAL} stroke="none" />
    </Artwork>
  );
}

// IL-04: camera, intercom unit and tower server, each on its own disc, with no lines between them.
function InfrastructureLineup({ entry }) {
  return (
    <Artwork entry={entry}>
      <path d="M40 190h480" stroke={GROUND} />
      <circle cx="120" cy="112" r="62" fill={HW_TINT} stroke="none" />
      <circle cx="280" cy="112" r="62" fill={HW_TINT} stroke="none" />
      <circle cx="440" cy="112" r="62" fill={HW_TINT} stroke="none" />
      <path d="M76 70v52M76 96h22" strokeWidth="2.5" />
      <rect x="94" y="82" width="74" height="30" rx="8" fill="#fff" transform="rotate(12 131 97)" />
      <rect x="158" y="92" width="12" height="22" rx="3" fill="#fff" transform="rotate(12 164 103)" />
      <circle cx="171" cy="108" r="5" fill={BLUE} stroke="none" />
      <path d="M104 84h44" transform="rotate(12 126 84)" strokeWidth="1.5" />
      <rect x="252" y="58" width="56" height="104" rx="8" fill="#fff" />
      <circle cx="280" cy="78" r="7" fill={HW_TINT} />
      <circle cx="280" cy="78" r="2.5" fill={INK} stroke="none" />
      <path d="M266 100h28M266 108h28M266 116h28" strokeWidth="1.5" />
      <circle cx="280" cy="140" r="8" fill={BLUE} stroke="none" />
      <rect x="412" y="50" width="56" height="128" rx="6" fill="#fff" />
      <path d="M422 66h36M422 78h36M422 90h36" strokeWidth="1.5" />
      <circle cx="426" cy="160" r="3" fill={BLUE} stroke="none" />
      <circle cx="438" cy="160" r="3" fill={TEAL} stroke="none" />
      <path d="M420 178v8M460 178v8" />
    </Artwork>
  );
}

// IL-05: example interface with an unlabelled trend and a workflow paused at a human review step.
function ExampleInterface({ entry }) {
  return (
    <Artwork entry={entry}>
      <rect x="28" y="18" width="504" height="186" rx="10" fill="#fff" />
      <path d="M28 40h504" />
      <circle cx="44" cy="29" r="3" fill={GROUND} stroke="none" />
      <circle cx="55" cy="29" r="3" fill={GROUND} stroke="none" />
      <circle cx="66" cy="29" r="3" fill={GROUND} stroke="none" />
      <rect x="40" y="52" width="84" height="140" rx="6" fill={SW_TINT} stroke="none" />
      <path d="M52 68h52M52 84h40M52 100h48M52 116h36" stroke={TEAL} strokeWidth="4" strokeOpacity=".45" />
      <rect x="138" y="52" width="230" height="140" rx="6" fill={CANVAS} strokeWidth="1.5" />
      <path d="M152 70h70" stroke={GROUND} strokeWidth="4" />
      <path d="M152 176h200" stroke="#c9d5dc" strokeWidth="1.5" />
      <path d="m156 160 34-22 30 10 36-34 34 14 44-34" stroke={TEAL} strokeWidth="3" />
      <path d="m156 160 34-22 30 10 36-34 34 14 44-34V176H156Z" fill={TEAL} fillOpacity=".08" stroke="none" />
      <rect x="382" y="52" width="138" height="140" rx="6" fill={CANVAS} strokeWidth="1.5" />
      <rect x="398" y="64" width="106" height="28" rx="6" fill="#fff" strokeWidth="1.5" />
      <path d="M410 78h50" stroke={GROUND} strokeWidth="4" />
      <path d="M451 92v12" />
      <rect x="398" y="104" width="106" height="32" rx="6" fill={SW_TINT} stroke={TEAL} strokeWidth="1.8" />
      <circle cx="416" cy="116" r="4" stroke={TEAL} strokeWidth="1.8" />
      <path d="M409 128c1.5-4 12.5-4 14 0" stroke={TEAL} strokeWidth="1.8" />
      <path d="M432 120h40" stroke={TEAL} strokeWidth="4" strokeOpacity=".6" />
      <path d="m484 116 4 4 8-8" stroke={TEAL} strokeWidth="2.2" />
      <path d="M451 136v12" />
      <rect x="398" y="148" width="106" height="28" rx="6" fill="#fff" strokeWidth="1.5" />
      <path d="M410 162h60" stroke={GROUND} strokeWidth="4" />
    </Artwork>
  );
}

// IL-06: three S-4 node glyphs, one register entry (Gate B Q-3). The node labels are HTML from src/data.
const DIAGRAM_GLYPHS = {
  cameras: (
    <>
      <path d="M18 22v20M18 32h10" />
      <rect x="26" y="24" width="34" height="14" rx="4" fill="#fff" transform="rotate(12 43 31)" />
      <circle cx="60" cy="36" r="3" fill={BLUE} stroke="none" />
      <path d="M62 50v20M62 60h10" />
      <rect x="70" y="52" width="34" height="14" rx="4" fill="#fff" transform="rotate(12 87 59)" />
      <circle cx="104" cy="64" r="3" fill={BLUE} stroke="none" />
    </>
  ),
  recorder: (
    <>
      <rect x="22" y="22" width="76" height="22" rx="4" fill="#fff" />
      <path d="M32 33h28" strokeWidth="1.5" />
      <circle cx="86" cy="33" r="3" fill={BLUE} stroke="none" />
      <rect x="22" y="48" width="76" height="22" rx="4" fill="#fff" />
      <path d="M32 59h28" strokeWidth="1.5" />
      <circle cx="86" cy="59" r="3" fill={TEAL} stroke="none" />
    </>
  ),
  dashboard: (
    <>
      <rect x="14" y="12" width="84" height="56" rx="5" fill="#fff" />
      <path d="M14 24h84" />
      <path d="m24 56 14-10 12 5 14-14 12 6" stroke={TEAL} strokeWidth="2.2" />
      <rect x="84" y="44" width="24" height="20" rx="4" fill={SW_TINT} stroke={TEAL} />
      <path d="M90 44v-4a6 6 0 0 1 12 0v4" stroke={TEAL} />
    </>
  ),
};

function DiagramGlyph({ entry, part }) {
  const glyph = DIAGRAM_GLYPHS[part];
  return glyph ? <Artwork entry={entry} part={part}>{glyph}</Artwork> : null;
}

export const ILLUSTRATIONS = {
  'IL-01': HomeEntrance,
  'IL-02': OfficeDesk,
  'IL-03': SoftwareWindow,
  'IL-04': InfrastructureLineup,
  'IL-05': ExampleInterface,
  'IL-06': DiagramGlyph,
};
