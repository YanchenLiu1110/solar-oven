import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "./kit/iso-kit.mjs";
import { kitScript } from "./scripts/inline-kit.mjs";
import { makeParts, fitPoints, petalMove } from "./parts.mjs";
import { rayDiagramSvg, RAY_CSS } from "./raydiagram.mjs";
import { SPEC, FOCUS_Z, VERTEX_Z, APERTURE_DIAMETER, FOCAL_LENGTH, FOCUS, mirrorHit, RIM_ANGLE_DEG } from "./model.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const THEME = process.argv.includes("--light") ? "light" : "dark";
const WIDTH = 520;
const HEIGHT = 656;

const P = k.fitProjection(fitPoints({ apart: false }), WIDTH, HEIGHT, { pad: 28, azimuth: 45, elevation: 34 });
const parts = makeParts(P);
const at = (point) => k.iso(point, P);

const ORDER = ["azimuth", "yoke", "back", "mirrors", "receiver"];

function viewRect(points, aspect, pad = 16) {
  const screen = points.map((point) => k.iso(point, P));
  const xs = screen.map((point) => point[0]);
  const ys = screen.map((point) => point[1]);
  let x0 = Math.min(...xs) - pad, x1 = Math.max(...xs) + pad;
  let y0 = Math.min(...ys) - pad, y1 = Math.max(...ys) + pad;
  let width = x1 - x0, height = y1 - y0;
  if (width / height < aspect) {
    const next = height * aspect;
    x0 -= (next - width) / 2;
    width = next;
  } else {
    const next = width / aspect;
    y0 -= (next - height) / 2;
    height = next;
  }
  return { x: x0, y: y0, width, height };
}
const APART_VIEW = viewRect(fitPoints({ apart: true }), WIDTH / HEIGHT, 16);


