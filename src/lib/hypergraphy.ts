// "Hypergraphy" article art: one motif chosen for the article's subject
// (its frontmatter `art` field), unique to that article, deterministically
// generated from the slug so the same article always renders the same art.
//
// It's drawn like a typographic portrait: the article's own text runs in
// rows across the whole grid, and each cell's darkness decides whether its
// letter shows. Dark areas read as solid words, mid-tones as short
// fragments, and highlights as empty space, with no outlines anywhere, so
// edges fade into the background instead of stair-stepping.
//
// To add a motif: author it in MOTIFS below in a 0-100 square, add its key
// to ART_MOTIFS, and preview it with
// `node --experimental-strip-types --no-warnings scripts/preview-art.mjs <key>`.

export const GRADIENT_VARIANTS = ['purple', 'rose', 'sage', 'blue', 'gold'] as const;
export type GradientVariant = (typeof GRADIENT_VARIANTS)[number];

// Pairs each variant with a second hue from the same decorative set used by
// page-hero gradients, so the wash always reads as "two hero hues", never a
// single flat color.
export const GRADIENT_PAIRS: Record<GradientVariant, [string, string]> = {
  purple: ['--hero-purple', '--hero-blue'],
  rose: ['--hero-rose', '--hero-gold'],
  sage: ['--hero-sage', '--hero-blue'],
  blue: ['--hero-blue', '--hero-purple'],
  gold: ['--hero-gold', '--hero-rose'],
};

export const ART_MOTIFS = [
  'agent',
  'alttext',
  'anchors',
  'animchart',
  'apptiles',
  'bag',
  'blend',
  'bolt',
  'branch',
  'bricks',
  'browser',
  'bubbles',
  'camera',
  'cards',
  'cleanplate',
  'chat',
  'clapper',
  'cloud',
  'cloudcube',
  'code',
  'coins',
  'cube',
  'cutout',
  'database',
  'denoise',
  'dialback',
  'document',
  'dropdown',
  'eraser',
  'eye',
  'face',
  'filmstrip',
  'flyer',
  'gauge',
  'glyph',
  'grid',
  'hierarchy',
  'halftone',
  'image',
  'keystone',
  'layout',
  'layers',
  'linechart',
  'markdown',
  'marquee',
  'megaphone',
  'metatag',
  'microphone',
  'nodes',
  'paintbrush',
  'pen',
  'phone',
  'pilcrow',
  'plan',
  'plug',
  'productbox',
  'ratios',
  'reel',
  'relight',
  'rerun',
  'ribbon',
  'seal',
  'sketchrender',
  'sliders',
  'sparkle',
  'sphere',
  'spotlight',
  'stamp',
  'stickies',
  'stopwatch',
  'storyboard',
  'swatches',
  'timeline',
  'tshirt',
  'turntable',
  'tokens',
  'trace',
  'wand',
  'waveform',
  'wheel',
  'gradepad',
  'transition',
  'matte',
  'headmesh',
  'compnode',
  'roomscan',
  'billboard',
  'folder',
  'lasso',
  'loupe',
  'moodboard',
  'splittest',
  'upscale',
  'tablet',
  'retopo',
  'cull',
  'iconset',
  'flipbook',
  'offswitch',
  'subtitles',
  'recast',
  'cliplength',
  'hairmask',
  'onecanvas',
  'stylerange',
  'maskfollow',
  'deskagent',
  'clickpick',
  'pipeline',
  'tilt3d',
  'blemishfix',
  'doccheck',
  'reframe',
  'sixup',
  'rowboards',
  'splats',
  'redline',
  'humanpick',
  'allowcube',
  'nametag',
  'boardtodeck',
  'promptmesh',
  'mangapage',
  'imagetomesh',
  'textgrow',
  'commentpin',
  'sharedcanvas',
  'aibadges',
  'videoref',
  'rowletter',
  'movebox',
  'resizeset',
  'soundbed',
  'sharedskill',
  'oneagent',
  'imagesplit',
  'protowire',
  'livepreview',
  'pathtrace',
  'ivyvine',
  'aperture',
  'atthread',
  'uncheckai',
  'chattocanvas',
  'shotsearch',
  'flask',
  'sitebackup',
  'mocapwalk',
  'outcometarget',
  'draftfinal',
  'printbed',
  'blocktosmooth',
  'inbetween',
  'clipdouble',
  'glasses',
  'audiosync',
  'rulesedit',
  'contextarea',
  'letterlift',
  'bleededge',
  'codecanvas',
  'treecard',
  'tornphoto',
  'waterdrop',
  'phoneportrait',
  'kneeloops',
  'filehop',
  'aiactor',
  'measuringcup',
  'unplugged',
  'usagebar',
] as const;
export type ArtMotif = (typeof ART_MOTIFS)[number];

interface Pt {
  x: number;
  y: number;
}

interface Box {
  x: number;
  y: number;
  size: number;
}

// How a fill is drawn: a soft round mark, a shaded area, or a shaded area
// with a darker edge line around it.
type FillKind = 'dot' | 'solid' | 'outline';

// Motifs are authored in a 0-100 unit square. `tone` (0-1) is how dark an
// area reads, which sets how densely the text shows inside it; overlapping
// tones add. Strokes are lines, darkest at their core.
interface Motif {
  fills: { points: Pt[]; kind: FillKind; tone: number }[];
  strokes: Pt[][];
  tones: { points: Pt[]; tone: number }[];
  strokeTone?: number;
}

function poly(flat: number[]): Pt[] {
  const points: Pt[] = [];
  for (let i = 0; i < flat.length; i += 2) points.push({ x: flat[i], y: flat[i + 1] });
  return points;
}

function box(x1: number, y1: number, x2: number, y2: number): Pt[] {
  return poly([x1, y1, x2, y1, x2, y2, x1, y2]);
}

// Closed back to its start point, so it draws as four edges rather than three.
function frame(x1: number, y1: number, x2: number, y2: number): Pt[] {
  return poly([x1, y1, x2, y1, x2, y2, x1, y2, x1, y1]);
}

function circle(cx: number, cy: number, r: number, segments = 36): Pt[] {
  return Array.from({ length: segments }, (_, i) => {
    const angle = (i / segments) * Math.PI * 2;
    return { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r };
  });
}

function ring(cx: number, cy: number, r: number): Pt[] {
  return closeLoop(circle(cx, cy, r));
}

function ellipse(cx: number, cy: number, rx: number, ry: number, segments = 36): Pt[] {
  return Array.from({ length: segments }, (_, i) => {
    const angle = (i / segments) * Math.PI * 2;
    return { x: cx + Math.cos(angle) * rx, y: cy + Math.sin(angle) * ry };
  });
}

// A shape partway between a circle (t = 0) and a square (t = 1), for the
// blend motif. Each circle point is pushed out toward the square's edge
// along the same angle.
function circleToSquare(cx: number, cy: number, r: number, t: number, segments = 36): Pt[] {
  return Array.from({ length: segments }, (_, i) => {
    const angle = (i / segments) * Math.PI * 2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const scale = 1 + t * (1 / Math.max(Math.abs(cos), Math.abs(sin)) - 1);
    return { x: cx + cos * r * scale, y: cy + sin * r * scale };
  });
}

// A four-pointed sparkle: long points at the compass directions, pinched in
// between.
function star4(cx: number, cy: number, outer: number, inner: number): Pt[] {
  return poly([
    cx, cy - outer, cx + inner, cy - inner, cx + outer, cy, cx + inner, cy + inner,
    cx, cy + outer, cx - inner, cy + inner, cx - outer, cy, cx - inner, cy - inner,
  ]);
}

function cubic(p0: Pt, p1: Pt, p2: Pt, p3: Pt, samples = 28): Pt[] {
  return Array.from({ length: samples + 1 }, (_, i) => {
    const t = i / samples;
    const mt = 1 - t;
    return {
      x: mt ** 3 * p0.x + 3 * mt ** 2 * t * p1.x + 3 * mt * t ** 2 * p2.x + t ** 3 * p3.x,
      y: mt ** 3 * p0.y + 3 * mt ** 2 * t * p1.y + 3 * mt * t ** 2 * p2.y + t ** 3 * p3.y,
    };
  });
}

// A ring segment between two radii, for the color wheel.
function wedge(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number, steps = 6): Pt[] {
  const arc = (r: number) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const a = a0 + ((a1 - a0) * i) / steps;
      return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
    });
  return [...arc(r1), ...arc(r0).reverse()];
}

function closeLoop(points: Pt[]): Pt[] {
  const first = points[0];
  const last = points[points.length - 1];
  return first.x === last.x && first.y === last.y ? points : [...points, first];
}

const outline = (points: Pt[], tone: number) => ({ points, kind: 'outline' as const, tone });
const dot = (cx: number, cy: number, r = 2.2) => ({ points: circle(cx, cy, r, 12), kind: 'dot' as const, tone: 1 });
const region = (points: Pt[], tone: number) => ({ points, tone });

// A three-lobed ivy leaf centered on (cx, cy), `s` units from the center to
// each lobe tip, pointing up.
function ivyLeaf(cx: number, cy: number, s: number): Pt[] {
  return poly([
    cx, cy - s, cx + s * 0.35, cy - s * 0.4, cx + s, cy - s * 0.45, cx + s * 0.6, cy + s * 0.15,
    cx + s * 0.7, cy + s * 0.8, cx, cy + s * 0.5, cx - s * 0.7, cy + s * 0.8, cx - s * 0.6, cy + s * 0.15,
    cx - s, cy - s * 0.45, cx - s * 0.35, cy - s * 0.4,
  ]);
}

// A front-facing adult head: longer than it is wide, with a defined jaw and
// chin rather than a round, childlike oval.
const FACE_HEAD = poly([
  50, 10, 62, 12, 71, 21, 75, 35, 75, 50, 72, 62, 66, 72, 58, 80, 50, 83, 42, 80, 34, 72, 28, 62, 25, 50, 25, 35, 29, 21,
  38, 12, 50, 10,
]);
// Hair swept back from a high hairline (no fringe, which reads young),
// coming down to the temples on each side.
const FACE_HAIR = poly([
  23, 40, 22, 24, 29, 12, 40, 5, 54, 4, 66, 8, 75, 17, 78, 28, 77, 40, 73, 28, 66, 20, 56, 17, 44, 17, 34, 20, 27, 28,
  23, 40,
]);
const CAMERA_BODY = poly([8, 30, 30, 30, 36, 20, 58, 20, 64, 30, 92, 30, 92, 82, 8, 82, 8, 30]);
const PAGE = poly([18, 6, 66, 6, 84, 24, 84, 94, 18, 94]);
const CLOUD = poly([
  14, 72, 8, 62, 10, 52, 20, 46, 26, 46, 28, 36, 36, 28, 48, 24, 60, 28, 68, 36, 72, 42, 80, 40, 88, 44, 94, 54, 92, 64,
  84, 72,
]);
// Nine bars, ten units apart: closer than that and the soft edges of
// neighboring bars merge into one blob at secondary-motif size.
const WAVE_HEIGHTS = [14, 30, 20, 42, 26, 38, 18, 32, 12];
const WHEEL_TONES = [0.12, 0.24, 0.36, 0.48, 0.6, 0.72, 0.84, 0.96];

// The lower half of a cylinder band, for the database motif.
const dbArc = (cy: number) =>
  Array.from({ length: 19 }, (_, i) => {
    const a = (i / 18) * Math.PI;
    return { x: 50 + Math.cos(a) * 34, y: cy + Math.sin(a) * 9 };
  });
// A microphone capsule: rounded at both ends.
const MIC_CAPSULE = [
  ...Array.from({ length: 13 }, (_, i) => {
    const a = Math.PI + (i / 12) * Math.PI;
    return { x: 50 + Math.cos(a) * 10, y: 20 + Math.sin(a) * 10 };
  }),
  ...Array.from({ length: 13 }, (_, i) => {
    const a = (i / 12) * Math.PI;
    return { x: 50 + Math.cos(a) * 10, y: 44 + Math.sin(a) * 10 };
  }),
];

function card(x: number): Motif {
  return {
    fills: [outline(box(x + 4, 72, x + 20, 80), 0.7)],
    strokes: [frame(x, 18, x + 24, 84), poly([x, 44, x + 24, 44])],
    tones: [region(box(x, 18, x + 24, 44), 0.4), region(box(x, 44, x + 24, 84), 0.12)],
  };
}

function merge(...motifs: Motif[]): Motif {
  return {
    fills: motifs.flatMap((m) => m.fills),
    strokes: motifs.flatMap((m) => m.strokes),
    tones: motifs.flatMap((m) => m.tones),
  };
}

// A five-point star's ten corners, outer and inner points alternating.
const STAR5 = Array.from({ length: 10 }, (_, i) => {
  const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
  const r = i % 2 === 0 ? 44 : 20;
  return { x: 50 + Math.cos(a) * r, y: 54 + Math.sin(a) * r };
});

