// Two-dimensional textbook ray construction for the same 1.20 m parabolic mirror.
// The mirror opens to the left, the Sun is far to the left, and the focal point
// is on the Sun's side of the mirror (as it must be for a concave reflector).

const W = 760;
const H = 438;
const AXIS_Y = 220;
const VERTEX_X = 610;
const FOCUS_X = 430;
const FOCAL = VERTEX_X - FOCUS_X; // 180 px in the drawing
const MIRROR_TOP = 62;
const MIRROR_BOTTOM = 378;

const mirrorX = (y) => VERTEX_X - ((y - AXIS_Y) ** 2) / (4 * FOCAL);
const mirrorPoint = (y) => [mirrorX(y), y];

const fmt = (value) => (Math.round(value * 10) / 10).toString();

function arrowHead(from, to, fraction, size = 5.4) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const length = Math.hypot(dx, dy) || 1;
  const [ux, uy] = [dx / length, dy / length];
  const [nx, ny] = [-uy, ux];
  const at = [from[0] + dx * fraction, from[1] + dy * fraction];
  return `<path class="ray-head" d="M${fmt(at[0] + ux * size)} ${fmt(at[1] + uy * size)}L${fmt(at[0] - ux * size * 0.55 + nx * size * 0.42)} ${fmt(at[1] - uy * size * 0.55 + ny * size * 0.42)}L${fmt(at[0] - ux * size * 0.55 - nx * size * 0.42)} ${fmt(at[1] - uy * size * 0.55 - ny * size * 0.42)}Z"/>`;
}

function ray(y) {
  const mirror = mirrorPoint(y);
  const start = [62, y];
  const focus = [FOCUS_X, AXIS_Y];
  return [
    `<path class="ray-line" d="M${fmt(start[0])} ${fmt(start[1])}L${fmt(mirror[0])} ${fmt(mirror[1])}"/>`,
    arrowHead(start, mirror, 0.46),
    `<path class="ray-line" d="M${fmt(mirror[0])} ${fmt(mirror[1])}L${fmt(focus[0])} ${fmt(focus[1])}"/>`,
    arrowHead(mirror, focus, 0.6),
  ].join("");
}

function leader(from, to) {
  return `<path class="ray-leader" d="M${fmt(from[0])} ${fmt(from[1])}L${fmt(to[0])} ${fmt(to[1])}"/>`;
}

function label(x, y, text, cls = "ray-label", anchor = "start") {
  return `<text class="${cls}" x="${fmt(x)}" y="${fmt(y)}" text-anchor="${anchor}">${text}</text>`;
}

function sun() {
  const out = [];
  const [cx, cy, r] = [76, 78, 15];
  out.push(`<circle class="ray-sun" cx="${cx}" cy="${cy}" r="${r}"/>`);
  for (let index = 0; index < 8; index++) {
    const angle = (index / 8) * Math.PI * 2;
    out.push(`<path class="ray-sun" d="M${fmt(cx + Math.cos(angle) * 20)} ${fmt(cy + Math.sin(angle) * 20)}L${fmt(cx + Math.cos(angle) * 27)} ${fmt(cy + Math.sin(angle) * 27)}"/>`);
  }
  return out.join("");
}

function mirrorBody() {
  const front = [];
  for (let y = MIRROR_TOP; y <= MIRROR_BOTTOM; y += 4) front.push(mirrorPoint(y));
  if (front[front.length - 1][1] !== MIRROR_BOTTOM) front.push(mirrorPoint(MIRROR_BOTTOM));
  const back = [...front].reverse().map(([x, y]) => [x + 7, y]);
  const body = [...front, ...back];
  const d = `M${body.map(([x, y]) => `${fmt(x)} ${fmt(y)}`).join("L")}Z`;
  const face = `M${front.map(([x, y]) => `${fmt(x)} ${fmt(y)}`).join("L")}`;
  return `<path class="ray-mirror-body" d="${d}"/><path class="ray-mirror" d="${face}"/>`;
}