const PAGE_CSS = `
.iso-page{width:min(860px,100% - 32px)}
.page-head{margin:0 0 26px}
.topline{display:flex;justify-content:space-between;align-items:baseline;gap:16px;border-bottom:1px solid var(--anatomy-shade-2);padding-bottom:10px}
.eyebrow{font:600 10.5px/1.2 var(--anatomy-mono);letter-spacing:.12em;text-transform:uppercase;color:var(--anatomy-mid)}
.topline-note{font:500 11px/1.2 var(--anatomy-mono);letter-spacing:.04em;color:var(--anatomy-muted)}
h1{font:650 clamp(32px,5vw,48px)/1.04 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:-.035em;color:var(--anatomy-strong);margin:22px 0 14px;max-width:15ch}
.intro{font-size:16px;line-height:1.65;color:var(--anatomy-text);max-width:68ch;margin:0}
.spec-strip{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));border-top:1px solid var(--anatomy-shade-2);border-bottom:1px solid var(--anatomy-shade-2);margin:8px 0 34px}
.spec-strip>div{padding:14px 14px 15px;border-left:1px solid var(--anatomy-shade-2);display:flex;flex-direction:column;gap:3px}
.spec-strip>div:first-child{border-left:0;padding-left:0}
.spec-label{font:500 10px/1.2 var(--anatomy-mono);letter-spacing:.06em;text-transform:uppercase;color:var(--anatomy-muted)}
.spec-strip strong{font:600 14px/1.35 ui-sans-serif,system-ui,sans-serif;color:var(--anatomy-strong);font-variant-numeric:tabular-nums}
.iso-stage{outline:none;touch-action:manipulation;cursor:pointer;user-select:none}
.iso[data-theme="light"] .anatomy-stage{--anatomy-shade-0:#c8c8c4;--anatomy-shade-1:#d2d2ce;--anatomy-shade-2:#dcdcd8;--anatomy-shade-3:#e7e7e3;--anatomy-top:#f7f7f4;--anatomy-face:#ffffff}
.iso-stage:focus-visible{outline:1px solid var(--anatomy-mid);outline-offset:6px}
.controls{display:flex;align-items:center;gap:14px;margin:16px 0 42px;flex-wrap:wrap}
.control{appearance:none;border:1px solid var(--anatomy-hi);background:var(--anatomy-hi);color:var(--anatomy-card);border-radius:2px;padding:9px 16px;font:600 12px/1.2 var(--anatomy-mono);letter-spacing:.04em;cursor:pointer;text-transform:uppercase}
.control:hover{opacity:.86}
.control:focus-visible{outline:1px solid var(--anatomy-mid);outline-offset:4px}
.control-note{font-size:12px;color:var(--anatomy-muted)}
.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.steam{fill:none;stroke:var(--anatomy-mid);stroke-width:.65;stroke-linecap:round;opacity:.45;animation:steam-rise 5.2s ease-in-out infinite}
@keyframes steam-rise{0%{opacity:0;transform:translateY(1px)}20%{opacity:.55}70%{opacity:.4}100%{opacity:0;transform:translateY(-15px)}}
.mirror-glint{fill:none;stroke:var(--anatomy-hi);stroke-width:.6;opacity:.25;stroke-linecap:round}
@media (prefers-reduced-motion:reduce){.steam{animation:none;opacity:.35}}
.section{margin:52px 0 0}
.section-head{margin-bottom:20px}
.section-head h2{font:600 clamp(22px,3vw,30px)/1.15 ui-sans-serif,system-ui,sans-serif;letter-spacing:-.022em;color:var(--anatomy-strong);margin:8px 0 0}
.section-note{font-size:13px;line-height:1.55;color:var(--anatomy-muted);max-width:70ch;margin:10px 0 0}
.steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.step{border-top:2px solid var(--anatomy-hi);padding:14px 0 0}
.step-num{font:500 11px/1 var(--anatomy-mono);color:var(--anatomy-mid)}
.step h3{font:600 16px/1.3 ui-sans-serif,system-ui,sans-serif;color:var(--anatomy-strong);margin:10px 0 7px}
.step p{font-size:13px;line-height:1.62;color:var(--anatomy-text);margin:0}
.why-grid{display:grid;grid-template-columns:1.4fr .9fr;gap:36px;align-items:start}
.why-grid p{font-size:14px;line-height:1.65;color:var(--anatomy-text);margin:0 0 12px}
.why-grid em{color:var(--anatomy-strong);font-style:italic}
.formula{border-top:1px solid var(--anatomy-shade-2);display:flex;flex-direction:column;gap:4px;padding-top:12px}
.formula span{font:500 10px/1.2 var(--anatomy-mono);letter-spacing:.07em;text-transform:uppercase;color:var(--anatomy-muted);margin-top:12px}
.formula span:first-child{margin-top:0}
.formula strong{font:500 13px/1.45 var(--anatomy-mono);color:var(--anatomy-strong)}
.formula em{font-style:italic}
.terms{display:grid;grid-template-columns:1fr 1fr;gap:0 30px;margin:0;border-top:1px solid var(--anatomy-shade-2)}
.terms>div{display:grid;grid-template-columns:120px 1fr;gap:14px;padding:11px 0;border-bottom:1px solid var(--anatomy-shade-2);align-items:baseline}
.terms dt{font:600 12px/1.4 ui-sans-serif,system-ui,sans-serif;color:var(--anatomy-strong)}
.terms dd{font-size:12.5px;line-height:1.55;color:var(--anatomy-text);margin:0}
.parts-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.part-card{border:1px solid var(--anatomy-shade-2);padding:17px 18px 8px}
.part-card header{display:flex;justify-content:space-between;align-items:baseline;gap:12px;border-bottom:1px solid var(--anatomy-shade-2);padding-bottom:9px;margin-bottom:5px}
.part-card h3{font:600 14px/1.3 ui-sans-serif,system-ui,sans-serif;color:var(--anatomy-strong);margin:0}
.part-card header span{font:500 10px/1.2 var(--anatomy-mono);letter-spacing:.04em;text-transform:uppercase;color:var(--anatomy-muted);white-space:nowrap}
.part-card ul{list-style:none;padding:0;margin:0}
.part-card li{display:flex;flex-direction:column;gap:2px;padding:8px 0;border-bottom:1px solid var(--anatomy-shade-1)}
.part-card li:last-child{border-bottom:0}
.part-card li strong{font:600 12px/1.35 ui-sans-serif,system-ui,sans-serif;color:var(--anatomy-hi)}
.part-card li span{font-size:12px;line-height:1.5;color:var(--anatomy-muted)}
.safety{border-left:2px solid var(--anatomy-mid);padding:4px 0 4px 14px;font-size:12px;line-height:1.55;color:var(--anatomy-muted);margin:42px 0 0;max-width:80ch}
.credit{display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap;border-top:1px solid var(--anatomy-shade-2);margin-top:42px;padding-top:16px;font:500 10px/1.5 var(--anatomy-mono);letter-spacing:.03em;color:var(--anatomy-muted)}
@media(max-width:760px){.spec-strip{grid-template-columns:repeat(3,1fr)}.steps{grid-template-columns:1fr}.why-grid{grid-template-columns:1fr;gap:20px}.terms{grid-template-columns:1fr}.parts-grid{grid-template-columns:1fr}}
@media(max-width:480px){.spec-strip{grid-template-columns:repeat(2,1fr)}.terms>div{grid-template-columns:1fr;gap:4px}.topline{display:block}.topline-note{display:block;margin-top:6px}}
`;