const MOTIFS: Record<ArtMotif, Motif> = {
  // A typed prompt bar with a blinking cursor, an arrow pointing down, and
  // a faceted low-poly gem below it: generating an editable 3D model from a
  // text prompt.
  promptmesh: {
    fills: [outline(box(10, 6, 90, 22), 0.25)],
    strokes: [
      poly([20, 10, 20, 18]),
      poly([50, 28, 50, 40]),
      poly([44, 35, 50, 41, 56, 35]),
      closeLoop(poly([32, 50, 68, 50, 84, 62, 50, 94, 16, 62])),
      poly([16, 62, 84, 62]),
      poly([32, 50, 40, 62, 50, 50, 60, 62, 68, 50]),
      poly([40, 62, 50, 94, 60, 62]),
    ],
    tones: [
      region(poly([32, 50, 68, 50, 84, 62, 16, 62]), 0.2),
      region(poly([40, 62, 60, 62, 50, 94]), 0.45),
      region(poly([16, 62, 40, 62, 50, 94]), 0.25),
    ],
    strokeTone: 0.8,
  },

  // A robot head: antenna, square eyes, mouth, and ears.
  agent: {
    fills: [
      outline(box(22, 30, 78, 82), 0.15),
      outline(box(34, 44, 44, 56), 1),
      outline(box(56, 44, 66, 56), 1),
      outline(circle(50, 12, 4, 16), 0.9),
    ],
    strokes: [poly([50, 30, 50, 16]), poly([38, 68, 62, 68]), frame(14, 46, 22, 66), frame(78, 46, 86, 66)],
    tones: [],
  },
  // A shopping bag: a tapered body, a looped handle, and two rivets where
  // the handle meets the bag. Online stores and commerce.
  bag: {
    fills: [outline(poly([20, 38, 80, 38, 88, 92, 12, 92]), 0.35), dot(36, 50), dot(64, 50)],
    strokes: [cubic({ x: 36, y: 50 }, { x: 34, y: 8 }, { x: 66, y: 8 }, { x: 64, y: 50 })],
    tones: [],
  },
  // A blend between two shapes: a circle stepping into a square, a little
  // darker at each step, like Affinity's Blend Tool. The steps must not
  // touch, or they merge into one block.
  blend: {
    fills: [0, 1 / 3, 2 / 3, 1].map((t, i) => outline(circleToSquare(14 + i * 24, 50, 10, t), 0.25 + 0.2 * i)),
    strokes: [],
    tones: [],
  },
  // A lightning bolt with spark marks: speed.
  bolt: {
    fills: [outline(poly([60, 4, 22, 56, 46, 56, 36, 96, 80, 40, 56, 40, 68, 4]), 0.7)],
    strokes: [poly([82, 14, 90, 6]), poly([86, 26, 96, 24]), poly([16, 78, 8, 86])],
    tones: [],
  },
  // A brick wall: four courses of bricks in a running bond, each shaded a
  // little differently like a photographed surface.
  bricks: {
    fills: [
      outline(box(4, 6, 44, 22), 0.3),
      outline(box(52, 6, 96, 22), 0.5),
      outline(box(4, 30, 20, 46), 0.45),
      outline(box(28, 30, 68, 46), 0.2),
      outline(box(76, 30, 96, 46), 0.35),
      outline(box(4, 54, 44, 70), 0.55),
      outline(box(52, 54, 96, 70), 0.25),
      outline(box(4, 78, 20, 94), 0.2),
      outline(box(28, 78, 68, 94), 0.4),
      outline(box(76, 78, 96, 94), 0.5),
    ],
    strokes: [],
    tones: [],
  },
  // A browser window: traffic lights, address bar, hero block, three cards.
  browser: {
    fills: [dot(16, 19, 1.8), dot(22, 19, 1.8), dot(28, 19, 1.8)],
    strokes: [
      frame(8, 12, 92, 88),
      poly([8, 26, 92, 26]),
      frame(36, 16, 84, 22),
      frame(16, 32, 84, 54),
      frame(16, 60, 36, 82),
      frame(40, 60, 60, 82),
      frame(64, 60, 84, 82),
    ],
    tones: [
      region(box(8, 12, 92, 26), 0.42),
      region(box(16, 32, 84, 54), 0.35),
      region(box(16, 60, 36, 82), 0.2),
      region(box(40, 60, 60, 82), 0.2),
      region(box(64, 60, 84, 82), 0.2),
    ],
  },
  // Three speech bubbles: a community talking.
  bubbles: {
    fills: [
      outline(poly([6, 10, 54, 10, 54, 40, 22, 40, 14, 50, 16, 40, 6, 40]), 0.3),
      outline(poly([40, 46, 94, 46, 94, 74, 82, 74, 86, 84, 74, 74, 40, 74]), 0.5),
      outline(box(10, 80, 46, 96), 0.2),
    ],
    strokes: [],
    tones: [],
  },
  // A camera body with a viewfinder hump, flash window, shutter button, and
  // a two-ring lens whose words get denser toward the center.
  camera: {
    fills: [outline(circle(50, 56, 19), 0.35), outline(circle(50, 56, 10), 0.4), dot(80, 25, 2.4)],
    strokes: [closeLoop(CAMERA_BODY), frame(15, 37, 25, 43)],
    tones: [region(CAMERA_BODY, 0.12)],
  },
  // Three identical UI cards in a row.
  cards: merge(card(6), card(38), card(70)),
  // A speech bubble with a smaller reply.
  chat: {
    fills: [
      outline(poly([8, 12, 92, 12, 92, 64, 44, 64, 26, 84, 30, 64, 8, 64]), 0.22),
      outline(poly([56, 72, 92, 72, 92, 92, 66, 92, 58, 98, 60, 92, 56, 92]), 0.45),
    ],
    strokes: [],
    tones: [],
  },
  // A clapperboard: striped hinged stick over a slate.
  clapper: {
    fills: [outline(box(12, 42, 88, 90), 0.15)],
    strokes: [
      poly([12, 30, 86, 16, 88, 28, 12, 40, 12, 30]),
      poly([28, 27, 32, 37]),
      poly([46, 24, 50, 34]),
      poly([64, 20, 68, 30]),
      poly([12, 58, 88, 58]),
      poly([50, 58, 50, 90]),
      poly([22, 42, 30, 58]),
      poly([40, 42, 48, 58]),
      poly([58, 42, 66, 58]),
      poly([76, 42, 84, 58]),
    ],
    tones: [region(box(12, 58, 50, 90), 0.25)],
  },
  // A cloud with an upload arrow.
  cloud: {
    fills: [outline(CLOUD, 0.2)],
    strokes: [poly([50, 66, 50, 40]), poly([40, 50, 50, 40, 60, 50])],
    tones: [],
  },
  // A cloud floating over an isometric cube: a 3D scene built and edited
  // from a hosted server, with no editor open.
  cloudcube: {
    fills: [outline(CLOUD.map((p) => ({ x: 10 + p.x * 0.8, y: 2 + (p.y - 24) * 0.8 })), 0.2)],
    strokes: [
      poly([50, 50, 70, 61, 70, 83, 50, 94, 30, 83, 30, 61, 50, 50]),
      poly([50, 72, 70, 61]),
      poly([50, 72, 30, 61]),
      poly([50, 72, 50, 94]),
    ],
    tones: [
      region(poly([50, 50, 70, 61, 50, 72, 30, 61]), 0.14),
      region(poly([30, 61, 50, 72, 50, 94, 30, 83]), 0.45),
      region(poly([50, 72, 70, 61, 70, 83, 50, 94]), 0.78),
    ],
  },
  // A code window with </> over the code.
  code: {
    fills: [dot(13, 16, 1.6), dot(19, 16, 1.6), dot(25, 16, 1.6)],
    strokes: [
      frame(6, 10, 94, 90),
      poly([6, 22, 94, 22]),
      poly([36, 38, 22, 56, 36, 74]),
      poly([64, 38, 78, 56, 64, 74]),
      poly([56, 34, 44, 78]),
    ],
    tones: [region(box(6, 22, 94, 90), 0.14)],
  },
  // A coin with a sparkle in the middle, and a second coin: AI credits.
  coins: {
    fills: [
      outline(circle(40, 54, 34), 0.3),
      outline(circle(40, 54, 25), 0.25),
      outline(star4(40, 54, 14, 3.5), 0.45),
      outline(circle(82, 24, 15), 0.5),
    ],
    strokes: [],
    tones: [],
  },
  // An isometric cube, lit from above, so each face gets its own tone.
  cube: {
    fills: [],
    strokes: [
      poly([50, 15, 80, 32, 80, 68, 50, 85, 20, 68, 20, 32, 50, 15]),
      poly([50, 49, 80, 32]),
      poly([50, 49, 20, 32]),
      poly([50, 49, 50, 85]),
    ],
    tones: [
      region(poly([50, 15, 80, 32, 50, 49, 20, 32]), 0.14),
      region(poly([20, 32, 50, 49, 50, 85, 20, 68]), 0.45),
      region(poly([50, 49, 80, 32, 80, 68, 50, 85]), 0.78),
    ],
    strokeTone: 0.95,
  },
  // A cut-out figure standing on a ground line under a sun, casting a
  // shadow away from the light: a subject blended into a new scene.
  // A shaded product box with a solid label band on its front face, framed
  // by four viewfinder corner marks: one 3D product model shot from any angle.
  productbox: {
    fills: [outline(poly([54, 53, 70, 44, 70, 54, 54, 63]), 0.95)],
    strokes: [
      poly([50, 22, 74, 35, 74, 63, 50, 76, 26, 63, 26, 35, 50, 22]),
      poly([26, 35, 50, 48, 74, 35]),
      poly([50, 48, 50, 76]),
      poly([8, 24, 8, 8, 24, 8]),
      poly([76, 8, 92, 8, 92, 24]),
      poly([8, 76, 8, 92, 24, 92]),
      poly([76, 92, 92, 92, 92, 76]),
    ],
    tones: [
      region(poly([50, 22, 74, 35, 50, 48, 26, 35]), 0.28),
      region(poly([26, 35, 50, 48, 50, 76, 26, 63]), 0.95),
      region(poly([50, 48, 74, 35, 74, 63, 50, 76]), 0.22),
    ],
  },
  cutout: {
    fills: [outline(circle(40, 26, 9), 0.5), outline(poly([30, 44, 50, 44, 56, 80, 24, 80]), 0.5), outline(circle(82, 18, 9), 0.2)],
    strokes: [poly([4, 80, 96, 80])],
    tones: [region(poly([24, 80, 56, 80, 30, 96, 2, 96]), 0.3)],
  },
  // A page with a folded corner and a headline block.
  document: {
    fills: [],
    strokes: [closeLoop(PAGE), poly([66, 6, 66, 24, 84, 24])],
    tones: [region(PAGE, 0.18), region(box(26, 32, 62, 40), 0.6)],
  },
  // An AI chat box with its model picker open above it: three options in a
  // list, the selected one shaded dark, and a chevron in the chat box.
  dropdown: {
    fills: [outline(box(28, 28, 72, 38), 0.9), outline(box(14, 78, 44, 84), 0.45)],
    strokes: [frame(22, 6, 78, 58), frame(8, 68, 92, 94), poly([72, 78, 79, 85, 86, 78])],
    tones: [region(box(28, 10, 72, 20), 0.25), region(box(28, 46, 72, 54), 0.25)],
  },
  // A front-facing adult face: swept-back hair, eyes, brows, nose, lips,
  // ears, and a neck into shoulders.
  face: {
    fills: [
      outline(FACE_HAIR, 0.45),
      // Eyes, brows, and lips as filled shapes so they hold up at banner
      // size, where single lines inside the pale face drop out. Eyes sit
      // at the head's vertical midpoint and stay small, as on an adult
      // face. Brows sit well above them: closer, and the two merge into
      // one dark socket-like block.
      outline(ellipse(39, 46, 5.5, 2), 1),
      outline(ellipse(61, 46, 5.5, 2), 1),
      outline(poly([32, 35, 38, 32.5, 46, 33.5, 46, 36, 38, 35, 32, 37]), 0.85),
      outline(poly([68, 35, 62, 32.5, 54, 33.5, 54, 36, 62, 35, 68, 37]), 0.85),
      outline(
        [
          ...cubic({ x: 40, y: 69 }, { x: 46, y: 68 }, { x: 54, y: 68 }, { x: 60, y: 69 }, 12),
          ...cubic({ x: 60, y: 69 }, { x: 55, y: 72.5 }, { x: 45, y: 72.5 }, { x: 40, y: 69 }, 12),
        ],
        0.8,
      ),
    ],
    strokes: [
      FACE_HEAD,
      // A longer nose.
      poly([51, 46, 48, 60, 53, 61]),
      // Ears.
      poly([25, 42, 21, 44, 21, 52, 26, 55]),
      poly([75, 42, 79, 44, 79, 52, 74, 55]),
      // A longer neck into broad, square shoulders.
      poly([44, 80, 44, 89, 14, 94, 6, 100]),
      poly([56, 80, 56, 89, 86, 94, 94, 100]),
    ],
    // No tone inside the head: the face stays blank like a highlight, so
    // only the hair, outline, and features carry text.
    tones: [region(poly([6, 100, 14, 94, 44, 89, 56, 89, 86, 94, 94, 100]), 0.3)],
  },
  // A 3x3 icon grid with a few small marks.
  // A filmstrip running off to the right: three shot frames, then two
  // A semicircular dial, light to dark, with a needle leaning toward the
  // dark end: a usage meter.
  gauge: {
    fills: [
      ...[0.15, 0.25, 0.35, 0.5, 0.7].map((tone, i) =>
        outline(wedge(50, 74, 30, 44, Math.PI + (i * Math.PI) / 5 + 0.06, Math.PI + ((i + 1) * Math.PI) / 5 - 0.06), tone),
      ),
      dot(50, 74, 4),
    ],
    strokes: [poly([50, 74, 72, 46])],
    tones: [],
  },
  filmstrip: {
    fills: [
      ...[4, 24, 44].map((x) => outline(box(x, 38, x + 12, 62), 0.7)),
      outline(box(64, 38, 76, 62), 0.3),
      outline(box(84, 38, 96, 62), 0.12),
      outline(star4(80, 12, 9, 2.4), 0.8),
    ],
    strokes: [poly([2, 28, 98, 28]), poly([2, 72, 98, 72])],
    tones: [],
  },
  grid: {
    fills: [10, 39, 68].flatMap((y, row) =>
      [10, 39, 68].map((x, col) => outline(box(x, y, x + 22, y + 22), [0.1, 0.3, 0.5][(row + col) % 3])),
    ),
    strokes: [ring(21, 21, 6), poly([79, 73, 86, 85, 72, 85, 79, 73]), poly([50, 44, 50, 56]), poly([44, 50, 56, 50])],
    tones: [],
  },
  // A picture (mountains and a sun) above three lines of written
  // description: an image and its alt text.
  alttext: {
    fills: [outline(circle(70, 22, 5, 20), 0.9)],
    strokes: [frame(14, 6, 86, 50), poly([16, 48, 36, 24, 50, 38, 62, 28, 84, 48])],
    tones: [
      region(box(14, 6, 86, 50), 0.08),
      region(poly([14, 50, 36, 24, 50, 38, 62, 28, 86, 50]), 0.55),
      region(box(14, 60, 86, 66), 0.6),
      region(box(14, 74, 76, 80), 0.6),
      region(box(14, 88, 58, 94), 0.6),
    ],
  },
  // A picture: mountains, a sun, and sky.
  image: {
    fills: [outline(circle(72, 32, 7, 20), 0.9)],
    strokes: [frame(8, 14, 92, 86), poly([10, 84, 34, 48, 50, 68, 64, 54, 90, 84])],
    tones: [region(box(8, 14, 92, 86), 0.08), region(poly([8, 86, 34, 48, 50, 68, 64, 54, 92, 86]), 0.55)],
  },
  // A building shot from below, its sides converging toward the top
  // (keystoning), between two true vertical guides it should line up with.
  keystone: {
    fills: [
      outline(box(38, 22, 45, 30), 0.5),
      outline(box(55, 22, 62, 30), 0.5),
      outline(box(34, 40, 43, 48), 0.5),
      outline(box(57, 40, 66, 48), 0.5),
      outline(box(30, 58, 41, 66), 0.5),
      outline(box(59, 58, 70, 66), 0.5),
      outline(box(44, 76, 56, 92), 0.6),
    ],
    strokes: [closeLoop(poly([34, 10, 66, 10, 86, 92, 14, 92])), poly([5, 6, 5, 94]), poly([95, 6, 95, 94])],
    tones: [region(poly([34, 10, 66, 10, 86, 92, 14, 92]), 0.14)],
  },
  // A stack of layers: a diamond with two chevrons below it.
  layers: {
    fills: [outline(poly([50, 14, 88, 32, 50, 50, 12, 32]), 0.5)],
    strokes: [poly([12, 46, 50, 64, 88, 46]), poly([12, 60, 50, 78, 88, 60])],
    tones: [
      region(poly([12, 32, 50, 50, 88, 32, 88, 46, 50, 64, 12, 46]), 0.22),
      region(poly([12, 46, 50, 64, 88, 46, 88, 60, 50, 78, 12, 60]), 0.1),
    ],
  },
  // A photo (mountains under a sun) with a luggage tag tied to its corner,
  // the tag marked with a sparkle: a hidden AI label riding along in an
  // image's metadata.
  metatag: {
    fills: [outline(circle(48, 24, 5), 0.7), outline(star4(80, 76, 8, 2.6), 0.9)],
    strokes: [
      frame(6, 8, 62, 58),
      poly([10, 54, 24, 32, 34, 44, 44, 30, 58, 54]),
      cubic({ x: 62, y: 12 }, { x: 78, y: 14 }, { x: 84, y: 30 }, { x: 80, y: 48 }),
      poly([80, 48, 92, 58, 92, 94, 68, 94, 68, 58, 80, 48]),
      ring(80, 60, 2.4),
    ],
    tones: [region(box(8, 34, 60, 56), 0.2), region(poly([68, 58, 80, 48, 92, 58, 92, 94, 68, 94]), 0.12)],
  },
  // A megaphone: a mouthpiece, a flared horn, a handle underneath, and
  // three sound marks: advertising and campaigns.
  megaphone: {
    fills: [outline(poly([24, 42, 72, 20, 72, 80, 24, 58]), 0.4), outline(box(10, 42, 22, 58), 0.7)],
    strokes: [poly([38, 64, 42, 80, 52, 80, 50, 69]), poly([82, 30, 92, 22]), poly([84, 50, 96, 50]), poly([82, 70, 92, 78])],
    tones: [],
  },
  // A dashed selection marquee over one corner of a landscape: a targeted
  // edit that leaves the rest of the picture alone.
  marquee: {
    fills: [outline(circle(24, 26, 8, 20), 0.9), outline(box(60, 18, 80, 32), 0.5)],
    strokes: [
      poly([50, 8, 55, 8]),
      poly([50, 42, 55, 42]),
      poly([59, 8, 64, 8]),
      poly([59, 42, 64, 42]),
      poly([68, 8, 73, 8]),
      poly([68, 42, 73, 42]),
      poly([77, 8, 82, 8]),
      poly([77, 42, 82, 42]),
      poly([86, 8, 90, 8]),
      poly([86, 42, 90, 42]),
      poly([50, 8, 50, 13]),
      poly([90, 8, 90, 13]),
      poly([50, 17, 50, 22]),
      poly([90, 17, 90, 22]),
      poly([50, 26, 50, 31]),
      poly([90, 26, 90, 31]),
      poly([50, 35, 50, 40]),
      poly([90, 35, 90, 40]),
    ],
    tones: [region(poly([4, 94, 28, 60, 44, 76, 62, 54, 96, 94]), 0.5)],
  },
  // A node graph: two inputs wired into one output.
  nodes: {
    fills: [outline(box(6, 12, 36, 34), 0.35), outline(box(6, 64, 36, 86), 0.35), outline(box(62, 38, 94, 60), 0.55)],
    strokes: [poly([36, 23, 49, 23, 49, 49, 62, 49]), poly([36, 75, 49, 75, 49, 49])],
    tones: [],
  },
  // A bezier curve with its anchor points and handles: vector drawing.
  pen: {
    fills: [
      outline(box(6, 74, 14, 82), 0.9),
      outline(box(86, 20, 94, 28), 0.9),
      dot(30, 10, 2.4),
      dot(70, 95, 2.4),
    ],
    strokes: [
      cubic({ x: 10, y: 78 }, { x: 30, y: 10 }, { x: 70, y: 95 }, { x: 90, y: 24 }),
      poly([10, 78, 30, 10]),
      poly([90, 24, 70, 95]),
    ],
    tones: [],
  },
  // A phone: screen with a header, a card, and a list.
  phone: {
    fills: [dot(38, 19, 2)],
    strokes: [
      frame(28, 4, 72, 96),
      poly([44, 9, 56, 9]),
      poly([44, 92, 56, 92]),
      frame(32, 14, 68, 86),
      poly([32, 24, 68, 24]),
      frame(36, 30, 64, 50),
      poly([36, 62, 64, 62]),
      poly([36, 72, 64, 72]),
    ],
    tones: [region(box(32, 14, 68, 24), 0.4), region(box(36, 30, 64, 50), 0.35), region(box(32, 54, 68, 86), 0.12)],
  },
  // A pilcrow (paragraph mark): a solid bowl hanging off the top of two
  // tall stems, for paragraph styles.
  pilcrow: {
    fills: [
      outline(circle(38, 31, 19), 0.85),
      outline(box(38, 12, 82, 20), 0.85),
      outline(box(50, 12, 60, 92), 0.85),
      outline(box(72, 12, 82, 92), 0.85),
    ],
    strokes: [],
    tones: [],
  },
  // A version-control branch: a main line with commits, and a side branch
  // that splits off, holds its own commits, and merges back for review.
  branch: {
    fills: [
      outline(circle(10, 76, 6), 0.35),
      outline(circle(50, 76, 6), 0.35),
      outline(circle(90, 76, 6), 0.35),
      outline(circle(40, 24, 7), 0.9),
      outline(circle(64, 24, 7), 0.9),
    ],
    strokes: [
      poly([16, 76, 44, 76]),
      poly([56, 76, 84, 76]),
      cubic({ x: 22, y: 76 }, { x: 22, y: 44 }, { x: 26, y: 24 }, { x: 33, y: 24 }),
      poly([47, 24, 57, 24]),
      cubic({ x: 71, y: 24 }, { x: 78, y: 24 }, { x: 82, y: 44 }, { x: 82, y: 76 }),
    ],
    tones: [],
  },
  // A plug with prongs and a cable: integrations and MCP connectors.
  plug: {
    fills: [outline(box(30, 38, 70, 70), 0.35)],
    strokes: [
      frame(37, 18, 43, 38),
      frame(57, 18, 63, 38),
      poly([30, 70, 38, 80, 62, 80, 70, 70]),
      poly([50, 80, 50, 88, 66, 96, 94, 96]),
    ],
    tones: [],
  },
  // A bar chart whose bars are still rising, with motion trails above
  // them: an animated explainer built from a chart rather than footage.
  animchart: {
    fills: [
      { points: box(10, 62, 30, 88), kind: 'solid', tone: 0.45 },
      { points: box(40, 46, 60, 88), kind: 'solid', tone: 0.65 },
      { points: box(70, 30, 90, 88), kind: 'solid', tone: 0.9 },
    ],
    strokes: [
      poly([8, 92, 94, 92]),
      poly([20, 54, 20, 44]),
      poly([50, 38, 50, 26]),
      poly([80, 22, 80, 8]),
    ],
    tones: [],
  },
  // A film frame over a hillside with a dashed mask where something used
  // to stand, now empty and filled with the hill behind it: a clean plate
  // from video object removal.
  cleanplate: {
    fills: [],
    strokes: [
      frame(8, 12, 92, 88),
      poly([52, 28, 56, 28]),
      poly([52, 62, 56, 62]),
      poly([60, 28, 64, 28]),
      poly([60, 62, 64, 62]),
      poly([68, 28, 72, 28]),
      poly([68, 62, 72, 62]),
      poly([76, 28, 80, 28]),
      poly([76, 62, 80, 62]),
      poly([52, 32, 52, 36]),
      poly([80, 32, 80, 36]),
      poly([52, 40, 52, 44]),
      poly([80, 40, 80, 44]),
      poly([52, 48, 52, 52]),
      poly([80, 48, 80, 52]),
      poly([52, 56, 52, 60]),
      poly([80, 56, 80, 60]),
    ],
    tones: [region(poly([8, 88, 8, 66, 30, 54, 56, 60, 76, 50, 92, 56, 92, 88]), 0.55), region(circle(26, 30, 7), 0.8)],
  },
  // A serif capital A beside a magnifying glass: identifying a typeface
  // from lettering.
  glyph: {
    fills: [
      outline(poly([8, 86, 26, 12, 36, 12, 54, 86, 44, 86, 40, 70, 22, 70, 18, 86]), 0.85),
    ],
    strokes: [poly([4, 86, 24, 86]), poly([38, 86, 58, 86]), ring(76, 38, 13)],
    tones: [region(poly([84, 49, 89, 45, 99, 59, 94, 63]), 0.9)],
  },
  // An open eye: an almond-shaped lid line, a shaded iris with a dark
  // pupil and a light catchlight left clear, and lashes along the top lid.
  // A blink fixed after the shot.
  eye: {
    fills: [dot(50, 50, 7)],
    strokes: [
      cubic({ x: 8, y: 52 }, { x: 30, y: 20 }, { x: 70, y: 20 }, { x: 92, y: 52 }),
      cubic({ x: 8, y: 52 }, { x: 30, y: 80 }, { x: 70, y: 80 }, { x: 92, y: 52 }),
      ring(50, 50, 17),
      poly([26, 32, 20, 22]),
      poly([40, 27, 37, 15]),
      poly([60, 27, 63, 15]),
      poly([74, 32, 80, 22]),
    ],
    tones: [region(circle(50, 50, 17), 0.5)],
  },
  // A tilted eraser at the end of a pencil line it has wiped away, leaving
  // a clean gap: removing a distraction from a photo.
  eraser: {
    fills: [
      outline(poly([50, 30, 70, 10, 92, 32, 72, 52]), 0.25),
      { points: poly([50, 30, 60, 20, 82, 42, 72, 52]), kind: 'solid', tone: 0.85 },
    ],
    strokes: [poly([6, 82, 30, 82]), poly([70, 82, 94, 82])],
    tones: [],
  },
  // A canvas with three placed bounding boxes, each with corner handles,
  // one holding a sun and one a figure: composing an image by layout.
  layout: {
    fills: [
      ...[[8, 8], [36, 8], [8, 36], [36, 36], [56, 28], [92, 28], [56, 92], [92, 92], [8, 60], [44, 60], [8, 92], [44, 92]].map(
        ([x, y]) => ({ points: box(x - 2.5, y - 2.5, x + 2.5, y + 2.5), kind: 'solid' as const, tone: 1 }),
      ),
    ],
    strokes: [frame(8, 8, 36, 36), frame(56, 28, 92, 92), frame(8, 60, 44, 92)],
    tones: [region(circle(22, 22, 8), 0.8), region(ellipse(74, 50, 7, 8), 0.75), region(box(66, 58, 82, 86), 0.6), region(box(14, 76, 38, 88), 0.4)],
  },
  // Nested frames of different aspect ratios sharing one corner.
  ratios: {
    fills: [],
    strokes: [frame(10, 10, 38, 90), frame(10, 42, 70, 90), frame(10, 60, 94, 90)],
    tones: [region(box(10, 10, 38, 90), 0.12), region(box(10, 42, 70, 90), 0.12), region(box(10, 60, 94, 90), 0.12)],
  },
  // A film frame with a play button and sprocket ticks both sides.
  reel: {
    fills: [{ points: poly([40, 33, 40, 67, 68, 50]), kind: 'solid', tone: 1 }],
    strokes: [
      frame(14, 20, 86, 72),
      poly([9, 26, 9, 34]),
      poly([9, 46, 9, 54]),
      poly([9, 66, 9, 74]),
      poly([91, 26, 91, 34]),
      poly([91, 46, 91, 54]),
      poly([91, 66, 91, 74]),
    ],
    tones: [region(box(14, 20, 86, 72), 0.12)],
  },
  // A rerun arrow circling an image frame: the model checks a finished
  // picture against the prompt and goes around again.
  // A film frame with a dark foreground figure and a new light glowing
  // behind it: relighting footage with depth, so light falls behind
  // foreground objects.
  relight: {
    fills: [
      outline(star4(70, 36, 13, 4), 1),
      outline(poly([16, 88, 18, 64, 24, 56, 34, 56, 40, 64, 42, 88]), 0.9),
      outline(circle(29, 40, 7), 0.9),
    ],
    strokes: [frame(6, 12, 94, 92)],
    tones: [region(circle(70, 36, 22), 0.22), region(circle(70, 36, 12), 0.32)],
  },
  rerun: {
    fills: [outline(poly([79, 8, 93, 26, 71, 28]), 1)],
    strokes: [
      Array.from({ length: 29 }, (_, i) => {
        const angle = -Math.PI / 3 + (i / 28) * (Math.PI * 5) / 3;
        return { x: 50 + Math.cos(angle) * 40, y: 52 + Math.sin(angle) * 40 };
      }).reverse(),
      frame(32, 36, 68, 66),
    ],
    tones: [region(poly([34, 64, 46, 48, 54, 58, 60, 52, 66, 64]), 0.75), region(circle(58, 43, 3.5, 12), 0.8)],
  },
  // A single flowing brush stroke with an ink-blot accent.
  ribbon: {
    fills: [dot(93, 22, 3.4)],
    strokes: [poly([8, 72, 24, 18, 46, 92, 60, 38, 70, 4, 84, 52, 93, 26])],
    tones: [],
  },
  // Two overlapping circles and a diagonal mark: a brand seal. The overlap
  // has to be several cells wide, or both arcs and the mark land in one
  // noisy column.
  seal: {
    fills: [outline(circle(34, 50, 23), 0.4), outline(circle(66, 50, 23), 0.6)],
    strokes: [poly([30, 24, 70, 76])],
    tones: [],
  },
  // A halftone screen: dots that grow from tiny in one corner to nearly
  // touching in the other, the way a shader effect turns tone into pattern.
  // The size range has to be dramatic to read as halftone at banner size;
  // the largest (radius 10.6 on a 25-unit pitch) still leave a clear gap.
  halftone: {
    fills: [12, 37, 62, 87].flatMap((y, row) =>
      [12, 37, 62, 87].map((x, col) => ({
        points: circle(x, y, 2.2 + (row + col) * 1.4, 24),
        kind: 'solid' as const,
        tone: 1,
      })),
    ),
    strokes: [],
    tones: [],
  },
  // A loose, hand-drawn pear on the left, an arrow, and the same pear
  // finished and shaded on the right: a rough sketch steering a render.
  sketchrender: {
    fills: [outline(poly([76, 30, 70, 38, 66, 50, 64, 62, 66, 72, 72, 80, 80, 82, 88, 80, 94, 72, 96, 62, 94, 50, 90, 38, 84, 30, 76, 30]), 0.85)],
    strokes: [
      poly([16, 30, 11, 40, 8, 52, 6, 63, 9, 73, 15, 80, 23, 82, 31, 79, 36, 71, 37, 61, 34, 50, 30, 39, 25, 31, 17, 29]),
      poly([21, 29, 22, 18, 26, 14]),
      poly([80, 30, 81, 18, 85, 14]),
      poly([41, 58, 59, 58]),
      poly([52, 51, 59, 58, 52, 65]),
    ],
    tones: [],
  },
  // Three slider tracks with knobs: editing controls.
  sliders: {
    fills: [outline(box(26, 15, 36, 29), 0.9), outline(box(60, 43, 70, 57), 0.9), outline(box(40, 71, 50, 85), 0.9)],
    strokes: [
      poly([10, 22, 26, 22]),
      poly([36, 22, 90, 22]),
      poly([10, 50, 60, 50]),
      poly([70, 50, 90, 50]),
      poly([10, 78, 40, 78]),
      poly([50, 78, 90, 78]),
    ],
    tones: [],
  },
  // A big sparkle with two small ones: generative AI.
  sparkle: {
    fills: [outline(star4(46, 54, 40, 9), 0.5), outline(star4(82, 18, 12, 3), 0.8), dot(84, 82, 2.4)],
    strokes: [],
    tones: [],
  },
  // A shaded sphere over its shadow, with an equator and a meridian: 3D
  // surfaces and textures.
  sphere: {
    fills: [],
    strokes: [closeLoop(ellipse(50, 46, 36, 9)), closeLoop(ellipse(50, 46, 13, 36))],
    tones: [
      region(circle(50, 46, 36), 0.3),
      region(circle(58, 54, 28), 0.3),
      region(circle(64, 60, 18), 0.3),
      region(ellipse(52, 90, 30, 5), 0.5),
    ],
    strokeTone: 0.7,
  },
  // A studio spotlight on a stand, throwing a widening beam across a round
  // subject.
  spotlight: {
    fills: [
      outline(box(6, 16, 24, 34), 0.75),
      outline(poly([24, 12, 34, 6, 34, 44, 24, 38]), 0.6),
      outline(circle(72, 74, 11), 0.45),
    ],
    strokes: [poly([15, 34, 15, 80]), poly([15, 80, 4, 94]), poly([15, 80, 26, 94])],
    tones: [region(poly([34, 8, 96, 36, 96, 98, 34, 42]), 0.28)],
  },
  // Sticky notes sorted into three clusters, each cluster its own shade:
  // a whiteboard of research notes grouped by theme.
  stickies: {
    fills: [
      ...[8, 34, 60].map((y) => outline(box(6, y, 26, y + 18), 0.3)),
      ...[8, 34].map((y) => outline(box(40, y, 60, y + 18), 0.6)),
      ...[8, 34, 60].map((y) => outline(box(74, y, 94, y + 18), 0.9)),
    ],
    strokes: [poly([6, 92, 26, 92]), poly([40, 92, 60, 92]), poly([74, 92, 94, 92])],
    tones: [],
  },
  // A palette of six color chips, light to dark.
  swatches: {
    fills: [16, 52].flatMap((y, row) =>
      [12, 40, 68].map((x, col) => outline(box(x, y, x + 24, y + 28), [0.12, 0.3, 0.48, 0.66, 0.84, 1][row * 3 + col])),
    ),
    strokes: [],
    tones: [],
  },
  // Three storyboard panels above a timed bar for each shot, with a check
  // mark below: approving a timed production plan before a video is made.
  storyboard: {
    fills: [],
    strokes: [
      frame(4, 10, 28, 40), frame(38, 10, 62, 40), frame(72, 10, 96, 40),
      frame(11, 22, 21, 34),
      poly([44, 34, 50, 18, 56, 34]),
      ring(84, 25, 6),
      poly([4, 60, 96, 60]),
      ...[4, 30, 74, 96].map((x) => poly([x, 56, x, 64])),
      poly([36, 80, 46, 90, 64, 72]),
    ],
    tones: [
      region(box(4, 10, 28, 40), 0.3),
      region(box(38, 10, 62, 40), 0.45),
      region(box(72, 10, 96, 40), 0.6),
      region(box(6, 50, 28, 54), 0.8),
      region(box(32, 50, 72, 54), 0.5),
      region(box(76, 50, 94, 54), 0.65),
    ],
  },
  // An editing timeline: ruler ticks, three lanes of clips, and a playhead.
  timeline: {
    fills: [outline(poly([61, 6, 71, 6, 66, 12]), 1)],
    strokes: [
      frame(6, 22, 94, 38),
      frame(6, 44, 94, 60),
      frame(6, 66, 94, 82),
      poly([66, 12, 66, 90]),
      ...[10, 20, 30, 40, 50, 60, 70, 80, 90].map((x) => poly([x, 15, x, 18])),
    ],
    tones: [
      region(box(10, 25, 42, 35), 0.75),
      region(box(48, 25, 62, 35), 0.45),
      region(box(14, 47, 52, 57), 0.55),
      region(box(58, 47, 88, 57), 0.3),
      region(box(22, 69, 70, 79), 0.4),
    ],
  },
  // A T-shirt with a round logo printed on the chest: vector art placed on
  // A logo mark mid-trace: the left half is stair-stepped raster pixels, the
  // right half a smooth vector arc with anchor points and handles.
  trace: {
    fills: [
      outline(box(48, 8, 56, 16), 0.9),
      outline(box(86, 46, 94, 54), 0.9),
      outline(box(48, 84, 56, 92), 0.9),
      dot(74, 12, 2.4),
      dot(74, 88, 2.4),
    ],
    strokes: [
      Array.from({ length: 25 }, (_, i) => {
        const angle = -Math.PI / 2 + (i / 24) * Math.PI;
        return { x: 52 + Math.cos(angle) * 38, y: 50 + Math.sin(angle) * 38 };
      }),
      poly([56, 12, 74, 12]),
      poly([56, 88, 74, 88]),
    ],
    tones: [region(poly([44, 12, 26, 12, 26, 24, 14, 24, 14, 38, 6, 38, 6, 62, 14, 62, 14, 76, 26, 76, 26, 88, 44, 88]), 0.6)],
  },
  // a product photo as a mockup.
  tshirt: {
    fills: [
      outline(poly([30, 10, 40, 10, 44, 17, 56, 17, 60, 10, 70, 10, 94, 28, 84, 44, 74, 37, 74, 92, 26, 92, 26, 37, 16, 44, 6, 28]), 0.2),
    ],
    strokes: [],
    tones: [region(circle(50, 48, 12), 0.75)],
  },
  // A design-token table: header labels over a rule, then rows of a color
  // chip, a token name, and its value.
  tokens: {
    fills: [0.35, 0.55, 0.75, 0.95].map((tone, i) => ({
      points: box(10, 20 + i * 20, 22, 30 + i * 20),
      kind: 'solid' as const,
      tone,
    })),
    strokes: [
      poly([10, 6, 30, 6]),
      poly([70, 6, 84, 6]),
      poly([10, 12, 90, 12]),
      ...[58, 50, 56, 46].map((end, i) => poly([30, 25 + i * 20, end, 25 + i * 20])),
      ...[88, 82, 86, 80].map((end, i) => poly([70, 25 + i * 20, end, 25 + i * 20])),
    ],
    tones: [],
  },
  // A magic wand with sparkles at the tip.
  wand: {
    fills: [outline(poly([10, 84, 16, 90, 70, 36, 64, 30]), 0.55), outline(star4(80, 18, 13, 3), 0.9), dot(90, 44), dot(56, 12)],
    strokes: [poly([56, 40, 62, 46])],
    tones: [],
  },
  // A render split down the middle: speckled with grain on the left,
  // smooth and clean on the right. Denoising a render.
  denoise: {
    fills: [
      ...[18, 30, 42, 54, 66, 78].flatMap((y, row) =>
        [12 + (row % 2) * 6, 26 + (row % 2) * 6, 40].filter((x) => x <= 40).map((x) => dot(x, y, 2.2)),
      ),
    ],
    strokes: [frame(4, 8, 96, 90), poly([50, 8, 50, 90])],
    tones: [region(box(58, 14, 90, 84), 0.45)],
  },
  // A photo of a hill under a lightly grainy sky, with an amount slider
  // beneath it: the knob pulled back left of a tick mark at the default.
  // Dialing an AI effect back from its starting strength.
  dialback: {
    fills: [
      outline(poly([10, 58, 34, 30, 50, 44, 64, 26, 90, 58]), 0.6),
      dot(20, 18),
      dot(40, 14),
      dot(76, 16),
      outline(circle(32, 80, 6), 1),
    ],
    strokes: [frame(6, 6, 94, 62), poly([8, 80, 24, 80]), poly([40, 80, 92, 80]), poly([60, 72, 60, 88])],
    tones: [region(box(6, 6, 94, 62), 0.1)],
  },
  // A database: a stacked cylinder, its top face dark and two bands
  // around the body. A CMS or backend behind a site.
  database: {
    fills: [outline(ellipse(50, 20, 34, 9), 0.75)],
    strokes: [poly([16, 20, 16, 80]), poly([84, 20, 84, 80]), dbArc(40), dbArc(60), dbArc(80)],
    tones: [region(box(16, 20, 84, 80), 0.15)],
  },
  // The Markdown mark: an M and a down arrow inside a rounded frame. A
  // written spec or brief.
  markdown: {
    fills: [outline(poly([58, 52, 82, 52, 70, 66]), 0.9)],
    strokes: [frame(8, 24, 92, 76), poly([20, 64, 20, 36, 33, 52, 46, 36, 46, 64]), poly([70, 34, 70, 54])],
    tones: [region(box(8, 24, 92, 76), 0.1)],
  },
  // A studio microphone: a rounded capsule in a U-shaped cradle on a stand.
  // Recorded dialogue and voice.
  microphone: {
    fills: [outline(MIC_CAPSULE, 0.6)],
    strokes: [
      cubic({ x: 24, y: 38 }, { x: 24, y: 78 }, { x: 76, y: 78 }, { x: 76, y: 38 }),
      poly([50, 68, 50, 88]),
      poly([32, 90, 68, 90]),
    ],
    tones: [],
  },
  // An audio waveform.
  waveform: {
    fills: [],
    strokes: WAVE_HEIGHTS.map((h, i) => poly([10 + i * 10, 50 - h, 10 + i * 10, 50 + h])),
    tones: [],
  },
  // An object tree: a root row, two indented children, and a grandchild,
  // joined by elbow connectors, with a sparkle beside the root: an AI
  // assistant tidying a 3D scene's hierarchy.
  hierarchy: {
    fills: [
      outline(box(8, 8, 52, 22), 0.6),
      outline(box(28, 34, 76, 46), 0.4),
      outline(box(28, 58, 76, 70), 0.4),
      outline(box(48, 82, 94, 94), 0.25),
      outline(star4(82, 15, 10, 2.6), 0.6),
    ],
    strokes: [poly([16, 22, 16, 64, 28, 64]), poly([16, 40, 28, 40]), poly([38, 70, 38, 88, 48, 88])],
    tones: [],
  },
  // A figure standing on a round platter, with a curved arrow sweeping over
  // its head: flat artwork turned to show new angles.
  turntable: {
    fills: [
      outline(circle(50, 38, 9), 0.55),
      outline(poly([38, 52, 62, 52, 66, 72, 34, 72]), 0.55),
      outline(ellipse(50, 78, 38, 8), 0.25),
    ],
    strokes: [
      cubic({ x: 14, y: 42 }, { x: 16, y: 6 }, { x: 84, y: 6 }, { x: 86, y: 42 }),
      poly([78, 35, 86, 42, 92, 33]),
    ],
    tones: [],
  },
  // A line chart on two axes, climbing left to right through marked data
  // points with a shaded area beneath: site traffic and performance data.
  linechart: {
    fills: [dot(20, 72, 3), dot(38, 56, 3), dot(54, 62, 3), dot(70, 38, 3), dot(88, 20, 3)],
    strokes: [poly([10, 8, 10, 90, 94, 90]), poly([20, 72, 38, 56, 54, 62, 70, 38, 88, 20])],
    tones: [region(poly([20, 72, 38, 56, 54, 62, 70, 38, 88, 20, 88, 90, 20, 90]), 0.25)],
  },
  // A long text page on the left, an arrow, and a one-page flyer on the
  // right with a bold headline bar, a round image, and two short lines: a
  // dense document turned into a single-page design.
  flyer: {
    fills: [outline(box(67, 12, 91, 24), 0.9), outline(circle(79, 48, 10), 0.5)],
    strokes: [
      frame(2, 16, 30, 84),
      poly([8, 28, 24, 28]),
      poly([8, 37, 24, 37]),
      poly([8, 46, 24, 46]),
      poly([8, 55, 24, 55]),
      poly([8, 64, 24, 64]),
      poly([8, 73, 18, 73]),
      poly([38, 50, 52, 50]),
      poly([46, 43, 53, 50, 46, 57]),
      frame(62, 6, 96, 94),
      poly([67, 70, 91, 70]),
      poly([67, 79, 84, 79]),
    ],
    tones: [region(box(2, 16, 30, 84), 0.12), region(box(62, 6, 96, 94), 0.12)],
  },
  // A rubber stamp, knob handle over a dark base, lifted above the mark it
  // has just printed: a framed sparkle. One trained style, stamped onto new
  // work.
  stamp: {
    fills: [
      outline(circle(50, 12, 9), 0.6),
      outline(box(45, 20, 55, 32), 0.6),
      outline(box(24, 32, 76, 44), 0.9),
      outline(star4(50, 77, 13, 4), 0.85),
    ],
    strokes: [frame(22, 58, 78, 96)],
    tones: [region(box(22, 58, 78, 96), 0.15)],
  },
  // A stopwatch: a round face with a crown and side button on top, quarter
  // ticks, and one hand a few seconds past twelve with the elapsed sweep
  // shaded: an edit that comes back in seconds.
  stopwatch: {
    fills: [outline(box(42, 4, 58, 12), 0.7), dot(50, 58, 3.2)],
    strokes: [
      ring(50, 58, 36),
      poly([50, 12, 50, 22]),
      poly([76, 28, 84, 20]),
      poly([50, 26, 50, 32]),
      poly([82, 58, 76, 58]),
      poly([50, 90, 50, 84]),
      poly([18, 58, 24, 58]),
      poly([50, 58, 66, 34]),
    ],
    tones: [region(wedge(50, 58, 0, 36, -Math.PI / 2, -Math.PI / 2 + Math.PI / 3), 0.35)],
  },

  // A start point that splits into two parallel steps which rejoin into one
  // result: a node-graph pipeline, one input feeding two branches and one output.
  pipeline: {
    fills: [
      outline(box(36, 12, 60, 34), 0.35),
      outline(box(36, 66, 60, 88), 0.35),
      outline(box(78, 38, 94, 62), 0.6),
      dot(10, 50, 3.4),
    ],
    strokes: [
      poly([14, 50, 24, 50, 24, 23, 36, 23]),
      poly([24, 50, 24, 77, 36, 77]),
      poly([60, 23, 69, 23, 69, 50, 78, 50]),
      poly([60, 77, 69, 77, 69, 50]),
    ],
    tones: [],
  },

  // A color wheel: eight wedges, light to dark, between two rings.
  wheel: {
    fills: [],
    strokes: [
      ring(50, 50, 42),
      ring(50, 50, 12),
      ...WHEEL_TONES.map((_, i) => {
        const a = (i / WHEEL_TONES.length) * Math.PI * 2;
        return [
          { x: 50 + Math.cos(a) * 12, y: 50 + Math.sin(a) * 12 },
          { x: 50 + Math.cos(a) * 42, y: 50 + Math.sin(a) * 42 },
        ];
      }),
    ],
    tones: WHEEL_TONES.map((tone, i) =>
      region(
        wedge(50, 50, 12, 42, (i / WHEEL_TONES.length) * Math.PI * 2, ((i + 1) / WHEEL_TONES.length) * Math.PI * 2),
        tone,
      ),
    ),
  },
  // A square grading pad with a crosshair and a puck pushed off-center, arrow
  // tips on all four sides: a two-way color control.
  gradepad: {
    fills: [
      dot(62, 36, 6),
      outline(box(12, 12, 88, 88), 0.12),
    ],
    strokes: [
      closeLoop(box(12, 12, 88, 88)),
      poly([50, 18, 50, 82]),
      poly([18, 50, 82, 50]),
      poly([46, 24, 50, 18, 54, 24]),
      poly([46, 76, 50, 82, 54, 76]),
      poly([24, 46, 18, 50, 24, 54]),
      poly([76, 46, 82, 50, 76, 54]),
    ],
    tones: [],
  },
  // A five-point star drawn as a vector path, with a square anchor point on
  // every corner: a generated shape that arrives as editable points.
  anchors: {
    fills: STAR5.map(({ x, y }) => outline(box(x - 4, y - 4, x + 4, y + 4), 0.9)),
    strokes: [closeLoop(STAR5)],
    tones: [region(STAR5, 0.3)],
  },
  // A flat paintbrush held on the diagonal, dark bristles laying down a
  // curved stroke: an AI model that edits a design rather than generating one.
  paintbrush: {
    fills: [
      outline(poly([90, 6, 97, 13, 60, 52, 51, 43]), 0.4),
      outline(poly([47, 47, 56, 56, 49, 63, 40, 54]), 0.75),
      outline(poly([36, 58, 45, 67, 38, 78, 12, 86, 24, 66]), 1),
    ],
    strokes: [cubic({ x: 28, y: 95 }, { x: 50, y: 100 }, { x: 70, y: 82 }, { x: 94, y: 90 })],
    tones: [],
  },
  // Four app icons on a launcher: one for images, one for video, one for
  // audio, and a sparkle for the app you describe and have built for you.
  apptiles: {
    fills: [
      outline(poly([68, 18, 68, 38, 84, 28]), 0.95),
      outline(star4(72, 72, 16, 4), 0.95),
      ...[18, 25, 32, 39].map((x, i) => outline(box(x - 1.5, 72 - [6, 12, 9, 4][i], x + 1.5, 72 + [6, 12, 9, 4][i]), 0.95)),
    ],
    strokes: [frame(10, 10, 46, 46), frame(54, 10, 90, 46), frame(10, 54, 46, 90), frame(54, 54, 90, 90)],
    tones: [region(circle(22, 22, 4), 0.9), region(poly([12, 44, 26, 26, 44, 44]), 0.8)],
  },
  // Two frames of the same scene: on the left the plan, a wireframe sun,
  // horizon, and text box; on the right the finished, shaded render.
  plan: {
    fills: [],
    strokes: [
      frame(4, 26, 42, 74),
      ring(16, 40, 6),
      poly([4, 56, 42, 56]),
      frame(10, 62, 32, 68),
      frame(58, 26, 96, 74),
    ],
    tones: [region(circle(70, 40, 6), 0.9), region(box(58, 56, 96, 74), 0.55), region(box(64, 62, 86, 68), 1)],
  },
  // A keyframe diamond on the left (the old frame-based way of animating),
  // an arrow into a small circle, then a curved, arrowed line to a second,
  // darker circle: one state handing off to the next in a state machine.
  transition: {
    fills: [
      outline(poly([22, 16, 44, 38, 22, 60, 0, 38]), 0.55),
      outline(circle(72, 26, 11), 0.3),
      outline(circle(88, 62, 11), 0.75),
    ],
    strokes: [
      poly([46, 38, 60, 38]),
      poly([56, 34, 60, 38, 56, 42]),
      cubic({ x: 70, y: 36 }, { x: 74, y: 48 }, { x: 80, y: 52 }, { x: 84, y: 56 }),
      poly([80, 50, 84, 56, 78, 58]),
    ],
    tones: [],
  },
  // A film frame with a person isolated as a dark silhouette and a mouse
  // pointer clicking on them: a one-click AI matte for video.
  matte: {
    fills: [
      outline(circle(40, 30, 8), 0.9),
      outline(poly([28, 44, 52, 44, 58, 88, 22, 88]), 0.9),
      outline(poly([70, 40, 70, 64, 76, 58, 82, 70, 86, 68, 80, 56, 88, 56]), 0.6),
    ],
    strokes: [frame(6, 10, 94, 88)],
    tones: [],
  },
  // Three small photos of a head on the left feeding a wireframe head on
  // the right: a 3D head reconstructed from photos.
  headmesh: {
    fills: [
      outline(box(4, 10, 24, 30), 0.45),
      outline(box(4, 40, 24, 60), 0.45),
      outline(box(4, 70, 24, 90), 0.45),
    ],
    strokes: [
      closeLoop(ellipse(66, 46, 22, 30)),
      closeLoop(ellipse(66, 46, 8, 30)),
      poly([44, 36, 88, 36]),
      poly([45, 56, 87, 56]),
      poly([58, 76, 58, 90, 74, 90, 74, 76]),
      poly([30, 50, 36, 50]),
    ],
    tones: [region(ellipse(70, 50, 16, 22), 0.25)],
  },

  // Two input nodes piped into a larger node holding a spark, piped on to one
  // output node: a generative AI step inside a compositing node graph.
  compnode: {
    fills: [
      outline(box(6, 6, 38, 24), 0.4),
      outline(box(62, 6, 94, 24), 0.4),
      outline(box(38, 78, 62, 94), 0.4),
      outline(star4(50, 51, 12, 3), 0.9),
    ],
    strokes: [
      frame(24, 38, 76, 64),
      poly([22, 24, 22, 31, 38, 31, 38, 38]),
      poly([78, 24, 78, 31, 62, 31, 62, 38]),
      poly([50, 64, 50, 78]),
    ],
    tones: [],
  },

  // A phone on the left facing a room drawn in perspective, with scattered
  // points on its floor: a real space captured as a 3D scan.
  roomscan: {
    fills: [
      outline(box(4, 34, 28, 82), 0.5),
      dot(52, 80),
      dot(66, 72),
      dot(78, 84),
      dot(60, 90),
      dot(90, 76),
    ],
    strokes: [
      frame(50, 22, 84, 56),
      poly([38, 6, 50, 22]),
      poly([98, 6, 84, 22]),
      poly([38, 66, 50, 56]),
      poly([98, 66, 84, 56]),
      poly([38, 6, 98, 6]),
      poly([38, 6, 38, 66]),
      poly([98, 6, 98, 66]),
    ],
    tones: [region(box(50, 22, 84, 56), 0.2)],
  },

  // A roadside billboard on two posts, its panel holding a product block and
  // two lines of copy: an ad made from a brand kit.
  billboard: {
    fills: [outline(box(6, 14, 94, 66), 0.2), outline(box(14, 24, 40, 56), 0.7)],
    strokes: [
      poly([50, 30, 84, 30]),
      poly([50, 44, 76, 44]),
      poly([28, 66, 28, 94]),
      poly([72, 66, 72, 94]),
      poly([14, 94, 86, 94]),
    ],
    tones: [],
  },
  // A file folder with a tabbed back and a document rising out of it: files
  // pulled in from a shared drive.
  folder: {
    fills: [
      outline(poly([8, 92, 8, 22, 28, 22, 36, 36, 92, 36, 92, 92]), 0.5),
      outline(box(44, 4, 84, 27), 0.12),
    ],
    strokes: [poly([52, 12, 76, 12]), poly([52, 20, 68, 20])],
    tones: [],
  },
  // A magnifying glass held over a photo's corner, its lens full of a
  // tight grid of dots, the handle angled down-right: fine detail you
  // can inspect at full resolution, no upscaling.
  loupe: {
    fills: [
      ...[26, 36, 46, 56].flatMap((y, row) =>
        [26, 36, 46, 56].map((x) => dot(x + (row % 2) * 4, y, 2.2)),
      ),
      outline(poly([64, 68, 72, 60, 94, 82, 86, 90]), 1),
    ],
    strokes: [ring(42, 42, 26)],
    tones: [],
  },
  // A dashed freehand lasso loop with its trailing tail, and a sparkle inside:
  // circle part of a photo and describe what should go there.
  lasso: {
    fills: [outline(star4(48, 42, 16, 5), 0.85)],
    strokes: [
      ...Array.from({ length: 14 }, (_, i) => {
        const a0 = (i / 14) * Math.PI * 2;
        const a1 = a0 + (Math.PI * 2) / 28;
        const at = (a: number) => ({ x: 48 + Math.cos(a) * (38 + 4 * Math.sin(3 * a)), y: 42 + Math.sin(a) * 30 });
        return [at(a0), at((a0 + a1) / 2), at(a1)];
      }),
      cubic({ x: 30, y: 70 }, { x: 22, y: 82 }, { x: 34, y: 88 }, { x: 18, y: 96 }),
    ],
    tones: [],
  },
  // A pinboard of reference images in different sizes and shades, each held
  // by a pin: a mood board.
  moodboard: {
    fills: [
      outline(box(12, 18, 46, 52), 0.6),
      outline(box(54, 18, 88, 40), 0.3),
      outline(box(54, 48, 88, 84), 0.85),
      outline(box(12, 60, 46, 84), 0.4),
      dot(29, 18, 4.5),
      dot(71, 18, 4.5),
      dot(71, 48, 4.5),
      dot(29, 60, 4.5),
    ],
    strokes: [frame(4, 8, 96, 92)],
    tones: [],
  },
  // Two versions of the same page side by side, A with a light outlined
  // button and B with a dark solid one: an A/B test.
  splittest: {
    fills: [
      outline(box(12, 22, 40, 32), 0.5),
      outline(box(60, 22, 88, 32), 0.5),
      outline(box(62, 66, 86, 78), 1),
    ],
    strokes: [
      frame(14, 66, 38, 78),
      frame(4, 12, 46, 88),
      frame(54, 12, 96, 88),
      poly([12, 44, 38, 44]),
      poly([12, 53, 32, 53]),
      poly([62, 44, 88, 44]),
      poly([62, 53, 82, 53]),
    ],
    tones: [],
  },
  // A small photo with a mountain in the corner of a much larger frame
  // showing the same mountain, an arrow pulling it out to full size:
  // upscaling an image.
  upscale: {
    fills: [
      outline(poly([10, 92, 20, 76, 26, 84, 30, 78, 36, 92]), 0.9),
      outline(poly([44, 92, 66, 52, 76, 68, 82, 58, 94, 92]), 0.45),
      outline(poly([66, 16, 84, 16, 84, 34]), 1),
    ],
    strokes: [
      frame(4, 66, 38, 94),
      frame(4, 6, 96, 94),
      poly([46, 54, 80, 20]),
    ],
    tones: [region(box(4, 66, 38, 94), 0.25)],
  },

  // A tablet with a sketched curve and a shape on its screen, a stylus
  // standing beside it: drawing and designing on an iPad.
  tablet: {
    fills: [
      outline(circle(46, 32, 8), 0.6),
      outline(box(82, 10, 92, 72), 0.7),
      outline(poly([82, 72, 92, 72, 87, 88]), 1),
    ],
    strokes: [
      frame(6, 6, 72, 94),
      frame(12, 12, 66, 88),
      cubic({ x: 20, y: 78 }, { x: 26, y: 46 }, { x: 46, y: 84 }, { x: 58, y: 52 }),
    ],
    tones: [region(box(12, 12, 66, 88), 0.12)],
  },

  // A lumpy, densely shaded surface with a clean quad grid bending over
  // it: rebuilding a dense scan or sculpt as tidy, low-poly topology.
  retopo: {
    fills: [],
    strokes: [
      closeLoop(
        poly([20, 22, 40, 10, 62, 14, 82, 24, 90, 46, 84, 70, 66, 88, 42, 90, 20, 80, 10, 58, 12, 36]),
      ),
      cubic({ x: 14, y: 34 }, { x: 36, y: 24 }, { x: 64, y: 24 }, { x: 86, y: 34 }),
      cubic({ x: 10, y: 52 }, { x: 36, y: 44 }, { x: 64, y: 44 }, { x: 90, y: 52 }),
      cubic({ x: 14, y: 72 }, { x: 36, y: 64 }, { x: 64, y: 64 }, { x: 86, y: 72 }),
      cubic({ x: 32, y: 14 }, { x: 24, y: 38 }, { x: 24, y: 64 }, { x: 32, y: 88 }),
      cubic({ x: 52, y: 12 }, { x: 46, y: 38 }, { x: 46, y: 64 }, { x: 52, y: 90 }),
      cubic({ x: 72, y: 18 }, { x: 66, y: 40 }, { x: 66, y: 64 }, { x: 72, y: 84 }),
    ],
    tones: [
      region(poly([20, 22, 40, 10, 62, 14, 82, 24, 90, 46, 84, 70, 66, 88, 42, 90, 20, 80, 10, 58, 12, 36]), 0.3),
      region(circle(62, 60, 20), 0.25),
    ],
    strokeTone: 0.7,
  },

  // Two photo frames side by side, a check under the left one and a cross
  // under the shaded right one: culling a shoot into keepers and rejects.
  cull: {
    fills: [
      outline(poly([10, 50, 22, 30, 30, 40, 34, 34, 42, 50]), 0.7),
      outline(circle(76, 30, 6), 0.5),
    ],
    strokes: [
      frame(6, 12, 46, 54),
      frame(54, 12, 94, 54),
      poly([12, 76, 22, 88, 40, 64]),
      poly([62, 66, 86, 90]),
      poly([86, 66, 62, 90]),
    ],
    tones: [region(box(54, 12, 94, 54), 0.3)],
    strokeTone: 0.8,
  },

  // A two-by-two set of line icons (a circle, a sparkle, a house, and a
  // speech bubble), all drawn as strokes: an editable vector icon set.
  iconset: {
    fills: [],
    strokes: [
      ring(28, 28, 16),
      closeLoop(star4(72, 28, 18, 6)),
      closeLoop(poly([12, 62, 28, 48, 44, 62, 44, 88, 12, 88])),
      closeLoop(poly([56, 52, 90, 52, 90, 78, 70, 78, 60, 88, 62, 78, 56, 78])),
    ],
    tones: [region(box(16, 66, 40, 88), 0.15)],
    strokeTone: 0.8,
  },

  // Three animation frames in a row with a ball rising and falling across
  // them, and a looping arrow underneath carrying the last frame back to
  // the first: a short animated loop, like a generated GIF.
  flipbook: {
    fills: [
      dot(16, 44, 5),
      dot(50, 30, 5),
      dot(84, 44, 5),
      outline(poly([10, 72, 22, 72, 16, 62]), 0.9),
    ],
    strokes: [
      frame(4, 16, 28, 54),
      frame(38, 16, 62, 54),
      frame(72, 16, 96, 54),
      cubic({ x: 84, y: 64 }, { x: 84, y: 96 }, { x: 16, y: 96 }, { x: 16, y: 72 }),
    ],
    tones: [region(box(38, 16, 62, 54), 0.15)],
    strokeTone: 0.8,
  },

  // A toggle switch in its off position (knob pushed to the left, track
  // left light), with a small AI sparkle above it: the setting designers
  // go looking for to turn an AI prompt off.
  offswitch: {
    fills: [dot(32, 62, 12), outline(star4(74, 22, 14, 4), 0.6)],
    strokes: [
      closeLoop([
        ...Array.from({ length: 13 }, (_, i) => {
          const a = Math.PI / 2 + (i / 12) * Math.PI;
          return { x: 32 + Math.cos(a) * 20, y: 62 + Math.sin(a) * 20 };
        }),
        ...Array.from({ length: 13 }, (_, i) => {
          const a = -Math.PI / 2 + (i / 12) * Math.PI;
          return { x: 68 + Math.cos(a) * 20, y: 62 + Math.sin(a) * 20 };
        }),
      ]),
    ],
    tones: [],
    strokeTone: 0.9,
  },

  // A content library as a 2x2 grid of tiles: three solid, creator-made
  // tiles and one faded tile carrying an AI sparkle, turned down: choosing
  // to see less AI-generated content.
  humanpick: {
    fills: [
      outline(box(8, 8, 44, 44), 0.85),
      outline(box(56, 8, 92, 44), 0.85),
      outline(box(8, 56, 44, 92), 0.85),
      outline(star4(74, 74, 13, 4), 0.35),
    ],
    strokes: [frame(56, 56, 92, 92)],
    tones: [],
    strokeTone: 0.35,
  },

  // A video frame holding the same pose twice, dark original on the left
  // and a pale replacement on the right, under a swap arrow: recasting the
  // person in existing footage.
  recast: {
    fills: [
      outline(circle(32, 44, 7), 0.85),
      outline(poly([22, 56, 42, 56, 46, 80, 18, 80]), 0.85),
      outline(circle(68, 44, 7), 0.3),
      outline(poly([58, 56, 78, 56, 82, 80, 54, 80]), 0.3),
    ],
    strokes: [
      frame(6, 26, 94, 88),
      cubic({ x: 30, y: 18 }, { x: 40, y: 4 }, { x: 60, y: 4 }, { x: 70, y: 18 }, 20),
      poly([63, 15, 70, 18, 71, 10]),
    ],
    tones: [],
  },

  // A video frame with a play button and two subtitle bars along the
  // bottom, plus a small AI sparkle: an agent captioning and dubbing clips.
  subtitles: {
    fills: [
      outline(poly([43, 30, 43, 50, 61, 40]), 0.9),
      outline(box(21, 60, 79, 65), 0.85),
      outline(box(31, 72, 69, 77), 0.85),
      outline(star4(90, 10, 8, 2.5), 0.6),
    ],
    strokes: [frame(8, 20, 92, 88)],
    tones: [region(box(8, 20, 92, 88), 0.12)],
    strokeTone: 0.8,
  },

  // A video frame with a play button above a duration slider, its knob
  // pushed out to the far end of the track: a longer AI video clip.
  cliplength: {
    fills: [outline(poly([42, 26, 42, 50, 62, 38]), 0.9), outline(box(10, 81, 80, 87), 0.6), outline(circle(84, 84, 7), 0.95)],
    strokes: [frame(8, 8, 92, 68)],
    tones: [region(box(8, 8, 92, 68), 0.12)],
    strokeTone: 0.8,
  },

  // A head and shoulders with loose strands of hair flying off to each
  // side and one standing up on top: a clean hair selection.
  hairmask: {
    fills: [outline(circle(50, 44, 15), 0.85), outline(poly([24, 92, 30, 70, 70, 70, 76, 92]), 0.85)],
    strokes: [
      cubic({ x: 40, y: 32 }, { x: 30, y: 18 }, { x: 20, y: 24 }, { x: 10, y: 14 }, 20),
      cubic({ x: 37, y: 42 }, { x: 26, y: 40 }, { x: 18, y: 50 }, { x: 8, y: 46 }, 20),
      cubic({ x: 60, y: 32 }, { x: 70, y: 18 }, { x: 80, y: 24 }, { x: 90, y: 14 }, 20),
      cubic({ x: 63, y: 42 }, { x: 74, y: 40 }, { x: 82, y: 50 }, { x: 92, y: 46 }, 20),
      cubic({ x: 50, y: 29 }, { x: 52, y: 18 }, { x: 46, y: 12 }, { x: 50, y: 4 }, 16),
    ],
    tones: [],
    strokeTone: 0.95,
  },

  // One big canvas holding four kinds of work at once: a vector curve with
  // anchor points, a small shaded cube, a play button, and a photo with a
  // mountain: raster, vector, motion, and 3D on a single canvas.
  onecanvas: {
    fills: [
      outline(box(13, 23, 19, 29), 0.95),
      outline(box(38, 15, 44, 21), 0.95),
      outline(poly([60, 16, 60, 40, 80, 28]), 0.9),
      outline(poly([58, 86, 70, 66, 78, 76, 82, 70, 88, 86]), 0.85),
    ],
    strokes: [
      frame(4, 4, 96, 96),
      cubic({ x: 16, y: 26 }, { x: 22, y: 6 }, { x: 34, y: 38 }, { x: 41, y: 18 }, 20),
      poly([28, 52, 40, 59, 40, 81, 28, 88, 16, 81, 16, 59, 28, 52]),
      poly([28, 66, 40, 59]),
      poly([28, 66, 16, 59]),
      poly([28, 66, 28, 88]),
      frame(54, 56, 92, 90),
    ],
    tones: [region(poly([16, 59, 28, 66, 28, 88, 16, 81]), 0.4), region(poly([28, 66, 40, 59, 40, 81, 28, 88]), 0.75)],
    strokeTone: 0.9,
  },

  // The same sunset photo three times, each a step darker and moodier, over
  // a style slider with its knob partway along: one prompt-based edit turned
  // into an adjustable range of looks.
  stylerange: {
    fills: [
      outline(wedge(18, 46, 0, 7, Math.PI, 2 * Math.PI), 0.9),
      outline(wedge(50, 46, 0, 7, Math.PI, 2 * Math.PI), 0.9),
      outline(wedge(82, 46, 0, 7, Math.PI, 2 * Math.PI), 0.9),
      outline(box(8, 79, 92, 83), 0.5),
      outline(circle(50, 81, 7), 0.95),
    ],
    strokes: [
      frame(6, 24, 30, 62),
      frame(38, 24, 62, 62),
      frame(70, 24, 94, 62),
      poly([6, 47, 30, 47]),
      poly([38, 47, 62, 47]),
      poly([70, 47, 94, 47]),
    ],
    tones: [region(box(6, 24, 30, 62), 0.1), region(box(38, 24, 62, 62), 0.35), region(box(70, 24, 94, 62), 0.6)],
    strokeTone: 0.85,
  },

  // Three film frames in a row, each with a dashed square around a shaded
  // blob that drifts across them: a mask tracked through a shot.
  maskfollow: {
    fills: [],
    strokes: [
      frame(6, 30, 32, 70),
      frame(37, 30, 63, 70),
      frame(68, 30, 94, 70),
      poly([11, 38, 11, 42]), poly([11, 46, 11, 50]), poly([27, 38, 27, 42]), poly([27, 46, 27, 50]),
      poly([42, 44, 42, 48]), poly([42, 52, 42, 56]), poly([58, 44, 58, 48]), poly([58, 52, 58, 56]),
      poly([73, 50, 73, 54]), poly([73, 58, 73, 62]), poly([89, 50, 89, 54]), poly([89, 58, 89, 62]),
    ],
    tones: [region(circle(19, 44, 4), 0.85), region(circle(50, 50, 4), 0.85), region(circle(81, 56, 4), 0.85)],
  },

  // A photo frame holding a shaded object with a selection outline hugging
  // it, and a mouse pointer clicking it: select an object with one click.
  clickpick: {
    fills: [],
    strokes: [
      frame(6, 12, 94, 88),
      closeLoop(ellipse(44, 52, 24, 20)),
      poly([68, 56, 68, 82, 74, 76, 79, 87, 83, 85, 78, 74, 86, 74, 68, 56]),
    ],
    tones: [region(ellipse(44, 52, 16, 12), 0.6), region(box(6, 76, 94, 88), 0.15)],
  },

  // A monitor holding stacked layers, linked by a dashed line to a small
  // speech bubble: an outside agent working in a local app's files.
  deskagent: {
    fills: [],
    strokes: [
      frame(8, 38, 62, 80),
      poly([35, 80, 35, 90]),
      poly([22, 90, 48, 90]),
      frame(14, 44, 40, 56),
      frame(22, 52, 48, 64),
      frame(30, 60, 56, 72),
      poly([64, 59, 68, 59]), poly([72, 59, 76, 59]),
      frame(72, 12, 94, 32),
      poly([78, 32, 78, 59]),
    ],
    tones: [region(box(30, 60, 56, 72), 0.5), region(box(72, 12, 94, 32), 0.2)],
  },

  // A flat card outline with a tilted copy in perspective in front of it,
  // and an axis line through the middle: rotating a layer in 3D.
  tilt3d: {
    fills: [],
    strokes: [
      poly([14, 28, 14, 74, 40, 74, 40, 28, 14, 28]),
      poly([46, 22, 90, 10, 90, 90, 46, 78, 46, 22]),
      poly([68, 4, 68, 96]),
    ],
    tones: [region(poly([46, 22, 90, 10, 90, 90, 46, 78]), 0.45)],
  },

  // A patch of skin with three blemish dots, one of them ringed by a
  // retouch brush circle: one-tap blemish removal.
  blemishfix: {
    fills: [dot(30, 36, 3), dot(70, 30, 3), dot(62, 68, 3.4)],
    strokes: [frame(8, 10, 92, 90), closeLoop(circle(62, 68, 12, 24))],
    tones: [region(box(8, 10, 92, 90), 0.12)],
  },

  // A page of text lines with a round check badge beside its lower corner:
  // a document scanned for problems before export.
  doccheck: {
    fills: [],
    strokes: [frame(6, 6, 54, 94), closeLoop(circle(78, 74, 15, 28)), poly([70, 74, 76, 81, 87, 66])],
    tones: [
      region(box(6, 6, 54, 94), 0.1),
      region(box(14, 16, 46, 24), 0.65),
      region(box(14, 34, 46, 40), 0.5),
      region(box(14, 50, 40, 56), 0.5),
      region(box(14, 66, 46, 72), 0.5),
      region(box(14, 82, 34, 88), 0.5),
    ],
  },

  // A square design with a headline bar and a logo dot, an arrow, and the
  // same design re-laid out as a tall story and a wide banner: one design
  // resized into a set of formats.
  resizeset: {
    fills: [
      { points: box(10, 36, 32, 42), kind: 'solid', tone: 0.9 },
      { points: box(64, 14, 74, 19), kind: 'solid', tone: 0.9 },
      { points: box(65, 75, 81, 80), kind: 'solid', tone: 0.9 },
      { points: circle(21, 54, 4, 20), kind: 'solid', tone: 0.85 },
      { points: circle(69, 46, 4, 20), kind: 'solid', tone: 0.85 },
      { points: circle(88, 80, 4, 20), kind: 'solid', tone: 0.85 },
      { points: box(42, 45, 50, 49), kind: 'solid', tone: 0.9 },
      { points: poly([49, 40, 56, 47, 49, 54]), kind: 'solid', tone: 0.9 },
    ],
    strokes: [
      frame(4, 30, 38, 64),
      frame(60, 6, 78, 58),
      frame(60, 68, 96, 92),
    ],
    tones: [
      region(box(4, 30, 38, 64), 0.15),
      region(box(60, 6, 78, 58), 0.12),
      region(box(60, 68, 96, 92), 0.12),
    ],
  },

  // A wide 16:9 frame with a tall 9:16 crop window shaded around a person
  // off to one side: reframing a horizontal shot for vertical.
  reframe: {
    fills: [outline(circle(66, 38, 5, 20), 0.9), outline(poly([56, 72, 58, 52, 74, 52, 76, 72]), 0.85)],
    strokes: [frame(4, 20, 96, 72), frame(52, 20, 80, 72), poly([14, 46, 34, 46]), poly([28, 40, 34, 46, 28, 52])],
    tones: [region(box(4, 20, 96, 72), 0.08), region(box(52, 20, 80, 72), 0.25)],
  },

  // Six image tiles in a 3x2 grid, one shaded as the pick, above a prompt
  // bar: one prompt producing several options to choose from.
  sixup: {
    fills: [],
    strokes: [
      frame(6, 6, 30, 34), frame(38, 6, 62, 34), frame(70, 6, 94, 34),
      frame(6, 44, 30, 72), frame(38, 44, 62, 72), frame(70, 44, 94, 72),
      frame(6, 82, 94, 96),
    ],
    tones: [
      region(box(38, 44, 62, 72), 0.6),
      region(box(6, 82, 94, 96), 0.15),
    ],
  },

  // A loose cloud of overlapping soft ellipses of different sizes, with a
  // few outlined, building up a rough shape: a Gaussian splat scan.
  splats: {
    fills: [],
    strokes: [
      closeLoop(ellipse(34, 40, 18, 11)),
      closeLoop(ellipse(64, 58, 22, 13)),
      closeLoop(ellipse(76, 24, 10, 15)),
    ],
    tones: [
      region(ellipse(34, 40, 18, 11), 0.35),
      region(ellipse(64, 58, 22, 13), 0.35),
      region(ellipse(76, 24, 10, 15), 0.3),
      region(ellipse(50, 30, 12, 8), 0.3),
      region(ellipse(30, 70, 14, 9), 0.3),
      region(ellipse(52, 82, 10, 6), 0.25),
      region(ellipse(16, 52, 6, 10), 0.25),
      region(ellipse(88, 74, 6, 8), 0.25),
    ],
  },

  // A small spreadsheet on the left with an arrow pointing to three stacked
  // artboards on the right: an assistant turning data rows into artboards.
  rowboards: {
    fills: [],
    strokes: [
      frame(4, 22, 36, 78),
      poly([4, 36, 36, 36]), poly([4, 50, 36, 50]), poly([4, 64, 36, 64]),
      poly([16, 22, 16, 78]),
      poly([44, 50, 56, 50]), poly([50, 44, 56, 50, 50, 56]),
      frame(64, 4, 96, 26), frame(64, 39, 96, 61), frame(64, 74, 96, 96),
    ],
    tones: [
      region(box(4, 22, 36, 36), 0.45),
      region(box(64, 4, 96, 26), 0.35),
      region(box(64, 39, 96, 61), 0.35),
      region(box(64, 74, 96, 96), 0.35),
    ],
  },

  // A component card with a shaded button inside, measured by redline
  // dimension lines across the top and down the right side, with end ticks:
  // inspecting a design's specs for developer handoff.
  redline: {
    fills: [],
    strokes: [
      frame(8, 30, 72, 92),
      frame(18, 66, 62, 82),
      poly([8, 18, 72, 18]), poly([8, 10, 8, 24]), poly([72, 10, 72, 24]),
      poly([88, 30, 88, 92]), poly([82, 30, 94, 30]), poly([82, 92, 94, 92]),
    ],
    tones: [
      region(box(8, 30, 72, 92), 0.12),
      region(box(18, 40, 54, 48), 0.45),
      region(box(18, 66, 62, 82), 0.6),
    ],
  },

  // An isometric cube with a speech bubble above it holding a checkmark,
  // linked by a dashed tail: an assistant waiting for approval before it
  // changes a 3D scene.
  allowcube: {
    fills: [],
    strokes: [
      poly([32, 46, 54, 58, 54, 84, 32, 96, 10, 84, 10, 58, 32, 46]),
      poly([32, 70, 54, 58]),
      poly([32, 70, 10, 58]),
      poly([32, 70, 32, 96]),
      frame(56, 6, 94, 36),
      poly([64, 21, 72, 30, 87, 12]),
      poly([62, 40, 58, 46]), poly([55, 51, 52, 56]),
    ],
    tones: [
      region(poly([32, 46, 54, 58, 32, 70, 10, 58]), 0.14),
      region(poly([10, 58, 32, 70, 32, 96, 10, 84]), 0.45),
      region(poly([32, 70, 54, 58, 54, 84, 32, 96]), 0.78),
    ],
  },

  // A name tag on a string: a luggage-style label with a punched hole and
  // three lines of writing, for giving layers real names.
  nametag: {
    fills: [outline(poly([34, 22, 94, 22, 94, 78, 34, 78, 14, 50]), 0.06), dot(28, 50, 4.5)],
    strokes: [
      poly([44, 36, 84, 36]),
      poly([44, 50, 76, 50]),
      poly([44, 64, 82, 64]),
      cubic({ x: 26, y: 50 }, { x: 10, y: 34 }, { x: 14, y: 14 }, { x: 4, y: 4 }),
    ],
    tones: [],
  },

  // A cluster of sticky notes, an arrow, and a slide on an easel stand:
  // an agent turning a whiteboard into a presentation deck.
  boardtodeck: {
    fills: [
      outline(box(2, 26, 16, 40), 0.35),
      outline(box(22, 26, 36, 40), 0.7),
      outline(box(2, 48, 16, 62), 0.9),
      outline(box(22, 48, 36, 62), 0.5),
      outline(poly([50, 36, 60, 44, 50, 52]), 1),
      outline(frame(66, 20, 98, 64), 0.06),
    ],
    strokes: [
      poly([40, 44, 52, 44]),
      poly([71, 29, 91, 29]),
      poly([71, 40, 93, 40]),
      poly([71, 50, 87, 50]),
      poly([82, 64, 82, 74]),
      poly([82, 74, 72, 92]),
      poly([82, 74, 92, 92]),
    ],
    tones: [],
  },

  // A manga page: a wide top panel holding a speech bubble, two middle
  // panels split by a slanted gutter, and a wide bottom panel: a multi-panel
  // comic page generated from one prompt.
  mangapage: {
    fills: [outline(ellipse(60, 19, 16, 8), 0.95)],
    strokes: [
      frame(10, 4, 90, 34),
      poly([10, 42, 52, 42, 42, 66, 10, 66, 10, 42]),
      poly([60, 42, 90, 42, 90, 66, 50, 66, 60, 42]),
      frame(10, 74, 90, 96),
      poly([50, 26, 40, 31]),
    ],
    tones: [
      region(box(10, 4, 90, 34), 0.12),
      region(poly([10, 42, 52, 42, 42, 66, 10, 66]), 0.6),
      region(poly([60, 42, 90, 42, 90, 66, 50, 66]), 0.35),
      region(box(10, 74, 90, 96), 0.75),
    ],
  },

  // A framed reference picture of a figure on the left, an arrow, and a
  // dense wireframe sphere on the right with one side shaded: one concept
  // image turned into a high-poly, textured 3D model.
  imagetomesh: {
    fills: [outline(circle(21, 40, 6, 16), 0.9), outline(poly([11, 66, 15, 52, 27, 52, 31, 66]), 0.8)],
    strokes: [
      frame(4, 26, 38, 74),
      poly([42, 50, 54, 50]),
      poly([49, 45, 55, 50, 49, 55]),
      ring(76, 50, 20),
      closeLoop(ellipse(76, 50, 20, 7)),
      closeLoop(ellipse(76, 50, 20, 15)),
      closeLoop(ellipse(76, 50, 7, 20)),
      closeLoop(ellipse(76, 50, 14, 20)),
      poly([76, 30, 76, 70]),
    ],
    tones: [region(box(4, 26, 38, 74), 0.12), region(poly([76, 30, 90, 36, 96, 50, 90, 64, 76, 70]), 0.55)],
  },

  // Three identical buttons stacked: the top label fits, the middle label
  // runs past the button's right edge, and the bottom one is mirrored, its
  // label aligned right with an arrow pointing left: testing a layout for
  // longer translations and right-to-left languages.
  textgrow: {
    fills: [
      outline(box(14, 12, 44, 22), 0.95),
      outline(box(14, 44, 86, 54), 0.95),
      outline(box(36, 76, 62, 86), 0.95),
    ],
    strokes: [
      frame(6, 6, 70, 28),
      frame(6, 38, 70, 60),
      frame(6, 70, 70, 92),
      poly([22, 81, 12, 81]),
      poly([16, 76, 11, 81, 16, 86]),
    ],
    tones: [region(box(70, 38, 96, 60), 0.25)],
  },

  // A web page with a header bar, hero block, and text lines, a teardrop
  // comment pin pointing at it from the upper right, and a small
  // four-point spark below the pin: a review comment an agent applies.
  commentpin: {
    fills: [
      outline(poly([68, 44, 67, 24, 70, 14, 77, 8, 86, 8, 93, 14, 94, 24, 89, 32, 80, 37]), 0.85),
      outline(star4(84, 68, 11, 3), 0.9),
    ],
    strokes: [
      frame(6, 18, 58, 94),
      poly([6, 28, 58, 28]),
      poly([14, 70, 50, 70]),
      poly([14, 78, 44, 78]),
      poly([14, 86, 36, 86]),
    ],
    tones: [region(box(14, 36, 50, 60), 0.4)],
  },
  // A chat app window: a header bar, a column of chat bubbles on the left,
  // and a design canvas on the right holding a shape, with two teammates'
  // pointer arrows on it: a live, shared design file opened inside a chat.
  sharedcanvas: {
    fills: [
      outline(box(10, 28, 28, 38), 0.3),
      outline(box(10, 46, 28, 56), 0.45),
      outline(box(10, 64, 28, 74), 0.3),
      outline(box(44, 34, 66, 50), 0.55),
      { points: poly([72, 54, 72, 78, 78, 72, 84, 82, 88, 80, 82, 70, 90, 70]), kind: 'solid' as const, tone: 0.9 },
      { points: poly([48, 62, 48, 78, 52, 74, 56, 82, 59, 80, 55, 72, 61, 72]), kind: 'solid' as const, tone: 0.65 },
    ],
    strokes: [frame(4, 8, 96, 92), poly([4, 18, 96, 18]), frame(36, 26, 92, 86)],
    tones: [],
  },

  // A forum post: a headline block, two lines of text, a short label line,
  // and a row of four round badges shaded from light to dark: a self-reported
  // AI-usage score shown on a shared add-on.
  aibadges: {
    fills: [
      outline(circle(20, 74, 6), 0.25),
      outline(circle(40, 74, 6), 0.4),
      outline(circle(60, 74, 6), 0.65),
      outline(circle(80, 74, 6), 0.9),
    ],
    strokes: [frame(6, 8, 94, 92), poly([16, 38, 84, 38]), poly([16, 46, 72, 46]), poly([16, 58, 36, 58])],
    tones: [region(box(16, 16, 70, 28), 0.5)],
  },

  // A video player with a play button and a scrub bar, and a curved arrow
  // leading down to a design artboard holding two layout blocks: a video
  // clip handed to the design agent as a visual reference.
  videoref: {
    fills: [
      outline(poly([26, 15, 26, 37, 44, 26]), 0.9),
      outline(circle(22, 54, 3.5), 0.85),
      outline(box(48, 74, 88, 80), 0.5),
      outline(box(48, 86, 72, 90), 0.35),
    ],
    strokes: [
      frame(6, 6, 60, 46),
      poly([6, 54, 60, 54]),
      cubic({ x: 66, y: 24 }, { x: 82, y: 24 }, { x: 86, y: 38 }, { x: 82, y: 54 }),
      poly([76, 48, 82, 56, 88, 48]),
      frame(40, 66, 96, 96),
    ],
    tones: [],
  },

  // A tall capital H built only from short horizontal bands, like rows of
  // text: the letters of a page lining up to draw a bigger letter. The art
  // system drawing itself.
  rowletter: {
    fills: [
      ...[8, 16, 24, 32, 56, 64, 72, 80].flatMap((y) => [
        { points: box(16, y, 36, y + 6), kind: 'solid' as const, tone: 1 },
        { points: box(64, y, 84, y + 6), kind: 'solid' as const, tone: 1 },
      ]),
      { points: box(16, 40, 84, 46), kind: 'solid' as const, tone: 1 },
      { points: box(16, 48, 84, 54), kind: 'solid' as const, tone: 1 },
      { points: box(16, 88, 36, 94), kind: 'solid' as const, tone: 0.7 },
      { points: box(64, 88, 76, 94), kind: 'solid' as const, tone: 0.7 },
    ],
    strokes: [],
    tones: [],
  },
  // A packed moving box with its two top flaps folded open and a taped
  // seam down the front, and an arrow beside it pointing on to the next
  // place: projects moving house to a new home.
  movebox: {
    fills: [
      outline(box(8, 46, 62, 92), 0.35),
      outline(poly([8, 46, 2, 30, 28, 30, 35, 46]), 0.3),
      outline(poly([35, 46, 42, 30, 68, 30, 62, 46]), 0.3),
      outline(poly([72, 62, 84, 62, 84, 54, 98, 69, 84, 84, 84, 76, 72, 76]), 0.9),
    ],
    strokes: [poly([35, 46, 35, 92]), poly([16, 82, 28, 82])],
    tones: [],
  },
  // A video frame showing a hill and a sun, with four audio lanes stacked
  // under it: two long ambience beds and two short effect blips, the
  // layered tracks Premiere's Generate Soundscape lays under a clip.
  soundbed: {
    fills: [
      { points: circle(70, 22, 6), kind: 'solid', tone: 0.8 },
      outline(box(10, 58, 90, 64), 0.45),
      outline(box(10, 70, 90, 76), 0.3),
      outline(box(22, 82, 36, 88), 0.7),
      outline(box(60, 82, 74, 88), 0.7),
      outline(box(42, 92, 52, 98), 0.7),
    ],
    strokes: [frame(10, 6, 90, 46), cubic({ x: 10, y: 40 }, { x: 30, y: 22 }, { x: 50, y: 24 }, { x: 90, y: 40 })],
    tones: [region(poly([10, 40, 30, 30, 50, 28, 70, 32, 90, 40, 90, 46, 10, 46]), 0.3)],
  },
  // One skill page at the top, its lines branching down to three separate
  // project windows: a single set of instructions shared across every
  // project in a workspace.
  sharedskill: {
    fills: [
      outline(poly([34, 4, 60, 4, 68, 12, 68, 36, 34, 36]), 0.35),
      outline(frame(4, 66, 30, 92), 0.2),
      outline(frame(37, 66, 63, 92), 0.2),
      outline(frame(70, 66, 96, 92), 0.2),
    ],
    strokes: [
      poly([40, 14, 56, 14]),
      poly([40, 21, 62, 21]),
      poly([40, 28, 58, 28]),
      poly([51, 36, 51, 50]),
      poly([17, 50, 83, 50]),
      poly([17, 50, 17, 66]),
      poly([50, 50, 50, 66]),
      poly([83, 50, 83, 66]),
      poly([4, 73, 30, 73]),
      poly([37, 73, 63, 73]),
      poly([70, 73, 96, 73]),
    ],
    tones: [],
  },
  // Five small separate agents along the top, their lines converging on one
  // large agent below: many single-task helpers merged into a single one.
  oneagent: {
    fills: [
      outline(circle(10, 10, 6), 0.25),
      outline(circle(30, 10, 6), 0.25),
      outline(circle(50, 10, 6), 0.25),
      outline(circle(70, 10, 6), 0.25),
      outline(circle(90, 10, 6), 0.25),
      outline(circle(50, 74, 22), 0.3),
      { points: star4(50, 74, 14, 4), kind: 'solid' as const, tone: 0.85 },
    ],
    strokes: [
      poly([10, 16, 50, 52]),
      poly([30, 16, 50, 52]),
      poly([50, 16, 50, 52]),
      poly([70, 16, 50, 52]),
      poly([90, 16, 50, 52]),
    ],
    tones: [],
  },
  // A flat picture on the left (a sun, a hill, and a caption bar), an
  // arrow, then the same picture pulled apart into three separate layers
  // on the right: background, object, and text.
  imagesplit: {
    fills: [
      { points: circle(26, 40, 5, 20), kind: 'solid', tone: 0.85 },
      { points: box(8, 60, 30, 65), kind: 'solid', tone: 0.9 },
      { points: circle(77, 51, 7, 20), kind: 'solid', tone: 0.85 },
      { points: box(64, 82, 90, 88), kind: 'solid', tone: 0.9 },
      { points: box(40, 48, 47, 52), kind: 'solid', tone: 0.9 },
      { points: poly([46, 44, 52, 50, 46, 56]), kind: 'solid', tone: 0.9 },
    ],
    strokes: [frame(4, 28, 36, 72), frame(58, 4, 96, 30), frame(58, 38, 96, 64), frame(58, 72, 96, 96)],
    tones: [
      region(poly([4, 56, 14, 46, 24, 54, 36, 44, 36, 72, 4, 72]), 0.45),
      region(poly([58, 24, 70, 14, 82, 22, 96, 12, 96, 30, 58, 30]), 0.45),
    ],
  },
  // Two phone screens side by side, a button on the first wired by a
  // curved, arrowed connector to the second: a prototype interaction
  // linking one frame to the next.
  protowire: {
    fills: [
      { points: box(10, 66, 32, 74), kind: 'solid', tone: 0.9 },
      { points: box(68, 26, 90, 32), kind: 'solid', tone: 0.85 },
      outline(poly([62, 6, 70, 12, 62, 16]), 0.9),
    ],
    strokes: [
      frame(4, 18, 38, 92),
      frame(62, 18, 96, 92),
      poly([10, 30, 30, 30]),
      poly([10, 40, 26, 40]),
      poly([68, 44, 88, 44]),
      poly([68, 54, 84, 54]),
      cubic({ x: 32, y: 70 }, { x: 52, y: 60 }, { x: 44, y: 10 }, { x: 66, y: 11 }),
    ],
    tones: [region(box(4, 18, 38, 92), 0.12), region(box(62, 18, 96, 92), 0.12)],
  },
  // A picture forming above a prompt bar, with a text cursor blinking in
  // the bar: an image that renders live as you type the prompt.
  livepreview: {
    fills: [
      { points: circle(66, 22, 6, 20), kind: 'solid', tone: 0.85 },
      { points: box(70, 76, 73, 90), kind: 'solid', tone: 1 },
    ],
    strokes: [frame(14, 6, 86, 60), frame(6, 72, 94, 94), poly([14, 83, 34, 83]), poly([42, 83, 62, 83])],
    tones: [
      region(poly([14, 50, 30, 34, 44, 46, 60, 30, 86, 52, 86, 60, 14, 60]), 0.5),
      region(box(14, 6, 86, 60), 0.1),
    ],
  },
  // A light at the top left, a ray that bounces off the floor and then off
  // a shaded sphere toward the viewer, and the sphere's soft shadow: path
  // tracing, light followed bounce by bounce.
  pathtrace: {
    fills: [
      { points: star4(16, 14, 11, 3.5), kind: 'solid', tone: 1 },
      { points: circle(68, 50, 17), kind: 'solid', tone: 0.85 },
      { points: ellipse(70, 74, 20, 4, 24), kind: 'solid', tone: 0.55 },
    ],
    strokes: [poly([4, 80, 96, 80]), poly([22, 22, 40, 80, 54, 42, 92, 14])],
    tones: [region(circle(62, 44, 8), 0.2)],
  },
  // A winding ivy stem across the middle with leaves along it, reaching out
  // to three small app windows, each holding a stack of layers: one agent
  // growing through the apps you already use, leaving its work in layers.
  ivyvine: {
    fills: [
      { points: ivyLeaf(14, 62, 10), kind: 'solid', tone: 0.85 },
      { points: ivyLeaf(36, 42, 10), kind: 'solid', tone: 0.85 },
      { points: ivyLeaf(64, 60, 10), kind: 'solid', tone: 0.85 },
      { points: ivyLeaf(88, 42, 10), kind: 'solid', tone: 0.85 },
      { points: box(10, 14, 26, 18), kind: 'solid', tone: 0.6 },
      { points: box(10, 22, 26, 26), kind: 'solid', tone: 0.4 },
      { points: box(42, 80, 58, 84), kind: 'solid', tone: 0.6 },
      { points: box(42, 88, 58, 92), kind: 'solid', tone: 0.4 },
      { points: box(74, 14, 90, 18), kind: 'solid', tone: 0.6 },
      { points: box(74, 22, 90, 26), kind: 'solid', tone: 0.4 },
    ],
    strokes: [
      cubic({ x: 2, y: 54 }, { x: 26, y: 30 }, { x: 34, y: 72 }, { x: 50, y: 50 }),
      cubic({ x: 50, y: 50 }, { x: 66, y: 28 }, { x: 74, y: 72 }, { x: 98, y: 48 }),
      frame(4, 6, 32, 32),
      frame(36, 72, 64, 98),
      frame(68, 6, 96, 32),
      poly([20, 32, 22, 46]),
      poly([50, 50, 50, 72]),
      poly([82, 32, 80, 46]),
    ],
    tones: [],
  },
  // A six-blade lens aperture seen head-on: each blade edge runs on from a
  // side of the hexagonal opening out to the lens ring, so the blades
  // pinwheel around an empty center. Alternate blades are shaded lighter
  // and darker so each one reads on its own.
  aperture: (() => {
    const R = 44;
    const r = 20;
    const at = (a: number, rad: number) => ({ x: 50 + Math.cos(a) * rad, y: 50 + Math.sin(a) * rad });
    const angle = (i: number) => ((i % 6) * Math.PI) / 3 - Math.PI / 2;
    const hex = (i: number) => at(angle(i), r);
    // Where the line from hex(i) through hex(i + 1) meets the lens ring.
    const edgeEnd = (i: number) => {
      const a = hex(i);
      const b = hex(i + 1);
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      const d = { x: (b.x - a.x) / len, y: (b.y - a.y) / len };
      const o = { x: b.x - 50, y: b.y - 50 };
      const dot = o.x * d.x + o.y * d.y;
      const t = -dot + Math.sqrt(dot * dot - (o.x * o.x + o.y * o.y - R * R));
      return { x: b.x + d.x * t, y: b.y + d.y * t };
    };
    const ringAngle = (p: Pt) => Math.atan2(p.y - 50, p.x - 50);
    const blades = Array.from({ length: 6 }, (_, i) => {
      const p0 = edgeEnd(i);
      const p1 = edgeEnd(i + 1);
      const a0 = ringAngle(p0);
      let a1 = ringAngle(p1);
      if (a1 < a0) a1 += Math.PI * 2;
      const arc = Array.from({ length: 9 }, (_, k) => at(a0 + ((a1 - a0) * k) / 8, R));
      return region([hex(i + 1), ...arc, hex(i + 2)], i % 2 ? 0.28 : 0.95);
    });
    return {
      fills: [],
      strokes: [
        ring(50, 50, R),
        ...Array.from({ length: 6 }, (_, i) => [hex(i), edgeEnd(i)]),
      ],
      tones: blades,
      strokeTone: 0.9,
    };
  })(),

  // One comment bubble with its tail at the lower left and a large @ sign
  // centered inside it: tagging the agent in a comment thread so it acts on
  // the discussion.
  atthread: (() => {
    const cx = 50;
    const cy = 42;
    const R = 23;
    const deg = Math.PI / 180;
    // The @'s outer stroke starts at the lower right, runs up and over the
    // top, round the left and bottom, and stops short of where it began.
    const outer = Array.from({ length: 41 }, (_, k) => {
      const a = (20 - (300 * k) / 40) * deg;
      return { x: cx + R * Math.cos(a), y: cy + R * Math.sin(a) };
    });
    const start = outer[0];
    return {
      fills: [],
      strokes: [
        closeLoop(poly([8, 8, 92, 8, 92, 76, 42, 76, 24, 94, 28, 76, 8, 76])),
        ring(cx - 2, cy, 9),
        poly([cx + 7, cy - 10, cx + 7, cy + 5]),
        cubic({ x: cx + 7, y: cy + 5 }, { x: cx + 8, y: cy + 14 }, { x: start.x - 4, y: start.y + 6 }, start),
        outer,
      ],
      tones: [region(circle(cx, cy, R + 2), 0.12)],
      strokeTone: 1,
    };
  })(),

  // A preferences row: an empty, unchecked checkbox beside a solid label
  // line, with a greyed-out AI sparkle above the label: the "Enable
  // generative AI features" setting switched off.
  uncheckai: {
    fills: [
      outline(box(50, 52, 94, 64), 0.95),
      outline(star4(72, 24, 17, 4.5), 0.28),
    ],
    strokes: [frame(6, 42, 40, 76)],
    tones: [],
    strokeTone: 1,
  },

  // Three chat bubbles stacked on the left, a straight arrow, and an open
  // design frame on the right with one solid shape inside: a team chat
  // thread handed to the agent, which acts on it in a file.
  chattocanvas: (() => {
    const bubble = (y: number) =>
      closeLoop(poly([4, y, 36, y, 36, y + 14, 14, y + 14, 8, y + 20, 9, y + 14, 4, y + 14]));
    return {
      fills: [outline(box(72, 32, 88, 56), 0.95)],
      strokes: [
        bubble(8),
        bubble(36),
        bubble(64),
        poly([44, 46, 58, 46]),
        poly([53, 41, 58, 46, 53, 51]),
        frame(64, 16, 96, 72),
      ],
      tones: [],
      strokeTone: 1,
    };
  })(),

  // A search bar with a magnifying glass above a grid of six video
  // thumbnails: five drawn as empty outlines and one shaded solid as the
  // match. Premiere's Search panel finding a shot by describing it.
  shotsearch: {
    fills: [outline(box(38, 38, 62, 60), 0.95)],
    strokes: [
      frame(6, 6, 94, 26),
      ring(17, 16, 6),
      poly([21, 20, 27, 26]),
      poly([34, 16, 74, 16]),
      ...[
        [6, 38],
        [70, 38],
        [6, 70],
        [38, 70],
        [70, 70],
      ].map(([x, y]) => frame(x, y, x + 24, y + 22)),
    ],
    tones: [],
    strokeTone: 1,
  },
  // A small, faint draft frame with an arrow leading to a large, solid final
  // frame with a play triangle: a cheap low-res take, then the full render.
  draftfinal: {
    fills: [],
    strokes: [
      frame(4, 8, 36, 30),
      frame(28, 46, 96, 90),
      poly([16, 40, 16, 68, 20, 68]),
      poly([13, 61, 20, 68, 13, 75]),
    ],
    tones: [
      region(box(4, 8, 36, 30), 0.25),
      region([...box(28, 46, 96, 90), { x: 28, y: 46 }, ...poly([54, 57, 54, 79, 74, 68, 54, 57])], 0.95),
    ],
  },
  // A 3D printer: a gantry frame with a nozzle over a solid, stepped
  // object on the print bed.
  printbed: {
    fills: [],
    strokes: [
      poly([8, 88, 8, 8, 92, 8, 92, 88]),
      poly([8, 24, 40, 24]),
      poly([60, 24, 92, 24]),
    ],
    tones: [
      region(poly([40, 16, 60, 16, 60, 32, 53, 40, 47, 40, 40, 32]), 0.95),
      region(poly([40, 48, 60, 48, 60, 57, 68, 57, 68, 66, 76, 66, 76, 78, 24, 78, 24, 66, 32, 66, 32, 57, 40, 57]), 0.95),
      region(box(2, 88, 98, 95), 0.95),
    ],
  },

  // The same landscape twice: on the left it's broken into a few big square
  // blocks with gaps between them, then it's smooth on the right.
  blocktosmooth: {
    fills: [],
    strokes: [frame(2, 14, 46, 86), frame(54, 14, 98, 86)],
    tones: [
      region(box(31, 23, 40, 33), 0.95),
      region(box(19.5, 53, 28.5, 65), 0.95),
      region(box(8, 68, 17, 80), 0.95),
      region(box(19.5, 68, 28.5, 80), 0.95),
      region(box(31, 68, 40, 80), 0.95),
      region(circle(87, 29, 6), 0.95),
      region(poly([60, 80, 60, 66, 76, 42, 92, 66, 92, 80]), 0.95),
    ],
  },
  // A ball's arc between two keyframes: solid at each end, faint in-between
  // positions along the curve, and a timeline with a diamond under each key.
  inbetween: {
    fills: [],
    strokes: [
      ring(29, 34, 7),
      ring(50, 20, 7),
      ring(71, 34, 7),
      poly([12, 86, 88, 86]),
      poly([29, 82, 29, 90]),
      poly([50, 82, 50, 90]),
      poly([71, 82, 71, 90]),
    ],
    tones: [
      region(circle(12, 58, 10), 0.95),
      region(circle(88, 58, 10), 0.95),
      region(circle(29, 34, 7), 0.25),
      region(circle(50, 20, 7), 0.25),
      region(circle(71, 34, 7), 0.25),
      region(poly([12, 77, 20, 86, 12, 95, 4, 86]), 0.95),
      region(poly([88, 77, 96, 86, 88, 95, 80, 86]), 0.95),
    ],
  },

  // A small film frame beside one twice its size, centered on the same line,
  // each with a play triangle: doubling a clip's resolution. Only the large
  // frame has sprocket holes, since they turn to clutter at the small size.
  clipdouble: {
    fills: [
      outline(poly([11, 43, 11, 57, 21, 50]), 0.95),
      outline(poly([58, 36, 58, 64, 80, 50]), 0.95),
      ...[42, 55, 68, 81].flatMap((x) => [
        { points: box(x, 11, x + 7, 18), kind: 'solid' as const, tone: 1 },
        { points: box(x, 82, x + 7, 89), kind: 'solid' as const, tone: 1 },
      ]),
    ],
    strokes: [frame(1, 29, 29, 71), poly([1, 38, 29, 38]), poly([1, 62, 29, 62]), frame(38, 6, 98, 94), poly([38, 24, 98, 24]), poly([38, 76, 98, 76])],
    tones: [],
  },
  // A pair of glasses seen from the front, joined by a bridge: diagonal
  // glare across the left lens, the right lens clear.
  glasses: {
    fills: [],
    strokes: [],
    tones: [
      region(poly([0, 33, 40, 33, 42, 37, 40, 58, 34, 68, 12, 68, 4, 62, 0, 45, 0, 33, 6, 39, 6, 45, 9, 58, 14, 62, 30, 62, 34, 55, 36, 41, 35, 39, 6, 39]), 0.95),
      region(poly([100, 33, 60, 33, 58, 37, 60, 58, 66, 68, 88, 68, 96, 62, 100, 45, 100, 33, 94, 39, 94, 45, 91, 58, 86, 62, 70, 62, 66, 55, 64, 41, 65, 39, 94, 39]), 0.95),
      region(poly([41, 38, 59, 38, 59, 44, 41, 44]), 0.95),
      region(poly([20, 43, 28, 43, 18, 58, 12, 56]), 0.95),
    ],
  },

  // Two audio tracks stacked, each with the same three sharp hits fading
  // out, lined up one above the other: a generated sound timed to an
  // existing one.
  audiosync: {
    fills: [4, 38, 72].flatMap((x, i) => {
      const h = [21, 13, 21][i];
      const hit = (y: number) => poly([x, y - h, x + 5, y - h * 0.45, x + 13, y - h * 0.2, x + 25, y, x + 13, y + h * 0.2, x + 5, y + h * 0.45, x, y + h]);
      return [outline(hit(22), 0.95), outline(hit(78), 0.55)];
    }),
    strokes: [],
    tones: [],
  },
  // A page of rules, one marked with a check and one with a cross, and a
  // pencil over its corner: editing a design system's dos and don'ts.
  rulesedit: {
    fills: [
      outline(poly([92, 34, 100, 42, 70, 78, 62, 70]), 0.95),
      outline(poly([59, 74, 66, 81, 54, 88]), 0.95),
    ],
    strokes: [
      poly([54, 96, 4, 96, 4, 4, 74, 4, 74, 44]),
      poly([12, 26, 18, 33, 29, 17]),
      poly([13, 48, 27, 64]),
      poly([27, 48, 13, 64]),
    ],
    tones: [region(box(37, 20, 64, 29), 0.6), region(box(37, 52, 58, 60), 0.6)],
  },
  // A canvas inside a frame, faintly shaded all over, with one small solid
  // patch and a brush touching it: everything the AI can see, and the one
  // part it's allowed to repaint.
  contextarea: {
    fills: [
      outline(box(22, 36, 54, 66), 0.95),
      outline(poly([90, 4, 98, 12, 76, 38, 67, 29]), 0.95),
      outline(poly([64, 33, 72, 41, 58, 48]), 0.95),
    ],
    strokes: [poly([74, 14, 4, 14, 4, 90, 94, 90, 94, 28])],
    tones: [region(box(4, 14, 62, 27), 0.26), region(box(4, 27, 13, 75), 0.26), region(box(4, 75, 94, 90), 0.26), region(box(72, 52, 94, 75), 0.26)],
  },
  // A picture (sun and hills) inside a trim frame, with a dark band of extra
  // artwork around it and crop marks at the corners: bleed added past the
  // trim line.
  bleededge: {
    fills: [
      ...[box(12, 12, 88, 22), box(12, 78, 88, 88), box(12, 20, 22, 80), box(78, 20, 88, 80)].map((points) => ({
        points,
        kind: 'solid' as const,
        tone: 0.95,
      })),
      outline(circle(62, 41, 6), 0.95),
      outline(poly([31, 69, 45, 45, 54, 59, 59, 53, 69, 69]), 0.95),
    ],
    strokes: [
      poly([22, 0, 22, 8]), poly([78, 0, 78, 8]), poly([22, 92, 22, 100]), poly([78, 92, 78, 100]),
      poly([0, 22, 8, 22]), poly([0, 78, 8, 78]), poly([92, 22, 100, 22]), poly([92, 78, 100, 78]),
    ],
    tones: [],
  },
  // A browser window split down the middle, lines of code on the left and the
  // laid-out page on the right: one site edited as code or on a canvas.
  codecanvas: {
    fills: [
      outline(box(2, 8, 98, 20), 0.95),
      outline(box(10, 30, 32, 35), 0.95),
      outline(box(18, 43, 42, 48), 0.95),
      outline(box(18, 56, 36, 61), 0.95),
      outline(box(10, 69, 28, 74), 0.95),
      outline(box(58, 30, 90, 56), 0.95),
      outline(box(58, 66, 70, 80), 0.95),
      outline(box(78, 66, 90, 80), 0.95),
    ],
    strokes: [frame(2, 8, 98, 90), poly([50, 20, 50, 90])],
    tones: [],
  },
  // A folded holiday card standing open, a fir tree on its front: a card
  // whose drawing the printer changed.
  treecard: {
    fills: [
      outline(poly([50, 16, 62, 36, 38, 36]), 0.95),
      outline(poly([50, 32, 69, 56, 31, 56]), 0.95),
      outline(poly([50, 50, 76, 78, 24, 78]), 0.95),
      outline(box(45, 78, 55, 88), 0.95),
    ],
    strokes: [frame(12, 4, 84, 96), poly([84, 4, 98, 14, 98, 88, 84, 96])],
    tones: [region(poly([84, 4, 98, 14, 98, 88, 84, 96]), 0.5)],
  },
  // A sheet of paper with one large water drop in the middle: a watermark
  // carried by an image.
  waterdrop: {
    fills: [
      outline(
        [
          ...cubic({ x: 50, y: 18 }, { x: 56, y: 34 }, { x: 74, y: 46 }, { x: 74, y: 62 }, 16),
          ...cubic({ x: 74, y: 62 }, { x: 74, y: 90 }, { x: 26, y: 90 }, { x: 26, y: 62 }, 24),
          ...cubic({ x: 26, y: 62 }, { x: 26, y: 46 }, { x: 44, y: 34 }, { x: 50, y: 18 }, 16),
        ],
        0.95,
      ),
    ],
    strokes: [frame(8, 2, 92, 98)],
    tones: [],
    strokeTone: 1,
  },
  // A phone with a head-and-shoulders portrait on screen and a slider under
  // it: retouching a portrait on a phone.
  phoneportrait: {
    fills: [
      outline(circle(50, 30, 12), 0.95),
      outline(poly([28, 68, 31, 54, 40, 48, 60, 48, 69, 54, 72, 68]), 0.95),
      dot(60, 83, 4.5),
    ],
    strokes: [frame(18, 2, 82, 98), poly([28, 83, 72, 83])],
    tones: [],
    strokeTone: 1,
  },
  // A bent leg, thigh to foot, built from solid bands with narrow gaps
  // between them: clean edge loops wrapped around a knee.
  kneeloops: {
    fills: [],
    strokes: [],
    tones: [
      region(poly([20, 8, 32, 13, 23, 35, 10, 31]), 0.95),
      region(poly([35, 14, 47, 19, 39, 40, 27, 36]), 0.95),
      region(poly([51, 20, 62, 25, 54, 45, 43, 41]), 0.95),
      region(poly([65, 24, 75, 30, 79, 44, 57, 46]), 0.95),
      region(poly([55, 50, 79, 48, 77, 57, 54, 58]), 0.95),
      region(poly([54, 62, 76, 61, 72, 69, 52, 69]), 0.95),
      region(poly([51, 73, 71, 73, 74, 77, 90, 79, 94, 87, 50, 87]), 0.95),
    ],
  },
  // Three separate files in a row with a straight arrow from each to the
  // next, the last one solid: an agent moving between design files.
  filehop: {
    fills: [24, 64].map((x) => ({
      points: poly([x, 46, x + 5, 46, x + 5, 37, x + 13, 50, x + 5, 63, x + 5, 54, x, 54]),
      kind: 'solid' as const,
      tone: 0.95,
    })),
    strokes: [frame(0, 26, 19, 74), frame(41, 26, 59, 74)],
    tones: [region(box(81, 26, 100, 74), 0.95)],
    strokeTone: 1,
  },
  // A wide video frame with a hollow, outlined presenter and one solid
  // caption bar under them: an ad that says its performer isn't real.
  aiactor: {
    fills: [],
    strokes: [
      frame(0, 8, 100, 92),
      circle(50, 25, 8.5),
      poly([30, 51, 33, 42, 41, 38, 59, 38, 67, 42, 70, 51, 30, 51]),
    ],
    tones: [region(box(13, 58, 87, 72), 0.95)],
    strokeTone: 1,
  },
  // A measuring jug with a pouring spout and a handle, filled partway, with
  // marks down the side:
  // how much AI went in, not just whether any did.
  measuringcup: {
    fills: [],
    strokes: [
      poly([2, 8, 20, 24, 22, 88, 70, 88, 74, 8, 2, 8]),
      poly([73, 36, 96, 36, 94, 70, 71, 70]),
      poly([46, 19, 73, 19]),
      poly([57, 31, 73, 31]),
    ],
    tones: [region(poly([20.6, 44, 72, 44, 70, 88, 22, 88]), 0.95)],
    strokeTone: 1,
  },
  // A two-pin plug pulled out of its wall socket, its cord trailing off in
  // a curve: generative features disconnected with one setting.
  unplugged: {
    fills: [
      outline(poly([18, 20, 36, 20, 36, 72, 18, 72, 10, 62, 10, 30]), 0.95),
      outline(box(36, 27, 56, 34), 0.95),
      outline(box(36, 58, 56, 65), 0.95),
      outline(box(80, 27, 92, 34), 0.95),
      outline(box(80, 58, 92, 65), 0.95),
    ],
    strokes: [
      frame(68, 10, 104, 82),
      cubic({ x: 10, y: 46 }, { x: -12, y: 46 }, { x: -8, y: 100 }, { x: 40, y: 94 }),
    ],
    tones: [],
    strokeTone: 1,
  },
  // A play button in a video frame above a usage bar that's mostly full,
  // with an outlined chunk beside it: what one more clip will take.
  usagebar: {
    fills: [
      outline(poly([43, 12, 43, 30, 60, 21]), 0.95),
      outline(box(0, 46, 60, 64), 0.95),
    ],
    strokes: [frame(18, 2, 82, 39), frame(68, 46, 100, 64)],
    tones: [],
    strokeTone: 1,
  },
  // An old portrait print with a white border, torn in two from top to
  // bottom: a damaged photo waiting for repair.
  tornphoto: {
    fills: [],
    strokes: [
      closeLoop(poly([54, 4, 4, 4, 4, 96, 44, 96, 50, 80, 42, 66, 52, 50, 44, 34, 52, 18])),
      closeLoop(poly([62, 4, 98, 4, 98, 96, 52, 96, 58, 80, 50, 66, 60, 50, 52, 34, 60, 18])),
    ],
    tones: [
      region(poly([49, 18, 37, 21, 30, 30, 28, 42, 31, 54, 39, 63, 49, 50, 41, 34]), 0.95),
      region(poly([41, 70, 25, 74, 15, 82, 12, 90, 43, 90, 47, 80]), 0.95),
      region(poly([63, 18, 73, 22, 79, 31, 80, 43, 77, 54, 69, 62, 56, 65, 63, 50, 55, 34]), 0.95),
      region(poly([56, 70, 74, 72, 86, 80, 90, 90, 58, 90, 61, 80]), 0.95),
    ],
  },
  // A solid poster with a T-shaped hole in it, and the T standing beside
  // it: lettering lifted out of a flat design as its own layer.
  letterlift: {
    fills: [
      ...[box(2, 6, 54, 24), box(2, 22, 10, 94), box(46, 22, 54, 94), box(2, 38, 20, 94), box(36, 38, 54, 94), box(2, 72, 54, 94)].map(
        (points) => ({ points, kind: 'solid' as const, tone: 0.95 }),
      ),
      outline(poly([62, 24, 98, 24, 98, 38, 88, 38, 88, 72, 72, 72, 72, 38, 62, 38]), 0.95),
    ],
    strokes: [],
    tones: [],
  },

  // A target with its lower-right quarter open and a large pointer cursor
  // reaching in toward the bullseye: hands-on control meeting a described
  // outcome.
  outcometarget: {
    fills: [
      outline(wedge(42, 42, 31, 39, Math.PI * 0.56, Math.PI * 1.94, 40), 0.95),
      outline(wedge(42, 42, 15, 22, Math.PI * 0.6, Math.PI * 1.9, 32), 0.95),
      outline(circle(42, 42, 6), 0.95),
      outline(poly([53, 53, 53, 91, 62, 83, 68, 97, 76, 94, 70, 80, 82, 80]), 0.95),
    ],
    strokes: [],
    tones: [],
    strokeTone: 1,
  },
  // A large counterclockwise arrow around a pair of clock hands, the familiar
  // version-history symbol: rolling a website back to an earlier backup.
  sitebackup: {
    fills: [
      outline(wedge(54, 50, 28, 38, -Math.PI * 0.78, Math.PI * 0.8, 40), 0.95),
      outline(poly([17, 43, 16, 18, 41, 39]), 0.95),
      outline(poly([50, 28, 57, 28, 57, 48, 71, 57, 67, 63, 50, 52]), 0.95),
    ],
    strokes: [],
    tones: [],
    strokeTone: 1,
  },
  // A walking figure built from thick limbs with round joint markers, both
  // feet meeting a floor line: motion captured from video onto a skeleton.
  mocapwalk: {
    fills: [
      outline(circle(53, 14, 8), 0.95),
      ...[
        [51, 30, 48, 54],
        [51, 31, 35, 40],
        [35, 40, 28, 53],
        [51, 31, 66, 42],
        [66, 42, 78, 36],
        [48, 54, 63, 68],
        [63, 68, 69, 88],
        [48, 54, 41, 71],
        [41, 71, 24, 84],
      ].map(([x1, y1, x2, y2]) => {
        const length = Math.hypot(x2 - x1, y2 - y1);
        const nx = (-(y2 - y1) / length) * 2.2;
        const ny = ((x2 - x1) / length) * 2.2;
        return outline(poly([x1 + nx, y1 + ny, x2 + nx, y2 + ny, x2 - nx, y2 - ny, x1 - nx, y1 - ny]), 0.6);
      }),
      ...[
        [51, 30],
        [35, 40],
        [28, 53],
        [66, 42],
        [78, 36],
        [48, 54],
        [63, 68],
        [69, 88],
        [41, 71],
        [24, 84],
      ].map(([x, y]) => outline(circle(x, y, 4), 0.95)),
    ],
    strokes: [poly([8, 95, 92, 95])],
    tones: [],
    strokeTone: 1,
  },
  // A lab flask drawn in outline with a rim at its neck, its lower half
  // filled solid with liquid and two small bubbles rising above it:
  // Adobe Labs, Firefly's corner for experimental, beta tools.
  flask: {
    fills: [outline(poly([29, 62, 71, 62, 86, 90, 14, 90]), 0.95)],
    strokes: [
      closeLoop(poly([42, 12, 42, 38, 14, 90, 86, 90, 58, 38, 58, 12])),
      poly([34, 12, 66, 12]),
      ring(45, 51, 4.5),
      ring(56, 40, 2.5),
    ],
    tones: [],
    strokeTone: 1,
  },
};


