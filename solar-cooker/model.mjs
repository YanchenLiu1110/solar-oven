// Optical and mechanical model for the 1.2 m point-focus solar cooker.
// One world unit is one centimetre. The dish opens upward for the drawing;
// in use the altitude–azimuth mount turns its optical axis toward the Sun.

export const FOCAL_LENGTH = 60;          // cm, vertex to focal point
export const APERTURE_RADIUS = 60;       // cm
export const APERTURE_DIAMETER = 2 * APERTURE_RADIUS;
export const VERTEX_Z = 159;             // cm above the floor
export const RIM_Z = VERTEX_Z + (APERTURE_RADIUS * APERTURE_RADIUS) / (4 * FOCAL_LENGTH);
export const FOCUS_Z = VERTEX_Z + FOCAL_LENGTH;
export const FOCUS = [0, 0, FOCUS_Z];
export const F_NUMBER = FOCAL_LENGTH / APERTURE_DIAMETER;
export const RIM_ANGLE_DEG = (2 * Math.atan(APERTURE_RADIUS / FOCAL_LENGTH) * 180) / Math.PI;

// Paraboloid with the vertex at (0, 0, VERTEX_Z), opening along +z.
export const surfaceZ = (r) => VERTEX_Z + (r * r) / (4 * FOCAL_LENGTH);

// Inward (cavity-facing) unit normal of the paraboloid at polar (r, theta).
export function mirrorNormal(r, theta) {
  const slope = r / (2 * FOCAL_LENGTH);
  const nx = -slope * Math.cos(theta);
  const ny = -slope * Math.sin(theta);
  const length = Math.hypot(nx, ny, 1);
  return [nx / length, ny / length, 1 / length];
}

// A ray parallel to the axis hits the dish at (r, theta); the reflected ray
// must pass through FOCUS. Return both points for drawing and checking.
export function mirrorHit(r, theta) {
  return [r * Math.cos(theta), r * Math.sin(theta), surfaceZ(r)];
}

export function reflectionAtVertex(r, theta) {
  const point = mirrorHit(r, theta);
  const normal = mirrorNormal(r, theta);
  const incident = [0, 0, -1];
  const dot = incident[0] * normal[0] + incident[1] * normal[1] + incident[2] * normal[2];
  const reflected = [
    incident[0] - 2 * dot * normal[0],
    incident[1] - 2 * dot * normal[1],
    incident[2] - 2 * dot * normal[2],
  ];
  return { point, normal, incident, reflected };
}

export const SPEC = {
  aperture: APERTURE_DIAMETER / 100,
  focalLength: FOCAL_LENGTH / 100,
  rimAngleDeg: RIM_ANGLE_DEG,
  fNumber: F_NUMBER,
  apertureArea: Math.PI * (APERTURE_RADIUS / 100) ** 2,
  depth: (RIM_Z - VERTEX_Z) / 100,
};

export default {
  FOCAL_LENGTH,
  APERTURE_RADIUS,
  APERTURE_DIAMETER,
  VERTEX_Z,
  RIM_Z,
  FOCUS_Z,
  FOCUS,
  F_NUMBER,
  RIM_ANGLE_DEG,
  surfaceZ,
  mirrorNormal,
  mirrorHit,
  reflectionAtVertex,
  SPEC,
};