const mirrorPetals = parts.mirrors
  .map((petal, index) => ({
    ...petal,
    depth: k.depthOf([35 * Math.cos((index / 12) * Math.PI * 2), 35 * Math.sin((index / 12) * Math.PI * 2), 160], P),
  }))
  .sort((a, b) => a.depth - b.depth)
  .map((petal) => `<g data-assembly="mirrors" data-move="${JSON.stringify(petal.move)}">${petal.svg}</g>`)
  .join("");

const bodySvg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label: "An exploded anatomy of a 1.20 metre point-focus solar cooker: a 12-petal concave mirror on an altitude-azimuth mount, with parallel incident sunlight, reflected rays converging at the focal point, and a receiver pot at the focus.",
  body: [
    `<g data-assembly="base">${parts.base}</g>`,
    `<g data-assembly="azimuth" data-move="${JSON.stringify([0, 0, parts.moves.azimuth])}">${parts.azimuth}</g>`,
    `<g data-assembly="yoke" data-move="${JSON.stringify([0, 0, parts.moves.yoke])}">${parts.yoke}</g>`,
    `<g data-assembly="back" data-move="${JSON.stringify([0, 0, parts.moves.back])}">${parts.back}</g>`,
    mirrorPetals,
    `<g data-rays>${parts.rays}</g>`,
    `<g data-assembly="receiver" data-move="${JSON.stringify([0, 0, parts.moves.receiver])}">${parts.receiver}</g>`,
  ],
});

const anatomyPlate = k.plateHtml({
  fig: "Fig 1",
  title: "Parabolic solar cooker",
  hint: "Click to take apart / assemble",
  readout: "assembled · f = 0.60 m",
  keys: [
    { mark: "raised", label: "Structure: base, mast, yoke, dish back and ribs" },
    { mark: "flat", label: "Concave mirror: 12 petals forming one paraboloid" },
    { mark: "lit", label: "Incident and reflected rays; the receiver at F" },
    { mark: "dashed", label: "Elevation quadrant and azimuth scale" },
  ],
  caption:
    "A 1.20 m point-focus solar cooker in six assemblies. The 12 concave mirror petals together form one paraboloid with focal length f = 0.60 m and aperture D = 1.20 m. Sunlight from the Sun (the light source) arrives as parallel incident rays; the reflected rays from every part of the dish converge at the focal point F, where the receiver pot absorbs the concentrated solar energy. The altitude–azimuth mount turns the optical axis toward the Sun, then the azimuth worm and elevation quadrant lock it. Fasteners and the steam are drawn but not counted in the 74 parts.",
  body: `<div class="iso-stage anatomy-stage" tabindex="0" role="button" aria-pressed="false" aria-label="Solar cooker anatomy. Press Space or Enter to take it apart or assemble it.">${bodySvg}</div>`,
});