const CANVAS_W = 800;
const CANVAS_H = 420;
// Cells keep a monospace character's proportions (3.9 x 7 canvas units). Rows
// are what limit how smoothly a curve can step, so there are plenty of them.
export const GRID_COLS = 206;
export const GRID_ROWS = 60;
const CELL_W = CANVAS_W / GRID_COLS;
const CELL_H = CANVAS_H / GRID_ROWS;

export const HYPERGRAPHY_CANVAS = { width: CANVAS_W, height: CANVAS_H, cellW: CELL_W, cellH: CELL_H };

// How large a motif's 0-100 square is drawn on the canvas.
const MOTIF_SIZE = 380;
// Breathing room between the drawing and its crop marks, in canvas units.
const CROP_PADDING = 18;

// Each cell's darkness is averaged over SAMPLES x SAMPLES points, so curves
// and diagonals come out smooth at any angle instead of stair-stepping.
const SAMPLES = 2;
// Lines are fully dark within STROKE_CORE canvas units of their path, then
// fade to nothing over STROKE_SOFT, so they dissolve into the background.
const STROKE_CORE = 2.8;
const STROKE_SOFT = 5;
// A region's darkness ramps up over this distance in from its edge.
const EDGE_FADE = 16;
// Text shows in runs whose length follows darkness, repeating every
// RUN_PERIOD cells, like typographic halftone. Each row's runs start at a
// pseudo-random offset; a regular stagger lines them up into diagonal
// stripes.
const RUN_PERIOD = 8;
function rowOffset(r: number): number {
  let h = Math.imul(r ^ 0x9e3779b9, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return (h >>> 0) % RUN_PERIOD;
}

export type HgLayerKind = 'detail' | 'words-light' | 'words-mid' | 'words-strong';

export interface HgLayer {
  kind: HgLayerKind;
  rows: string[];
}

export interface HypergraphicArt {
  gradientVariant: GradientVariant;
  layers: HgLayer[];
}

function pointInPolygon(p: Pt, polygon: Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const { x: xi, y: yi } = polygon[i];
    const { x: xj, y: yj } = polygon[j];
    const intersects = yi > p.y !== yj > p.y && p.x < ((xj - xi) * (p.y - yi)) / (yj - yi) + xi;
    if (intersects) inside = !inside;
  }
  return inside;
}