export const RAY_CSS = `
.ray-figure .iso-plate{overflow:hidden}
.ray-scroll{overflow-x:auto;overflow-y:hidden;margin:0 -4px;padding:0 4px}
.ray-svg{display:block;width:100%;height:auto;min-width:640px;overflow:visible}
.ray-svg text{font-family:Inter,ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif}
.ray-label{font-size:13.5px;fill:var(--anatomy-hi);letter-spacing:.005em}
.ray-label.strong{font-weight:650}
.ray-small{font-size:11.5px;fill:var(--anatomy-mid);letter-spacing:.01em}
.ray-line{fill:none;stroke:var(--anatomy-lit);stroke-width:1.05;stroke-linecap:round;stroke-linejoin:round}
.ray-head{fill:var(--anatomy-lit);stroke:none}
.ray-mirror{fill:none;stroke:var(--anatomy-hi);stroke-width:2.1;stroke-linejoin:round;stroke-linecap:round}
.ray-mirror-body{fill:var(--anatomy-shade-2);stroke:var(--anatomy-lo);stroke-width:.5}
.ray-axis{fill:none;stroke:var(--anatomy-lo);stroke-width:.75;stroke-dasharray:5 5;stroke-linecap:round}
.ray-dim{fill:none;stroke:var(--anatomy-mid);stroke-width:.75}
.ray-dim-dash{fill:none;stroke:var(--anatomy-lo);stroke-width:.6;stroke-dasharray:3 4}
.ray-leader{fill:none;stroke:var(--anatomy-mid);stroke-width:.7;stroke-linecap:round}
.ray-sun{fill:none;stroke:var(--anatomy-hi);stroke-width:1.1;stroke-linecap:round}
.ray-receiver{fill:var(--anatomy-hi);stroke:none}
.ray-focus{fill:var(--anatomy-paper);stroke:var(--anatomy-hi);stroke-width:1.3}
.ray-dot{fill:var(--anatomy-hi)}
`;

export function rayDiagramSvg() {
  const out = [];
  out.push(`<svg class="ray-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Ray diagram of a concave parabolic mirror: parallel incident rays from the Sun reflect and converge at the focal point F, where the receiver absorbs the solar energy.">`);
  out.push(sun());
  out.push(`<path class="ray-axis" d="M110 ${AXIS_Y}H660"/>`);
  out.push(label(650, 211, "principal axis", "ray-label", "start"));
  out.push(mirrorBody());
  // Mirror aperture ends.
  for (const y of [MIRROR_TOP, MIRROR_BOTTOM]) {
    const [x] = mirrorPoint(y);
    out.push(`<path class="ray-mirror" d="M${fmt(x)} ${fmt(y)}H${fmt(x + 7)}"/>`);
  }
  // The four parallel incident rays and their reflected rays.
  for (const y of [110, 145, 295, 330]) out.push(ray(y));
  // Receiver at F, and the convergence point on its front face.
  out.push(`<rect class="ray-receiver" x="${FOCUS_X + 0.5}" y="${AXIS_Y - 25}" width="9" height="50" rx="1.6"/>`);
  out.push(`<circle class="ray-focus" cx="${FOCUS_X}" cy="${AXIS_Y}" r="4.2"/>`);
  out.push(`<circle class="ray-dot" cx="${FOCUS_X}" cy="${AXIS_Y}" r="1.8"/>`);
  // Labels.
  out.push(label(112, 55, "light source: the Sun", "ray-label strong"));
  out.push(label(112, 75, "solar energy", "ray-label"));
  out.push(label(158, 130, "incident rays", "ray-label strong"));
  out.push(label(455, 128, "reflected rays", "ray-label strong"));
  out.push(label(334, 181, "receiver (pot)", "ray-label"));
  out.push(leader([416, 178], [433, 196]));
  out.push(label(306, 261, "focal point F", "ray-label strong"));
  out.push(label(214, 283, "reflected rays converge at F", "ray-small"));
  out.push(leader([390, 256], [FOCUS_X - 5, AXIS_Y + 4]));
  out.push(label(642, 354, "concave mirror", "ray-label strong"));
  out.push(leader([637, 350], [589, 341]));
  // Focal-length dimension.
  out.push(`<path class="ray-dim-dash" d="M${FOCUS_X} ${AXIS_Y + 24}V406M${VERTEX_X} ${AXIS_Y + 24}V406"/>`);
  out.push(`<path class="ray-dim" d="M${FOCUS_X} 398H${VERTEX_X}"/>`);
  out.push(arrowHead([FOCUS_X, 398], [VERTEX_X, 398], 0, 5));
  out.push(arrowHead([VERTEX_X, 398], [FOCUS_X, 398], 0, 5));
  out.push(label(520, 419, "focal length f = 0.60 m", "ray-label", "middle"));
  // A small note in the empty lower-left corner.
  out.push(label(40, 421, "Parallel rays: the Sun is effectively at infinity.", "ray-small"));
  out.push("</svg>");
  return out.join("");
}