const rayPlate = k.plateHtml({
  fig: "Fig 2",
  title: "Ray diagram",
  hint: "Concave mirror in section",
  readout: "f = 0.60 m · D = 1.20 m",
  keys: [
    { mark: "lit", label: "Incident rays and reflected rays" },
    { mark: "raised", label: "Concave mirror and receiver" },
    { mark: "dashed", label: "Principal axis" },
  ],
  caption:
    "The same parabolic mirror drawn as a middle-school ray diagram. The Sun is the light source and is so far away that its rays arrive parallel (the Sun subtends about 0.53°, so real rays are parallel to within 0.27°). Every incident ray parallel to the principal axis reflects through the focal point F, where the receiver absorbs the solar energy as heat. This is a concave mirror, not a lens: the rays are bent by reflection, not refraction.",
  body: `<div class="ray-scroll">${rayDiagramSvg()}</div>`,
});

const specStrip = `
<div class="spec-strip" aria-label="Design numbers">
  <div><span class="spec-label">Aperture D</span><strong>1.20 m</strong></div>
  <div><span class="spec-label">Focal length f</span><strong>0.60 m</strong></div>
  <div><span class="spec-label">f / D</span><strong>0.50</strong></div>
  <div><span class="spec-label">Rim angle</span><strong>90°</strong></div>
  <div><span class="spec-label">Collector area</span><strong>1.13 m²</strong></div>
  <div><span class="spec-label">Parts</span><strong>74 in 6 assemblies</strong></div>
</div>`;

const howItWorks = `
<section class="section" aria-labelledby="how-title">
  <div class="section-head"><span class="eyebrow">Working principle</span><h2 id="how-title">From a light source to a hot pot</h2></div>
  <div class="steps">
    <article class="step"><span class="step-num">01</span><h3>Aim the mount</h3><p>The Sun is the light source. The altitude–azimuth mount turns the dish until its optical axis points at the Sun; the aiming tube on the rim makes that alignment easy to check. The azimuth worm and the elevation quadrant then hold the angle while the cooker heats.</p></article>
    <article class="step"><span class="step-num">02</span><h3>Reflect and converge</h3><p>Sunlight arrives as a bundle of nearly parallel incident rays. Each ray reflects from the concave mirror. Because the surface is a paraboloid, every reflected ray crosses the principal axis at the same point: the focal point F, 0.60 m above the vertex.</p></article>
    <article class="step"><span class="step-num">03</span><h3>Absorb the solar energy</h3><p>The pot is the receiver and sits with its base at F. The whole 1.20 m aperture sends light to that small receiver, so the pot absorbs solar energy far faster than it would in plain sunlight. The radiant energy becomes thermal energy and cooks the food.</p></article>
  </div>
</section>`;

const terms = [
  ["incident rays", "Incoming sunlight travelling toward the mirror — the rays that arrive at a surface."],
  ["reflected rays", "Light leaving the mirror after reflection — the rays that travel on to the receiver."],
  ["converge", "To meet at one point. The reflected rays converge at the focal point F."],
  ["focal point F", "The point on the principal axis where rays parallel to the axis meet after reflection."],
  ["principal axis", "The line through the vertex and the focal point, along the optical axis."],
  ["light source", "The Sun. It supplies the solar energy that the cooker collects."],
  ["solar energy", "Radiant energy from the Sun. At the receiver it is absorbed and converted to thermal energy."],
  ["concave mirror", "A mirror whose reflecting surface curves inward. Here the mirror is a paraboloid, a concave surface of revolution."],
  ["receiver", "The pot at the focal point. It absorbs the concentrated radiation and transfers heat to the food."],
  ["aperture D", "The width of the mirror's opening; D = 1.20 m for this cooker."],
  ["focal length f", "The distance from the mirror's vertex to the focal point; f = 0.60 m here."],
];