function distToSegment(p: Pt, a: Pt, b: Pt): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  const t = lenSq === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

function distToPolyline(p: Pt, line: Pt[]): number {
  let min = Infinity;
  for (let i = 0; i < line.length - 1; i++) min = Math.min(min, distToSegment(p, line[i], line[i + 1]));
  return min;
}

// Maps a motif from its 0-100 square into a box on the canvas.
function place(motif: Motif, at: Box): Motif {
  const map = (points: Pt[]) => points.map((p) => ({ x: at.x + (p.x * at.size) / 100, y: at.y + (p.y * at.size) / 100 }));
  return {
    ...motif,
    fills: motif.fills.map((f) => ({ ...f, points: map(f.points) })),
    strokes: motif.strokes.map(map),
    tones: motif.tones.map((t) => ({ ...t, points: map(t.points) })),
  };
}

function blankGrid(): string[][] {
  return Array.from({ length: GRID_ROWS }, () => Array<string>(GRID_COLS).fill(' '));
}

function toRows(grid: string[][]): string[] {
  return grid.map((row) => row.join(''));
}

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));
const clampIndex = (x: number, size: number) => clamp(x, 0, size - 1);

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function centroid(points: Pt[]): Pt {
  return {
    x: points.reduce((sum, p) => sum + p.x, 0) / points.length,
    y: points.reduce((sum, p) => sum + p.y, 0) / points.length,
  };
}

