import * as k from "./kit/iso-kit.mjs";
import * as G from "./kit/lathe.mjs";
import {
  FOCAL_LENGTH,
  APERTURE_RADIUS,
  FOCUS,
  VERTEX_Z,
  surfaceZ,
  mirrorNormal,
  mirrorHit,
  SPEC,
} from "./model.mjs";

// ---------------------------------------------------------------------------
// Mechanical dimensions (cm). These are the numbers the reader can read back.
// ---------------------------------------------------------------------------
const RAIL = { z: 20, h: 10, w: 8, x: 74, y: 54 };
const BASE_TOP = RAIL.z + RAIL.h; // 30
const TRUNNION_Z = 171.25;
const FOCUS_Z = FOCUS[2];
const RIM_RING = { z0: 169.5, z1: 173, rIn: 58, rOut: 62.5 };
const HUB_TOP = VERTEX_Z;
const WHEEL_R = 9;
const WHEEL_W = 6;
const PETALS = 12;
const ZONES = [2, 22, 42, APERTURE_RADIUS];
const PETAL_GAP = (0.8 * Math.PI) / 180; // half-gap on each side of a petal, rad
const PETAL_MOVE_RADIAL = 50;
const GROUP_MOVES = { azimuth: 30, yoke: 58, back: 88, mirrors: 108, receiver: 138 };

const TAU = Math.PI * 2;
const tenth = (value) => (Math.round(value * 10) / 10).toFixed(1).replace(/\.0$/, "");
const pathOfPoints = (points, closed = false) => k.pathOf(points, closed);
const unit2 = (x, y) => {
  const length = Math.hypot(x, y) || 1;
  return [x / length, y / length];
};

export function petalMove(index) {
  const angle = (index / PETALS) * TAU;
  return [
    Math.cos(angle) * PETAL_MOVE_RADIAL,
    Math.sin(angle) * PETAL_MOVE_RADIAL,
    GROUP_MOVES.mirrors,
  ];
}

export function fitPoints({ apart = true } = {}) {
  const points = [];
  for (const z of [0, BASE_TOP]) {
    for (const x of [-96, 96]) for (const y of [-60, 60]) points.push([x, y, z]);
  }
  for (let index = 0; index < PETALS; index++) {
    const angle = (index / PETALS) * TAU;
    const move = apart ? petalMove(index) : [0, 0, 0];
    points.push([Math.cos(angle) * 60 + move[0], Math.sin(angle) * 60 + move[1], 174 + move[2]]);
    points.push([Math.cos(angle) * 62 + move[0], Math.sin(angle) * 62 + move[1], 174 + move[2]]);
  }
  for (const angle of [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2]) {
    points.push([Math.cos(angle) * 61, Math.sin(angle) * 61, 174 + (apart ? GROUP_MOVES.back : 0)]);
  }
  points.push([0, 0, 243 + (apart ? GROUP_MOVES.receiver : 0)]);
  if (!apart) {
    for (const { r, theta } of [{ r: 31, theta: Math.PI / 6 }, { r: 31, theta: (Math.PI * 5) / 6 }, { r: 31, theta: (Math.PI * 3) / 2 }, { r: 51, theta: Math.PI / 2 }, { r: 51, theta: (Math.PI * 7) / 6 }, { r: 51, theta: (Math.PI * 11) / 6 }]) {
      points.push([r * Math.cos(theta), r * Math.sin(theta), 304]);
    }
    points.push([0, 0, 304]);
    points.push([61.8 * Math.cos(Math.PI / 4), 61.8 * Math.sin(Math.PI / 4), 184]);
  }
  return points;
}

// ---------------------------------------------------------------------------
// Small shared drawing helpers
// ---------------------------------------------------------------------------
function shadePath(points, tone) {
  const d = pathOfPoints(points.map((point) => k.iso(point, P)), true);
  return tone >= 4
    ? `<path class="iso-top" d="${d}"/>`
    : `<path class="iso-shade" data-shade="${tone}" d="${d}"/>`;
}

function mergeSolids(list) {
  return {
    fill: list.map((item) => item.fill).join(""),
    outline: list.map((item) => item.outline).join(""),
    crease: list.map((item) => item.crease).join(""),
    top: list.map((item) => item.top).join(""),
    shades: [0, 1, 2, 3].map((shade) => list.map((item) => item.shades[shade]).join("")),
    seamless: list.some((item) => item.seamless),
  };
}

function openRing(F, s0, s1, rIn, rOut, { tone = "mid", edge = "hi" } = {}) {
  const profile = [[s0, rIn], [s0, rOut], [s1, rOut], [s1, rIn]];
  const paths = G.lathe(profile, F, P, { fill: "facets" });
  const inner = [
    k.lineSvg(G.circleOf(F, s1, rOut, P), { tone: edge }),
    k.lineSvg(G.circleOf(F, s1, rIn, P), { tone: "lo" }),
    k.lineSvg(G.arcOf(F, s0, rOut, P, { slope: 0 }), { tone: "lo" }),
  ].join("");
  return k.solidSvg(paths, { tone, inner });
}

function line(points, style = {}, closed = false) {
  return k.lineSvg(pathOfPoints(points.map((point) => k.iso(point, P)), closed), style);
}

function normalAtDisk(x, y, z) {
  return [0, 0, 1];
}

function arrowHead(from, to, fraction, size = 4.2) {
  const a = k.iso(from, P);
  const b = k.iso(to, P);
  const at = [a[0] + (b[0] - a[0]) * fraction, a[1] + (b[1] - a[1]) * fraction];
  const [ux, uy] = unit2(b[0] - a[0], b[1] - a[1]);
  const nx = -uy;
  const ny = ux;
  const points = [
    [at[0] + ux * size, at[1] + uy * size],
    [at[0] - ux * size * 0.55 + nx * size * 0.45, at[1] - uy * size * 0.55 + ny * size * 0.45],
    [at[0] - ux * size * 0.55 - nx * size * 0.45, at[1] - uy * size * 0.55 - ny * size * 0.45],
  ];
  return `<path class="ray-head" d="${k.pathOf(points, true)}"/>`;
}