const partsCards = [
  {
    title: "Base & undercarriage",
    count: "22 parts",
    items: [
      ["Base frame — four steel rails", "Carries the pedestal, the drive post and every load above it."],
      ["Mast", "The fixed vertical column above the base flange; the slewing bearing and turntable rotate on its top."],
      ["Crossmembers ×2", "Tie the rails together and keep the frame square."],
      ["Corner clamp plates ×4", "Solidify the rail joints; each is bolted down."],
      ["Swivel casters ×4", "Two are braked. They roll the cooker into place and lock the wheels."],
      ["Outriggers ×2", "Extend sideways to widen the footprint before cooking."],
      ["Screw stabilisers ×2", "Screw down onto the ground to take the load off the casters."],
      ["Pedestal flange", "Anchors the mast to the frame and spreads its bending moment."],
      ["Azimuth worm support post", "Holds the worm at the height where it meshes with the azimuth gear."],
      ["Identification plate", "Carries the model marking S-1200."],
    ],
  },
  {
    title: "Azimuth drive",
    count: "8 parts",
    items: [
      ["Slewing bearing", "The large rolling bearing that lets the whole head turn about the vertical axis."],
      ["Gear ring", "A toothed ring on the slewing bearing, turned by the worm."],
      ["Turntable", "The rotating plate that carries the yoke."],
      ["Azimuth degree scale", "Finger-readable ticks around the turntable."],
      ["Worm shaft", "The threaded shaft that engages the gear ring and is self-locking."],
      ["Worm pillow block", "Supports the worm shaft and carries the handwheel reaction."],
      ["Handwheel", "Turns the worm by hand to set the azimuth."],
      ["Lock lever", "Clamps the turntable after aiming."],
    ],
  },
  {
    title: "Yoke & elevation",
    count: "10 parts",
    items: [
      ["Yoke crossbar", "Bolts the two side plates to the turntable."],
      ["Yoke plates ×2", "The two triangular uprights that carry the tilt bearings."],
      ["Trunnion pins ×2", "The horizontal pivots on which the dish tilts."],
      ["Trunnion bearing caps ×2", "Cover the pins and keep dirt out of the bearings."],
      ["Elevation quadrant", "The curved steel frame that carries the altitude scale."],
      ["Elevation scale", "Engraved ticks on the quadrant; the clamp knob locks the chosen tilt angle."],
      ["Clamp knob", "Locks the quadrant at the chosen elevation."],
    ],
  },
  {
    title: "Dish back structure",
    count: "13 parts",
    items: [
      ["Central hub", "The mirror's centre boss; it ties the ribs and the petal roots together."],
      ["Radial ribs ×8", "Curved box ribs that follow the paraboloid and carry the mirror petals."],
      ["Stiffening hoops ×2", "Circular hoops under the reflector that stop the ribs from spreading."],
      ["Rim ring", "The stiff outer ring that receives the petal edges, the spider struts and the aiming tube."],
      ["Aiming tube", "A short sight on the rim; centred sunlight down its bore confirms the dish is aimed at the Sun."],
    ],
  },
  {
    title: "Concave mirror",
    count: "12 parts",
    items: [
      ["Mirror petals ×12", "The 12 concave reflective petals. Together they form one paraboloid of focal length 0.60 m; each petal has three concentric mirror zones and a visible seam structure."],
    ],
  },
  {
    title: "Receiver & pot",
    count: "9 parts",
    items: [
      ["Spider struts ×3", "Three rods from the rim to the receiver ring; they hold the pot at the focal point."],
      ["Receiver ring", "The support ring on which the pot base sits."],
      ["Pot", "The receiver. It absorbs the concentrated radiation and transfers heat to the food."],
      ["Lid", "Traps steam and reduces heat loss."],
      ["Lid knob", "Lifts the lid safely."],
      ["Pot handles ×2", "Ears for lifting the hot pot."],
    ],
  },
];