// Darkness (0-1) at one point of a placed motif, kept as two parts. Areas
// get their tone, lit from the top left so they have highlights and shadows,
// and fade in from their edges; marks (lines and dots) are dark at their
// core and fade out.
function darknessAt(p: Pt, motif: Motif, at: Box): { area: number; mark: number } {
  const light = 0.7 + (0.6 * (p.x - at.x + (p.y - at.y))) / (2 * at.size);
  let area = 0;
  for (const shape of [...motif.fills.filter((f) => f.kind !== 'dot'), ...motif.tones]) {
    if (!pointInPolygon(p, shape.points)) continue;
    area += shape.tone * (0.3 + 0.7 * smoothstep(0, EDGE_FADE, distToPolyline(p, closeLoop(shape.points))));
  }

  const reach = STROKE_CORE + STROKE_SOFT;
  const strokeTone = motif.strokeTone ?? 1;
  const lines = [...motif.strokes, ...motif.fills.filter((f) => f.kind === 'outline').map((f) => closeLoop(f.points))];
  let mark = 0;
  for (const line of lines) {
    const d = distToPolyline(p, line);
    if (d < reach) mark = Math.max(mark, strokeTone * (1 - smoothstep(STROKE_CORE, reach, d)));
  }
  for (const fill of motif.fills) {
    if (fill.kind !== 'dot') continue;
    const center = centroid(fill.points);
    const radius = Math.hypot(fill.points[0].x - center.x, fill.points[0].y - center.y);
    const d = Math.hypot(p.x - center.x, p.y - center.y);
    mark = Math.max(mark, 1 - smoothstep(radius, radius + STROKE_SOFT, d));
  }

  return { area: Math.min(1, area * light), mark };
}