// ---------------------------------------------------------------------------
// Base and undercarriage
// ---------------------------------------------------------------------------
function wheel(cx, cy, { swivel = true, brake = false } = {}) {
  const out = [];
  const F = G.frameAlong([cx, cy, WHEEL_R], [1, 0, 0]);
  // Far fork cheek, then the tyre, then the near cheek.
  const farCheek = G.prismOf(
    G.frameOf([cx - WHEEL_W / 2 - 1.1, cy, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]),
    [[-6.4, 9], [-6.4, 14.5], [-3.5, 18], [3.5, 18], [6.4, 14.5], [6.4, 9]],
    0,
    1.1,
    P,
  );
  const nearCheek = G.prismOf(
    G.frameOf([cx + WHEEL_W / 2, cy, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]),
    [[-6.4, 9], [-6.4, 14.5], [-3.5, 18], [3.5, 18], [6.4, 14.5], [6.4, 9]],
    0,
    1.1,
    P,
  );
  out.push(k.solidSvg(farCheek, { tone: "mid" }));
  out.push(openRing(F, -WHEEL_W / 2, WHEEL_W / 2, 6.1, WHEEL_R, { tone: "lo", edge: "lo" }));
  out.push(k.lineSvg(G.ribsOf(F, -WHEEL_W / 2, WHEEL_W / 2, WHEEL_R, 26, P, { least: 0.08 }), { tone: "faint" }));
  out.push(k.lineSvg(G.circleOf(F, WHEEL_W / 2, WHEEL_R - 1.1, P), { tone: "lo" }));
  const rim = G.disc(-WHEEL_W / 2 + 0.8, WHEEL_W / 2 - 0.8, 6.8, F, P);
  out.push(k.solidSvg(rim, { tone: "mid" }));
  const hub = G.disc(-WHEEL_W / 2 - 0.5, WHEEL_W / 2 + 0.5, 3.1, F, P);
  out.push(k.solidSvg(hub, { tone: "hi" }));
  out.push(k.lineSvg(G.arcOf(F, WHEEL_W / 2 + 0.5, 6.1, P, { slope: 0 }), { tone: "lo" }));
  out.push(k.dotsSvg(G.dotsOf(F, WHEEL_W / 2 + 0.52, 4.4, 5, P, { all: true }), { size: 0.75, tone: "mid" }));
  out.push(k.solidSvg(nearCheek, { tone: "mid" }));
  if (swivel) {
    const housing = k.cylinder(cx, cy, 4.2, 18, 2, P, 28, 0.4);
    out.push(k.solidSvg(housing, { tone: "mid" }));
    out.push(k.lineSvg(k.sideArc(cx, cy, 4.2, 19.1, P, 20), { tone: "lo" }));
    out.push(k.dotsSvg([k.iso([cx, cy, 20], P)], { size: 0.7, tone: "hi" }));
  } else {
    const bracket = k.slabOf({ x: cx - 5, y: cy - 5, w: 10, d: 10, r: 2 }, 18, 2, P, 3, 0.3);
    out.push(k.solidSvg(bracket, { tone: "mid" }));
    out.push(k.dotsSvg([k.iso([cx - 3, cy - 3, 20], P), k.iso([cx + 3, cy + 3, 20], P)], { size: 0.6, tone: "lo" }));
  }
  if (brake) {
    const pedal = k.slabOf({ x: cx - 2.2, y: cy + 6.2, w: 4.4, d: 5.5, r: 1.2 }, 18, 1.2, P, 3, 0.2);
    out.push(k.solidSvg(pedal, { tone: "hi" }));
    out.push(k.lineSvg(k.planOutline({ x: cx - 1.6, y: cy + 6.8, w: 3.2, d: 4.2, r: 0.8 }, 19.2, P, 3), { tone: "lo" }));
  }
  return out.join("");
}

function stabilizer(x) {
  const out = [];
  const y = 0;
  const pad = k.cylinder(x, y, 8.2, 0, 2.2, P, 40, 0.6);
  out.push(k.solidSvg(pad, { tone: "lo" }));
  out.push(k.lineSvg(k.sideArc(x, y, 8.2, 1.1, P, 28), { tone: "faint" }));
  const thread = k.cylinder(x, y, 2.3, 2.2, 17.8, P, 24, 0);
  out.push(k.solidSvg(thread, { tone: "mid" }));
  for (const z of [5, 8, 11, 14, 17]) {
    out.push(k.lineSvg(k.sideArc(x, y, 2.4, z, P, 16), { tone: "lo" }));
  }
  const collar = k.cylinder(x, y, 4.6, 26, 4, P, 32, 0.4);
  out.push(k.solidSvg(collar, { tone: "mid" }));
  out.push(k.lineSvg(k.knurl(x, y, 4.6, 26.3, 29.7, 24, P, 0.25), { tone: "lo" }));
  return out.join("");
}