const partsSection = `
<section class="section" aria-labelledby="parts-title">
  <div class="section-head"><span class="eyebrow">Anatomy</span><h2 id="parts-title">Seventy-four parts, six assemblies</h2><p class="section-note">Small fasteners and the steam are drawn but not counted. The parts list follows the exploded view in the order the assemblies separate.</p></div>
  <div class="parts-grid">
    ${partsCards.map((card) => `<article class="part-card"><header><h3>${card.title}</h3><span>${card.count}</span></header><ul>${card.items.map(([name, use]) => `<li><strong>${name}</strong><span>${use}</span></li>`).join("")}</ul></article>`).join("")}
  </div>
</section>`;

const termsSection = `
<section class="section" aria-labelledby="terms-title">
  <div class="section-head"><span class="eyebrow">Terms</span><h2 id="terms-title">The science words, used precisely</h2></div>
  <dl class="terms">${terms.map(([term, meaning]) => `<div><dt>${term}</dt><dd>${meaning}</dd></div>`).join("")}</dl>
</section>`;

const head = `
<header class="page-head">
  <div class="topline"><span class="eyebrow">Anatomy figure</span><span class="topline-note">1.20 m point-focus solar cooker</span></div>
  <h1>Sunlight, one focal point, one boiling pot</h1>
  <p class="intro">A parabolic solar cooker collects sunlight over a 1.20 m dish and concentrates it on a receiver at the focal point. Take the cooker apart to read its structure, then follow a ray from the Sun to the pot. The section ray diagram is the mirror counterpart of the convex-lens diagrams in a physics textbook.</p>
</header>`;