interface Rect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

// The extent of everything a motif draws, in whatever space its points are in.
function motifBounds(motif: Motif): Rect {
  const points = [...motif.fills.flatMap((f) => f.points), ...motif.strokes.flat(), ...motif.tones.flatMap((t) => t.points)];
  return {
    x0: Math.min(...points.map((p) => p.x)),
    y0: Math.min(...points.map((p) => p.y)),
    x1: Math.max(...points.map((p) => p.x)),
    y1: Math.max(...points.map((p) => p.y)),
  };
}

function rectCells(rect: Rect) {
  return {
    r0: clampIndex(Math.floor(rect.y0 / CELL_H), GRID_ROWS),
    r1: clampIndex(Math.ceil(rect.y1 / CELL_H), GRID_ROWS),
    c0: clampIndex(Math.floor(rect.x0 / CELL_W), GRID_COLS),
    c1: clampIndex(Math.ceil(rect.x1 / CELL_W), GRID_COLS),
  };
}

// Within each run period a cell's threshold rises from the middle outward,
// so darker areas show longer runs of text and lighter ones short
// fragments: spacing, not outlines, does the shading.
function runThreshold(r: number, c: number): number {
  const u = (((c + rowOffset(r)) % RUN_PERIOD) + 0.5) / RUN_PERIOD;
  return Math.abs(2 * u - 1);
}