function base() {
  const out = [];
  const footprint = { x: -96, y: -61, w: 192, d: 122, r: 10 };
  out.push(`<path class="iso-halo" d="${k.haloOf(footprint, -1, 2, P)}"/>`);

  // Casters on the far side, which the frame must cover.
  for (const x of [-58, 58]) out.push(wheel(x, -40, { swivel: true, brake: false }));

  // Main frame.
  out.push(k.solidSvg(k.slabOf({ x: -RAIL.x + RAIL.w, y: -RAIL.y, w: 2 * (RAIL.x - RAIL.w), d: RAIL.w, r: 2 }, RAIL.z, RAIL.h, P, 4, 0.8), { tone: "mid" }));
  for (const x of [-30, 30]) {
    out.push(k.solidSvg(k.slabOf({ x: x - 3, y: -RAIL.y + RAIL.w, w: 6, d: 2 * (RAIL.y - RAIL.w), r: 1 }, RAIL.z, 7, P, 3, 0.2), { tone: "lo" }));
  }
  for (const side of [-1, 1]) {
    const x = side < 0 ? -RAIL.x : RAIL.x - RAIL.w;
    out.push(k.solidSvg(k.slabOf({ x, y: -RAIL.y, w: RAIL.w, d: 2 * RAIL.y, r: 2 }, RAIL.z, RAIL.h, P, 5, 0.8), { tone: "mid" }));
    const screwdots = [];
    for (const y of [-40, -15, 15, 40]) screwdots.push(k.iso([x + RAIL.w / 2, y, BASE_TOP], P));
    out.push(k.dotsSvg(screwdots, { size: 0.65, tone: "mid" }));
  }
  out.push(k.solidSvg(k.slabOf({ x: -RAIL.x + RAIL.w, y: RAIL.y - RAIL.w, w: 2 * (RAIL.x - RAIL.w), d: RAIL.w, r: 2 }, RAIL.z, RAIL.h, P, 4, 0.8), { tone: "mid" }));
  for (const y of [-34, -12, 12, 34]) {
    out.push(k.dotsSvg([k.iso([-30, y, BASE_TOP], P), k.iso([30, y, BASE_TOP], P), k.iso([0, y, BASE_TOP], P)], { size: 0.6, tone: "lo" }));
  }

  // Pedestal flange, anchored to the frame top.
  out.push(k.solidSvg(k.cylinder(0, 0, 18, BASE_TOP, 4, P, 56, 0.8), { tone: "mid" }));
  out.push(k.lineSvg(k.sideArc(0, 0, 18, BASE_TOP + 2, P, 48), { tone: "lo" }));
  const flangeDots = [];
  for (let index = 0; index < 8; index++) {
    const angle = (index / 8) * TAU;
    flangeDots.push(k.iso([Math.cos(angle) * 14, Math.sin(angle) * 14, BASE_TOP + 4], P));
  }
  out.push(k.dotsSvg(flangeDots, { size: 0.75, tone: "mid" }));

  // Fixed mast. The slewing bearing and turntable lift off its top.
  out.push(k.solidSvg(k.cylinder(0, 0, 7, BASE_TOP + 4, 54, P, 48, 0.6), { tone: "mid" }));
  for (const z of [48, 67, 80]) out.push(k.lineSvg(k.sideArc(0, 0, 7, z, P, 30), { tone: "faint" }));
  out.push(k.solidSvg(k.cylinder(0, 0, 9.5, BASE_TOP + 15, 3, P, 48, 0.5), { tone: "hi" }));
  out.push(k.dotsSvg([k.iso([8.4, 0, BASE_TOP + 16.5], P), k.iso([-8.4, 0, BASE_TOP + 16.5], P)], { size: 0.65, tone: "mid" }));

  // Azimuth worm support stays with the base while the drive lifts away.
  out.push(k.solidSvg(k.cylinder(-6, 31, 6.2, BASE_TOP, 3, P, 40, 0.5), { tone: "mid" }));
  out.push(k.solidSvg(k.cylinder(-6, 31, 3.4, BASE_TOP + 3, 49, P, 28, 0), { tone: "mid" }));
  for (const z of [44, 58, 72]) out.push(k.lineSvg(k.sideArc(-6, 31, 3.4, z, P, 18), { tone: "faint" }));
  out.push(k.solidSvg(k.cylinder(-6, 31, 5.6, BASE_TOP + 52, 3, P, 36, 0.5), { tone: "hi" }));
  out.push(k.dotsSvg([k.iso([-8, 33, BASE_TOP + 55], P), k.iso([-4, 29, BASE_TOP + 55], P)], { size: 0.6, tone: "lo" }));

  // Corner clamp plates.
  const corners = [
    { x: -RAIL.x, y: 40, w: 14, d: 14 },
    { x: RAIL.x - 14, y: 40, w: 14, d: 14 },
    { x: -RAIL.x, y: -RAIL.y, w: 14, d: 14 },
    { x: RAIL.x - 14, y: -RAIL.y, w: 14, d: 14 },
  ];
  for (const plan of corners) {
    out.push(k.solidSvg(k.slabOf({ ...plan, r: 2 }, BASE_TOP, 1.3, P, 3, 0.4), { tone: "hi" }));
    out.push(k.lineSvg(k.planOutline(k.insetPlan({ ...plan, r: 2 }, 2.2), BASE_TOP + 1.3, P, 3), { tone: "lo" }));
    const dots = [];
    for (const [dx, dy] of [[3.5, 3.5], [plan.w - 3.5, 3.5], [3.5, plan.d - 3.5], [plan.w - 3.5, plan.d - 3.5]]) {
      dots.push(k.iso([plan.x + dx, plan.y + dy, BASE_TOP + 1.3], P));
    }
    out.push(k.dotsSvg(dots, { size: 0.62, tone: "mid" }));
  }

  // Swing-out outriggers with screw-down stabilisers.
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? -RAIL.x - 18 : RAIL.x;
    out.push(k.solidSvg(k.slabOf({ x: x0, y: -5, w: 18, d: 10, r: 2 }, RAIL.z, 6, P, 4, 0.4), { tone: "mid" }));
    out.push(k.lineSvg(k.planOutline(k.insetPlan({ x: x0, y: -5, w: 18, d: 10, r: 2 }, 2), RAIL.z + 6, P, 3), { tone: "lo" }));
    out.push(stabilizer(side * 84));
  }

  // Near casters, drawn after the frame so they sit in front of the rail.
  out.push(wheel(-58, 40, { swivel: true, brake: true }));
  out.push(wheel(58, 40, { swivel: true, brake: true }));

  // Identification plate on the near rail.
  const plate = { x: -45, y: 47.7, w: 25, d: 4.8, r: 1 };
  out.push(k.solidSvg(k.slabOf(plate, BASE_TOP, 0.7, P, 3, 0.2), { tone: "hi" }));
  out.push(k.lineSvg(k.planOutline(k.insetPlan(plate, 1.1), BASE_TOP + 0.7, P, 3), { tone: "lo" }));
  out.push(k.dotsSvg([k.iso([plate.x + 2.4, 50.1, BASE_TOP + 0.7], P), k.iso([plate.x + plate.w - 2.4, 50.1, BASE_TOP + 0.7], P)], { size: 0.48, tone: "mid" }));
  out.push(k.faceTextSvg(k.topMatrix([plate.x + plate.w / 2, 50.05], BASE_TOP + 0.78, P, "x"), "S-1200", { size: 2.5, tone: "mid", anchor: "middle" }));
  return out.join("");
}