const live = `
const P = ${JSON.stringify(P)};
const ASSEMBLED_VIEW = ${JSON.stringify({ x: 0, y: 0, width: WIDTH, height: HEIGHT })};
const APART_VIEW = ${JSON.stringify(APART_VIEW)};
const MOVES = ${JSON.stringify({ azimuth: [0, 0, parts.moves.azimuth], yoke: [0, 0, parts.moves.yoke], back: [0, 0, parts.moves.back], mirrors: [0, 0, parts.moves.mirrors], receiver: [0, 0, parts.moves.receiver] })};
const ASSEMBLIES = ["azimuth", "yoke", "back", "mirrors", "receiver"];
const OPEN_ORDER = ["receiver", "mirrors", "back", "yoke", "azimuth"];
const CLOSE_ORDER = [...OPEN_ORDER].reverse();
const STIFF = 62, DAMP = 14.2, SUBSTEPS = 4, STAGGER = 0.045;
const stage = document.querySelector(".iso-stage");
const svg = stage.querySelector("svg");
const readout = document.querySelector("[data-readout]");
const liveRegion = document.querySelector("[data-live]");
const toggleButton = document.querySelector("[data-toggle]");
const rays = stage.querySelector("[data-rays]");
const steam = stage.querySelector("[data-steam]");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const nodes = [...stage.querySelectorAll("[data-assembly]")].filter((node) => node.dataset.assembly !== "base");
for (const node of nodes) node.__move = node.dataset.move ? JSON.parse(node.dataset.move) : MOVES[node.dataset.assembly];
const springs = Object.fromEntries(ASSEMBLIES.map((id) => [id, { x: 0, v: 0, target: 0, pending: null }]));
const query = new URLSearchParams(location.search);
let clock = 0, frame = 0, last = 0, visible = true, touring = !still.matches && query.get("tour") !== "0";
let goal = 0, idleTimer = 0, tourTimer = 0;
const clamp = (value, lo, hi) => Math.min(hi, Math.max(lo, value));
const close = (a, b) => Math.abs(a - b) < 1e-3;

function settleSpring(spring, dt, calm) {
  if (calm) {
    if (spring.pending) { spring.target = spring.pending.value; spring.pending = null; }
    spring.x = spring.target; spring.v = 0;
    return;
  }
  if (spring.pending && clock >= spring.pending.at) {
    spring.target = spring.pending.value;
    spring.pending = null;
  }
  for (let step = 0; step < SUBSTEPS; step++) {
    const h = dt / SUBSTEPS;
    spring.v += ((spring.target - spring.x) * STIFF - spring.v * DAMP) * h;
    spring.x += spring.v * h;
  }
  if (Math.abs(spring.target - spring.x) < 0.001 && Math.abs(spring.v) < 0.001) {
    spring.x = spring.target;
    spring.v = 0;
  }
}

function apply() {
  for (const node of nodes) {
    const share = springs[node.dataset.assembly].x;
    const move = node.__move;
    node.setAttribute("transform", translateAlong(P, [move[0] * share, move[1] * share, move[2] * share]));
  }
  const rayFade = clamp(1 - springs.mirrors.x * 3.2, 0, 1);
  const maxShare = Math.max(...Object.values(springs).map((spring) => spring.x));
  const view = { x: ASSEMBLED_VIEW.x + (APART_VIEW.x - ASSEMBLED_VIEW.x) * maxShare, y: ASSEMBLED_VIEW.y + (APART_VIEW.y - ASSEMBLED_VIEW.y) * maxShare, width: ASSEMBLED_VIEW.width + (APART_VIEW.width - ASSEMBLED_VIEW.width) * maxShare, height: ASSEMBLED_VIEW.height + (APART_VIEW.height - ASSEMBLED_VIEW.height) * maxShare };
  svg.setAttribute("viewBox", \`\${view.x} \${view.y} \${view.width} \${view.height}\`);
  rays.style.opacity = String(rayFade);
  rays.setAttribute("visibility", rayFade <= 0.001 ? "hidden" : "visible");
  if (steam) steam.style.opacity = String(clamp(1 - springs.receiver.x * 1.4, 0, 1));
  const apart = ASSEMBLIES.every((id) => close(springs[id].x, 1) && !springs[id].pending);
  const home = ASSEMBLIES.every((id) => close(springs[id].x, 0) && !springs[id].pending);
  let text;
  if (apart) text = "apart · 6 assemblies · 74 parts";
  else if (home) text = "assembled · f = 0.60 m";
  else text = goal ? "opening · 6 assemblies" : "closing · 6 assemblies";
  if (readout.textContent !== text) readout.textContent = text;
  if (toggleButton) {
    const label = goal ? "Assemble" : "Take apart";
    if (toggleButton.textContent !== label) toggleButton.textContent = label;
    toggleButton.setAttribute("aria-pressed", goal ? "true" : "false");
  }
  stage.setAttribute("aria-pressed", goal ? "true" : "false");
  if (liveRegion && (apart || home) && liveRegion.textContent !== text) liveRegion.textContent = text;
  return home || apart;
}

function setApart(apart, immediate = false) {
  goal = apart ? 1 : 0;
  if (immediate || still.matches) {
    for (const spring of Object.values(springs)) {
      spring.x = spring.target = goal;
      spring.v = 0;
      spring.pending = null;
    }
    apply();
    return;
  }
  const sequence = apart ? OPEN_ORDER : CLOSE_ORDER;
  const changed = sequence.filter((id) => springs[id].target !== goal);
  changed.forEach((id, index) => {
    springs[id].pending = { value: goal, at: clock + index * STAGGER };
  });
  run();
}

function scheduleTour(delay) {
  clearTimeout(tourTimer);
  tourTimer = setTimeout(() => {
    if (!visible) return scheduleTour(2000);
    if (!touring || still.matches) return;
    if (frame) return scheduleTour(1500);
    setApart(!goal);
  }, delay);
}

function idleResume() {
  if (still.matches) return;
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {
    if (!visible) return idleResume();
    touring = true;
    scheduleTour(2500);
  }, 11000);
}

function takeOver() {
  touring = false;
  clearTimeout(tourTimer);
  idleResume();
}

function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
  last = now;
  clock += dt;
  const calm = still.matches;
  for (const spring of Object.values(springs)) settleSpring(spring, dt, calm);
  const done = apply();
  const pending = Object.values(springs).some((spring) => spring.pending);
  if (visible && !calm && (!done || pending)) {
    frame = requestAnimationFrame(tick);
  } else {
    frame = 0;
    if (touring && visible) scheduleTour(6200);
  }
}

function run() {
  if (!frame && visible) {
    last = 0;
    frame = requestAnimationFrame(tick);
  }
}

new IntersectionObserver((entries) => {
  visible = entries[entries.length - 1].isIntersecting;
  if (visible) run();
}, { rootMargin: "120px 0px" }).observe(stage);

stage.addEventListener("pointerdown", (event) => {
  if (event.button !== undefined && event.button !== 0) return;
  takeOver();
  setApart(!goal);
  stage.focus();
});
stage.addEventListener("keydown", (event) => {
  if ([" ", "Enter"].includes(event.key)) {
    event.preventDefault();
    takeOver();
    setApart(!goal);
  } else if (event.key === "Home" || event.key === "ArrowUp") {
    event.preventDefault();
    takeOver();
    setApart(false);
  } else if (event.key === "End" || event.key === "ArrowDown") {
    event.preventDefault();
    takeOver();
    setApart(true);
  }
});
if (toggleButton) toggleButton.addEventListener("click", () => { takeOver(); setApart(!goal); });

if (query.get("apart") === "1" || location.hash === "#apart") setApart(true, true);
if (query.get("tour") === "0") { touring = false; clearTimeout(tourTimer); }
else if (touring) scheduleTour(7000);
apply();
`;