function renderScene(motif: Motif, at: Box, text: string): HgLayer[] {
  const darkness = Array.from({ length: GRID_ROWS }, () => new Float32Array(GRID_COLS));
  const drawn = motifBounds(motif);
  const reach = STROKE_CORE + STROKE_SOFT + CELL_H;
  const bounds = rectCells({ x0: drawn.x0 - reach, y0: drawn.y0 - reach, x1: drawn.x1 + reach, y1: drawn.y1 + reach });
  for (let r = bounds.r0; r <= bounds.r1; r++) {
    for (let c = bounds.c0; c <= bounds.c1; c++) {
      // Areas are averaged across the cell so their edges fade smoothly.
      // Marks take the cell's darkest point, curved upward, so thin lines
      // stay solid instead of averaging away into a scatter. That contrast
      // between solid lines and sparse areas keeps the shapes legible.
      let area = 0;
      let mark = 0;
      for (let sy = 0; sy < SAMPLES; sy++) {
        for (let sx = 0; sx < SAMPLES; sx++) {
          const p = { x: (c + (sx + 0.5) / SAMPLES) * CELL_W, y: (r + (sy + 0.5) / SAMPLES) * CELL_H };
          const d = darknessAt(p, motif, at);
          area += d.area;
          mark = Math.max(mark, d.mark);
        }
      }
      // Pale areas drop to nothing so highlights are blank paper, as in a
      // typographic portrait; mid and dark areas keep their halftone.
      const shaded = smoothstep(0.1, 0.9, (1.8 * area) / (SAMPLES * SAMPLES));
      darkness[r][c] = Math.max(shaded, 1 - (1 - mark) ** 2);
    }
  }

  // The article's text runs continuously across the whole grid and darkness
  // decides which stretches show, so dark areas read as whole words and
  // light ones as fragments. A space becomes a middle dot so it doesn't
  // punch a hole in a dark run.
  const words = [blankGrid(), blankGrid(), blankGrid()];
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const d = darkness[r][c];
      if (d <= runThreshold(r, c)) continue;
      const char = text[(r * GRID_COLS + c) % text.length];
      words[d < 0.4 ? 0 : d < 0.75 ? 1 : 2][r][c] = /\s/.test(char) ? '·' : char;
    }
  }

  // Faint registration crosses, plus crop marks at the motif's corners, for
  // a quiet technical-drawing texture around the art.
  const detail = blankGrid();
  const occupied = (r: number, c: number) => words.some((w) => w[r][c] !== ' ');
  for (let r = 0; r < GRID_ROWS; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      if (c % 24 === 12 && r % 12 === 6 && !occupied(r, c)) detail[r][c] = '+';
    }
  }
  const { r0, r1, c0, c1 } = rectCells({
    x0: drawn.x0 - CROP_PADDING,
    y0: drawn.y0 - CROP_PADDING,
    x1: drawn.x1 + CROP_PADDING,
    y1: drawn.y1 + CROP_PADDING,
  });
  const crop: [number, number, string][] = [
    [r0, c0, '┌'], [r0, c0 + 1, '─'], [r0 + 1, c0, '│'],
    [r0, c1, '┐'], [r0, c1 - 1, '─'], [r0 + 1, c1, '│'],
    [r1, c0, '└'], [r1, c0 + 1, '─'], [r1 - 1, c0, '│'],
    [r1, c1, '┘'], [r1, c1 - 1, '─'], [r1 - 1, c1, '│'],
  ];
  for (const [r, c, glyph] of crop) if (!occupied(r, c)) detail[r][c] = glyph;

  return [
    { kind: 'detail', rows: toRows(detail) },
    { kind: 'words-light', rows: toRows(words[0]) },
    { kind: 'words-mid', rows: toRows(words[1]) },
    { kind: 'words-strong', rows: toRows(words[2]) },
  ];
}