// ---------------------------------------------------------------------------
// Azimuth drive and mast
// ---------------------------------------------------------------------------
const FZ = G.frameOf([0, 0, 0], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
const FX = G.frameOf([0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
const FY = G.frameOf([0, 0, 0], [0, 1, 0], [1, 0, 0], [0, 0, 1]);

function handwheel(cx, cy, cz, axis, radius) {
  const out = [];
  const F = G.frameAlong([cx, cy, cz], axis);
  out.push(k.solidSvg(G.ringBand(-1.5, 1.5, radius - 2.1, radius, F, P), { tone: "mid" }));
  out.push(k.lineSvg(G.arcOf(F, 1.5, radius - 0.4, P, { slope: 0 }), { tone: "lo" }));
  out.push(k.solidSvg(G.disc(-1.8, 1.8, 3.4, F, P), { tone: "hi" }));
  out.push(k.lineSvg(G.circleOf(F, 1.8, 2.1, P, 28), { tone: "lo" }));
  // Two crossing spokes are solid bars, not wire lines.
  out.push(k.solidSvg(G.prismOf(F, [[-radius + 2.2, -1.1], [radius - 2.2, -1.1], [radius - 2.2, 1.1], [-radius + 2.2, 1.1]], -1.0, 1.0, P), { tone: "mid" }));
  out.push(k.solidSvg(G.prismOf(F, [[-1.1, -radius + 2.2], [1.1, -radius + 2.2], [1.1, radius - 2.2], [-1.1, radius - 2.2]], -1.0, 1.0, P), { tone: "mid" }));
  out.push(k.dotsSvg(G.dotsOf(F, 1.82, 2.4, 4, P, { all: true }), { size: 0.6, tone: "mid" }));
  return out.join("");
}

function wormThread(F, s0, s1, radius, turns = 3) {
  const paths = [];
  for (let phase = 0; phase < 2; phase++) {
    const points = [];
    const total = turns * TAU;
    for (let index = 0; index <= total * 8; index++) {
      const angle = (index / (total * 8)) * total + phase * Math.PI;
      const s = s0 + (s1 - s0) * (index / (total * 8));
      points.push(G.pointOf(F, s, radius * Math.cos(angle), radius * Math.sin(angle)));
    }
    paths.push(k.pathOf(points.map((point) => k.iso(point, P))));
  }
  return k.lineSvg(paths.join(""), { tone: "lo" });
}

function azimuth() {
  const out = [];
  // Slewing bearing, gear ring and turntable.
  out.push(openRing(FZ, 88, 94, 7, 24, { tone: "lo" }));
  out.push(k.lineSvg(G.arcOf(FZ, 91, 24, P, { slope: 0 }), { tone: "lo" }));
  out.push(openRing(FZ, 88, 91, 23, 27, { tone: "mid" }));
  out.push(k.lineSvg(G.ribsOf(FZ, 88, 91, 27, 48, P, { least: 0.04 }), { tone: "lo" }));
  out.push(k.solidSvg(k.cylinder(0, 0, 27, 94, 4, P, 80, 0.8), { tone: "mid" }));
  out.push(k.lineSvg(k.sideArc(0, 0, 27, 95, P, 64), { tone: "lo" }));
  out.push(k.lineSvg(k.planOutline({ x: -27, y: -27, w: 54, d: 54, r: 27 }, 98, P, 56), { tone: "lo" }));
  const ticks = k.radialTicks(0, 0, 26.2, 36, 6, 98.1, [0.8, 2.2], P);
  out.push(k.lineSvg(ticks.minor, { tone: "lo" }));
  out.push(k.lineSvg(ticks.major, { tone: "mid" }));

  // Worm shaft, threaded surface, pillow block and handwheel.
  const wormF = G.frameAlong([-6, 31, 90], [1, 0, 0]);
  out.push(k.solidSvg(G.disc(-6, 24, 4, wormF, P), { tone: "hi" }));
  out.push(wormThread(wormF, 0, 30, 4.05, 4));
  // The pillow block is painted after the worm, so its bore hides the thread start.
  out.push(k.solidSvg(k.slabOf({ x: -12, y: 25, w: 10, d: 12, r: 2 }, BASE_TOP + 55, 9, P, 4, 0.5), { tone: "mid" }));
  out.push(k.lineSvg(k.planOutline({ x: -12, y: 25, w: 10, d: 12, r: 2 }, BASE_TOP + 64, P, 4), { tone: "lo" }));
  out.push(k.lineSvg(k.sideSeam({ x: -12, y: 25, w: 10, d: 12, r: 2 }, BASE_TOP + 59.5, P, 4), { tone: "faint" }));
  out.push(handwheel(25, 31, 90, [1, 0, 0], 10.5));
  out.push(k.dotsSvg([k.iso([-9, 28, BASE_TOP + 55], P), k.iso([-9, 34, BASE_TOP + 55], P), k.iso([-5, 28, BASE_TOP + 55], P), k.iso([-5, 34, BASE_TOP + 55], P)], { size: 0.7, tone: "mid" }));

  // Locking lever on the turntable rim.
  out.push(k.solidSvg(k.slabOf({ x: 16, y: 15, w: 10, d: 10, r: 2 }, 98, 4, P, 4, 0.4), { tone: "mid" }));
  out.push(k.solidSvg(k.cylinder(21, 20, 1.8, 102, 11, P, 24, 0), { tone: "hi" }));
  out.push(k.solidSvg(k.cylinder(21, 20, 3.1, 111, 3.6, P, 28, 0.4), { tone: "mid" }));
  out.push(k.lineSvg(k.knurl(21, 20, 3.1, 111.4, 114.2, 18, P, 0.2), { tone: "lo" }));
  return out.join("");
}

// ---------------------------------------------------------------------------
// Yoke and altitude quadrant
// ---------------------------------------------------------------------------
function quadrant() {
  const x0 = 73.5;
  const thickness = 2.4;
  const center = { y: 0, z: TRUNNION_Z };
  const bar = [];
  const steps = 20;
  const alphaMin = (-66 * Math.PI) / 180;
  const alphaMax = (66 * Math.PI) / 180;
  const outerR = 52;
  const innerR = 44;
  for (let index = 0; index <= steps; index++) {
    const alpha = alphaMin + ((alphaMax - alphaMin) * index) / steps;
    bar.push([outerR * Math.sin(alpha), TRUNNION_Z - outerR * Math.cos(alpha)]);
  }
  for (let index = steps; index >= 0; index--) {
    const alpha = alphaMin + ((alphaMax - alphaMin) * index) / steps;
    bar.push([innerR * Math.sin(alpha), TRUNNION_Z - innerR * Math.cos(alpha)]);
  }
  const pieces = [];
  const frame = G.frameOf([x0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
  pieces.push(G.prismOf(frame, bar, 0, thickness, P));
  pieces.push(G.disc(x0, x0 + thickness, 9, G.frameAlong([0, 0, TRUNNION_Z], [1, 0, 0]), P));
  for (const alpha of [-66, -33, 0, 33, 66]) {
    const angle = (alpha * Math.PI) / 180;
    const [dx, dz] = [Math.sin(angle), -Math.cos(angle)];
    const [px, pz] = [Math.cos(angle), Math.sin(angle)];
    const r0 = 9;
    const r1 = 44;
    const half = 2.6;
    const poly = [
      [r0 * dx - half * px, TRUNNION_Z + r0 * dz - half * pz],
      [r1 * dx - half * px, TRUNNION_Z + r1 * dz - half * pz],
      [r1 * dx + half * px, TRUNNION_Z + r1 * dz + half * pz],
      [r0 * dx + half * px, TRUNNION_Z + r0 * dz + half * pz],
    ];
    pieces.push(G.prismOf(frame, poly, 0, thickness, P));
  }
  const out = [k.solidSvg(mergeSolids(pieces), { tone: "mid" })];
  // The scale is engraved across the outer bar, so every tick runs edge to edge.
  const tickMinor = [];
  const tickMajor = [];
  for (let alpha = -65; alpha <= 65; alpha += 5) {
    const angle = (alpha * Math.PI) / 180;
    const points = [
      [x0 + thickness + 0.02, innerR * Math.sin(angle), TRUNNION_Z - innerR * Math.cos(angle)],
      [x0 + thickness + 0.02, outerR * Math.sin(angle), TRUNNION_Z - outerR * Math.cos(angle)],
    ];
    (alpha % 15 === 0 ? tickMajor : tickMinor).push(pathOfPoints(points.map((point) => k.iso(point, P))));
  }
  out.push(k.lineSvg(tickMinor.join(""), { tone: "lo" }));
  out.push(k.lineSvg(tickMajor.join(""), { tone: "mid" }));
  const arcPath = [];
  for (let index = 0; index <= 40; index++) {
    const alpha = alphaMin + ((alphaMax - alphaMin) * index) / 40;
    arcPath.push([x0 + thickness, outerR * Math.sin(alpha), TRUNNION_Z - outerR * Math.cos(alpha)]);
  }
  out.push(k.lineSvg(pathOfPoints(arcPath.map((point) => k.iso(point, P))), { tone: "hi" }));
  const innerArc = [];
  for (let index = 0; index <= 40; index++) {
    const alpha = alphaMin + ((alphaMax - alphaMin) * index) / 40;
    innerArc.push([x0 + thickness, innerR * Math.sin(alpha), TRUNNION_Z - innerR * Math.cos(alpha)]);
  }
  out.push(k.lineSvg(pathOfPoints(innerArc.map((point) => k.iso(point, P))), { tone: "mid" }));
  // Clamp knob at the bottom of the quadrant.
  out.push(k.solidSvg(G.disc(x0 + thickness, x0 + thickness + 5.5, 3.8, G.frameAlong([0, 0, TRUNNION_Z - 52], [1, 0, 0]), P), { tone: "hi" }));
  return out.join("");
}

function yoke() {
  const out = [];
  // Crossbar on the turntable.
  out.push(k.solidSvg(k.slabOf({ x: -71.5, y: -7, w: 143, d: 14, r: 3 }, 98, 8, P, 5, 0.8), { tone: "mid" }));
  out.push(k.lineSvg(k.planOutline(k.insetPlan({ x: -71.5, y: -7, w: 143, d: 14, r: 3 }, 3), 106, P, 4), { tone: "lo" }));
  for (const x of [-58, -30, 0, 30, 58]) out.push(k.dotsSvg([k.iso([x, -4, 106], P), k.iso([x, 4, 106], P)], { size: 0.62, tone: "mid" }));

  const plateShape = [[-22, 98], [22, 98], [22, 150], [12, 180], [-12, 180], [-22, 150]];
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? -71.5 : 68.5;
    const plate = G.prismOf(FX, plateShape, x0, x0 + 3, P);
    out.push(k.solidSvg(plate, { tone: "mid" }));
    const faceX = x0 + 3.02;
    // Recessed lightening pocket on the face that looks toward the viewer.
    const pocket = G.circleOf(G.frameAlong([faceX, 0, 133], [1, 0, 0]), 0, 9.2, P);
    out.push(`<path class="iso-fill" d="${pocket}"/>`);
    out.push(k.lineSvg(pocket, { tone: "lo" }));
    out.push(k.lineSvg(G.circleOf(G.frameAlong([faceX + 0.02, 0, 133], [1, 0, 0]), 0, 8.0, P), { tone: "faint" }));
    const bolt = [];
    for (const y of [-14, 14]) for (const z of [113, 151]) {
      bolt.push(k.iso([faceX, y, z], P));
    }
    out.push(k.dotsSvg(bolt, { size: 0.75, tone: "mid" }));
    if (side < 0) {
      const boss = G.disc(faceX - 0.02, faceX + 2.0, 8.2, G.frameAlong([0, 0, TRUNNION_Z], [1, 0, 0]), P);
      out.push(k.solidSvg(boss, { tone: "hi" }));
      out.push(k.dotsSvg(G.dotsOf(G.frameAlong([0, 0, TRUNNION_Z], [1, 0, 0]), faceX + 2.02, 6.2, 6, P, { all: true }), { size: 0.6, tone: "mid" }));
    }
    // Bearing cap over the trunnion.
    const cap = G.disc(side < 0 ? x0 - 2.2 : x0 + 3, side < 0 ? x0 : x0 + 5.2, 7.6, G.frameAlong([0, 0, TRUNNION_Z], [1, 0, 0]), P);
    out.push(k.solidSvg(cap, { tone: "hi" }));
    out.push(k.dotsSvg(G.dotsOf(G.frameAlong([0, 0, TRUNNION_Z], [1, 0, 0]), side < 0 ? x0 - 2.2 : x0 + 5.2, 5.4, 6, P, { all: true }), { size: 0.62, tone: "mid" }));
  }

  // Trunnion pins from the dish rim into the bearings.
  for (const side of [-1, 1]) {
    const pin = G.disc(side < 0 ? -71 : 63, side < 0 ? -63 : 71, 4.2, G.frameAlong([0, 0, TRUNNION_Z], [1, 0, 0]), P);
    out.push(k.solidSvg(pin, { tone: "hi" }));
  }
  out.push(quadrant());
  return out.join("");
}

// ---------------------------------------------------------------------------
// Dish back: hub, radial ribs, stiffening hoops, rim ring, aiming tube
// ---------------------------------------------------------------------------
function ribPath(side, theta) {
  const pieces = [];
  const radii = [13, 20, 27, 34, 41, 48, 54, 60];
  for (let index = 0; index < radii.length - 1; index++) {
    const r0 = radii[index];
    const r1 = radii[index + 1];
    const point = (r) => [r * Math.cos(theta), r * Math.sin(theta), surfaceZ(r) - 5.4];
    const p0 = point(r0);
    const p1 = point(r1);
    const axis = G.unit3(G.sub3(p1, p0));
    const tangent = [-Math.sin(theta), Math.cos(theta), 0];
    const up = G.unit3(G.cross3(axis, tangent));
    const length = G.len3(G.sub3(p1, p0));
    const frame = G.frameOf(p0, axis, tangent, up);
    const cross = [[-1.55, -3.3], [1.55, -3.3], [1.55, 3.3], [-1.55, 3.3]];
    pieces.push(G.prismOf(frame, cross, 0, length, P));
  }
  return k.solidSvg(mergeSolids(pieces), { tone: "mid" });
}

function dishBack() {
  const out = [];
  out.push(k.solidSvg(k.cylinder(0, 0, 14, 147, 12, P, 56, 0.8), { tone: "mid" }));
  out.push(k.lineSvg(k.sideArc(0, 0, 14, 153, P, 40), { tone: "lo" }));
  out.push(k.lineSvg(k.ring(0, 0, 12.4, HUB_TOP - 0.2, P, 44), { tone: "lo" }));
  out.push(k.dotsSvg(k.pointsAt(Array.from({ length: 8 }, (_, index) => {
    const angle = (index / 8) * TAU + Math.PI / 8;
    return [Math.cos(angle) * 10.6, Math.sin(angle) * 10.6, HUB_TOP - 0.15];
  }), P), { size: 0.65, tone: "mid" }));

  for (let index = 0; index < 8; index++) out.push(ribPath(index, (index / 8) * TAU + Math.PI / 8));

  // Stiffening hoops under the reflector.
  for (const hoop of [{ r: 34, z: 160.2 }, { r: 52, z: 166.7 }]) {
    out.push(openRing(FZ, hoop.z, hoop.z + 2.3, hoop.r - 2.2, hoop.r + 2.2, { tone: "mid" }));
    out.push(k.lineSvg(G.arcOf(FZ, hoop.z + 1.15, hoop.r + 2.2, P, { slope: 0 }), { tone: "lo" }));
    out.push(k.dotsSvg(G.dotsOf(FZ, hoop.z + 2.32, hoop.r, 16, P, { all: true }), { size: 0.6, tone: "mid" }));
  }

  // Rim ring that carries the petal edges and the spider.
  out.push(openRing(FZ, RIM_RING.z0, RIM_RING.z1, RIM_RING.rIn, RIM_RING.rOut, { tone: "mid" }));
  out.push(k.lineSvg(G.arcOf(FZ, RIM_RING.z1 - 0.35, RIM_RING.rOut, P, { slope: 0 }), { tone: "hi" }));
  out.push(k.lineSvg(G.arcOf(FZ, RIM_RING.z0 + 0.35, RIM_RING.rIn, P, { slope: 0 }), { tone: "lo" }));
  out.push(k.dotsSvg(G.dotsOf(FZ, RIM_RING.z1, 60.5, 24, P, { all: true }), { size: 0.65, tone: "mid" }));

  // Aiming tube: sunlight down its bore is centred on the optical axis.
  const aim = [Math.cos(Math.PI / 4), Math.sin(Math.PI / 4)];
  const ax = aim[0] * 61.8;
  const ay = aim[1] * 61.8;
  out.push(k.solidSvg(k.cylinder(ax, ay, 2.2, 173, 8.5, P, 24, 0), { tone: "hi" }));
  out.push(k.solidSvg(k.cylinder(ax, ay, 3.4, 181.5, 1.8, P, 28, 0.4), { tone: "mid" }));
  out.push(k.lineSvg(k.ring(ax, ay, 1.6, 181.5, P, 20), { tone: "lo" }));
  return out.join("");
}

// ---------------------------------------------------------------------------
// Twelve concave mirror petals
// ---------------------------------------------------------------------------
function petal(index) {
  const center = (index / PETALS) * TAU;
  const half = Math.PI / PETALS - PETAL_GAP;
  const theta0 = center - half;
  const theta1 = center + half;
  const front = [];
  const edges = [];
  const radialDivisions = 2;
  const angularDivisions = 2;

  // Edge thickness is visible at the gaps and at the rim.
  for (const edge of [theta0, theta1]) {
    for (let zone = 0; zone < ZONES.length - 1; zone++) {
      const r0 = ZONES[zone];
      const r1 = ZONES[zone + 1];
      const quad = [
        [r0 * Math.cos(edge), r0 * Math.sin(edge), surfaceZ(r0)],
        [r1 * Math.cos(edge), r1 * Math.sin(edge), surfaceZ(r1)],
        [r1 * Math.cos(edge), r1 * Math.sin(edge), surfaceZ(r1) - 2],
        [r0 * Math.cos(edge), r0 * Math.sin(edge), surfaceZ(r0) - 2],
      ];
      edges.push(shadePath(quad, 1));
    }
  }
  for (let band = 0; band < angularDivisions; band++) {
    const a0 = theta0 + ((theta1 - theta0) * band) / angularDivisions;
    const a1 = theta0 + ((theta1 - theta0) * (band + 1)) / angularDivisions;
    const quad = [
      [APERTURE_RADIUS * Math.cos(a0), APERTURE_RADIUS * Math.sin(a0), surfaceZ(APERTURE_RADIUS)],
      [APERTURE_RADIUS * Math.cos(a1), APERTURE_RADIUS * Math.sin(a1), surfaceZ(APERTURE_RADIUS)],
      [APERTURE_RADIUS * Math.cos(a1), APERTURE_RADIUS * Math.sin(a1), surfaceZ(APERTURE_RADIUS) - 2],
      [APERTURE_RADIUS * Math.cos(a0), APERTURE_RADIUS * Math.sin(a0), surfaceZ(APERTURE_RADIUS) - 2],
    ];
    edges.push(shadePath(quad, 1));
  }

  for (let zone = 0; zone < ZONES.length - 1; zone++) {
    for (let radial = 0; radial < radialDivisions; radial++) {
      const r0 = ZONES[zone] + ((ZONES[zone + 1] - ZONES[zone]) * radial) / radialDivisions;
      const r1 = ZONES[zone] + ((ZONES[zone + 1] - ZONES[zone]) * (radial + 1)) / radialDivisions;
      for (let band = 0; band < angularDivisions; band++) {
        const a0 = theta0 + ((theta1 - theta0) * band) / angularDivisions;
        const a1 = theta0 + ((theta1 - theta0) * (band + 1)) / angularDivisions;
        const quad = [
          [r0 * Math.cos(a0), r0 * Math.sin(a0), surfaceZ(r0)],
          [r1 * Math.cos(a0), r1 * Math.sin(a0), surfaceZ(r1)],
          [r1 * Math.cos(a1), r1 * Math.sin(a1), surfaceZ(r1)],
          [r0 * Math.cos(a1), r0 * Math.sin(a1), surfaceZ(r0)],
        ];
        const tone = G.toneOf(mirrorNormal((r0 + r1) / 2, (a0 + a1) / 2), P);
        front.push(shadePath(quad, tone));
      }
    }
  }

  const seams = [];
  const arc = (radius) => {
    const points = [];
    for (let step = 0; step <= 14; step++) {
      const angle = theta0 + ((theta1 - theta0) * step) / 14;
      points.push([radius * Math.cos(angle), radius * Math.sin(angle), surfaceZ(radius)]);
    }
    return points;
  };
  for (const radius of [2, ...ZONES.slice(1)]) {
    seams.push(pathOfPoints(arc(radius).map((point) => k.iso(point, P))));
  }
  for (const edge of [theta0, theta1, center]) {
    seams.push(pathOfPoints([2, 22, 42, APERTURE_RADIUS].map((radius) => k.iso([
      radius * Math.cos(edge), radius * Math.sin(edge), surfaceZ(radius),
    ], P))));
  }
  const outline = k.lineSvg(seams.join(""), { tone: "mid" });
  return `<g class="petal">${edges.join("")}${front.join("")}${outline}
    <path class="mirror-glint" d="${pathOfPoints(arc(40).slice(3, 8).map((point) => k.iso(point, P)))}"/>
  </g>`;
}

// ---------------------------------------------------------------------------
// Focal receiver and pot
// ---------------------------------------------------------------------------
function strut(angle) {
  const rim = [Math.cos(angle) * 60.6, Math.sin(angle) * 60.6, RIM_RING.z1];
  const ring = [Math.cos(angle) * 13.5, Math.sin(angle) * 13.5, 217.2];
  const axis = G.unit3(G.sub3(ring, rim));
  const length = G.len3(G.sub3(ring, rim));
  const frame = G.frameAlong(rim, axis);
  const sides = 8;
  const polygon = Array.from({ length: sides }, (_, index) => {
    const a = (index / sides) * TAU;
    return [1.15 * Math.cos(a), 1.15 * Math.sin(a)];
  });
  return k.solidSvg(G.prismOf(frame, polygon, 0, length, P), { tone: "hi" });
}

function steam() {
  const out = [];
  const bases = [[-5.2, -1.5], [0, -2.2], [5.0, -1.2]];
  for (const [index, [bx, by]] of bases.entries()) {
    const p0 = k.iso([bx, by, 241 + index * 0.7], P);
    const d = `M${tenth(p0[0])} ${tenth(p0[1])} c -6 -7 5 -10 0 -17 c -4 -6 2 -9 -1 -14`;
    out.push(`<path class="steam" style="animation-delay:${index * 1.1}s" d="${d}"/>`);
  }
  return out.join("");
}

function receiver() {
  const out = [];
  for (const angle of [Math.PI / 2, (Math.PI * 7) / 6, (Math.PI * 11) / 6]) out.push(strut(angle));
  // Receiver ring and three pot feet.
  out.push(openRing(FZ, 216, 219, 10, 14.5, { tone: "mid" }));
  out.push(k.lineSvg(G.arcOf(FZ, 218.8, 14.5, P, { slope: 0 }), { tone: "hi" }));
  out.push(k.dotsSvg(G.dotsOf(FZ, 216.1, 12.2, 6, P, { all: true }), { size: 0.6, tone: "lo" }));

  // Pot body, heavy base, rolled rim.
  const bodyF = G.frameOf([0, 0, 219], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
  out.push(k.solidSvg(G.solidOf([[0, 9.2], [0.9, 9.2], [1.7, 10.8, 1], [14.4, 11.0, 1], [15.0, 12.2], [15.4, 12.2]], bodyF, P, { smooth: true }), { tone: "hi" }));
  out.push(k.lineSvg(G.arcOf(bodyF, 14.1, 11.0, P, { slope: 0.02 }), { tone: "lo" }));
  for (const angle of [0.3, 2.0, 3.6, 5.1]) {
    out.push(k.lineSvg(k.pathOf([
      k.iso(G.pointOf(bodyF, 2.0, 10.5, angle), P),
      k.iso(G.pointOf(bodyF, 14.0, 10.9, angle), P),
    ]), { tone: "faint" }));
  }
  // Pot handles (ears).
  for (const side of [-1, 1]) {
    const handleF = G.frameOf([side * 11.2, 0, 228], [side, 0, 0], [0, 1, 0], [0, 0, 1]);
    out.push(openRing(handleF, -1.4, 1.4, 2.2, 4.6, { tone: "mid" }));
    out.push(k.lineSvg(G.arcOf(handleF, 1.41, 4.6, P, { slope: 0 }), { tone: "lo" }));
  }
  // Lid and knob.
  const lidF = G.frameOf([0, 0, 234.2], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
  out.push(k.solidSvg(G.solidOf([[0, 12.6], [1.1, 12.6], [1.8, 11.7, 1], [2.8, 7.0, 1], [3.2, 0]], lidF, P, { smooth: true }), { tone: "hi" }));
  out.push(k.lineSvg(G.arcOf(lidF, 1.0, 12.6, P, { slope: 0 }), { tone: "lo" }));
  out.push(k.solidSvg(k.cylinder(0, 0, 2.3, 237.1, 3.2, P, 24, 0.4), { tone: "mid" }));
  out.push(k.lineSvg(k.sideArc(0, 0, 2.3, 238.1, P, 20), { tone: "lo" }));
  out.push(k.dotsSvg([k.iso([0, 0, 240.3], P)], { size: 0.6, tone: "hi" }));
  out.push(`<g data-steam>${steam()}</g>`);
  return out.join("");
}

// ---------------------------------------------------------------------------
// Light path: parallel incident rays and reflected rays converging at F
// ---------------------------------------------------------------------------
function rays() {
  const out = [];
  const top = 304;
  const sources = [
    { r: 31, theta: (Math.PI * 1) / 6 },
    { r: 31, theta: (Math.PI * 5) / 6 },
    { r: 31, theta: (Math.PI * 3) / 2 },
    { r: 51, theta: (Math.PI * 1) / 2 },
    { r: 51, theta: (Math.PI * 7) / 6 },
    { r: 51, theta: (Math.PI * 11) / 6 },
  ];
  for (const { r, theta } of sources) {
    const hit3 = mirrorHit(r, theta);
    const start = [hit3[0], hit3[1], top];
    const focus = FOCUS;
    const incident = pathOfPoints([k.iso(start, P), k.iso(hit3, P)]);
    const reflected = pathOfPoints([k.iso(hit3, P), k.iso(focus, P)]);
    out.push(`<path class="ray-line ray-incident" d="${incident}"/>`);
    out.push(arrowHead(start, hit3, 0.42));
    out.push(`<path class="ray-line ray-reflected" d="${reflected}"/>`);
    out.push(arrowHead(hit3, focus, 0.62));
  }
  return out.join("");
}

// ---------------------------------------------------------------------------
// Assemble the six sprung groups
// ---------------------------------------------------------------------------
export function makeParts(projection) {
  P = projection;
  const mirror = Array.from({ length: PETALS }, (_, index) => {
    const move = petalMove(index);
    return {
      name: `petal-${index + 1}`,
      move,
      svg: petal(index),
    };
  });
  return {
    base: base(),
    azimuth: azimuth(),
    yoke: yoke(),
    back: dishBack(),
    mirrors: mirror,
    rays: rays(),
    receiver: receiver(),
    moves: GROUP_MOVES,
  };
}

let P = null;

export { SPEC };