const html = k.pageHtml({
  title: "Parabolic solar cooker — anatomy, exploded view and ray diagram",
  theme: THEME,
  width: 860,
  body: `${head}${specStrip}<style>${PAGE_CSS}${RAY_CSS}</style>${anatomyPlate}<div class="controls"><button class="control" type="button" data-toggle aria-pressed="false">Take apart</button><span class="control-note">Space / Enter also toggles. Home assembles, End takes apart.</span><span class="sr-only" data-live aria-live="polite"></span></div><div class="ray-figure">${rayPlate}</div><section class="section" aria-labelledby="why-title"><div class="section-head"><span class="eyebrow">Optics</span><h2 id="why-title">Why the rays meet</h2></div><div class="why-grid"><div><p>For a paraboloid opening along the optical axis, the surface is <em>z</em> = <em>r</em>² / (4<em>f</em>). With <em>f</em> = 0.60 m, the rim (radius 0.60 m) sits 0.15 m above the vertex and the rim angle is 90°. The normal to the surface at each point is the angle bisector of the incident ray and the reflected ray, so every incident ray parallel to the principal axis is reflected through the focal point.</p><p>The drawing uses the ideal case: parallel incident rays. The Sun's disk is about 0.53° across, so real rays arrive within ±0.27° of parallel and form a small image at F rather than an infinitesimal point. That is why the receiver has a finite size.</p></div><div class="formula"><span>Surface</span><strong><em>z</em> = <em>r</em>² / (4<em>f</em>)</strong><span>Focus</span><strong><em>F</em> = (0, 0, <em>f</em>) above the vertex</strong><span>Rim angle</span><strong>2 arctan(<em>R</em> / <em>f</em>) = 90°</strong><span>Focal ratio</span><strong><em>f</em> / <em>D</em> = 0.50</strong></div></div></section>${howItWorks}${termsSection}${partsSection}<p class="safety"><strong>Safety:</strong> concentrated sunlight at and near F can ignite materials and cause severe burns. Never look into the dish or at the focus, and never leave the cooker aimed at the Sun unattended.</p><footer class="credit"><span>Figure 1–2 · parabolic solar cooker</span><span>Built with the Anatomy toolkit · optical model: z = r²/(4f), f = 0.60 m, D = 1.20 m</span></footer>`,
  script: kitScript() + live,
});

const outName = THEME === "light" ? "solar-cooker-light.html" : "solar-cooker-dark.html";
writeFileSync(join(HERE, outName), html);
if (THEME === "light") writeFileSync(join(HERE, "solar-cooker.html"), html);
console.log("wrote", outName, "·", APERTURE_DIAMETER, "cm aperture ·", FOCAL_LENGTH, "cm focal length ·", Math.round(RIM_ANGLE_DEG), "deg rim angle");