function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

// mulberry32: small, fast, deterministic PRNG seeded from the hash above.
function createRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Strips Markdown/MDX syntax down to plain prose, to fill the grid with. */
function cleanArticleText(raw: string): string {
  return raw
    .replace(/^---[\s\S]*?---/, '')
    // MDX components (like <Media ... />) and imports are markup, not prose.
    .replace(/^import\s.*$/gm, '')
    .replace(/<[A-Z][^>]*?\/>/g, '')
    .replace(/^#+\s*/gm, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/`{1,3}(.*?)`{1,3}/g, '$1')
    .replace(/\[(.*?)\]\(.*?\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

/** The art's wash colors, without the cost of building the whole composition. */
export function artGradientVariant(slug: string): GradientVariant {
  const random = createRandom(hashString(slug));
  return GRADIENT_VARIANTS[Math.floor(random() * GRADIENT_VARIANTS.length)];
}

export function buildHypergraphicArt(slug: string, articleBody: string, motif: ArtMotif): HypergraphicArt {
  const random = createRandom(hashString(slug));
  const gradientVariant = GRADIENT_VARIANTS[Math.floor(random() * GRADIENT_VARIANTS.length)];
  // Centers what the motif actually draws, not its 0-100 square, since many
  // motifs don't fill their square evenly (the blend is a short, wide strip).
  const drawn = motifBounds(MOTIFS[motif]);
  const scale = MOTIF_SIZE / 100;
  const at: Box = {
    x: CANVAS_W / 2 - ((drawn.x0 + drawn.x1) / 2) * scale,
    y: CANVAS_H / 2 - ((drawn.y0 + drawn.y1) / 2) * scale,
    size: MOTIF_SIZE,
  };
  const layers = renderScene(place(MOTIFS[motif], at), at, cleanArticleText(articleBody) || 'the only');
  return { gradientVariant, layers };
}
