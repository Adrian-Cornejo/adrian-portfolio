import type { Vector3Tuple } from "three";

export interface TreeLayer {
  radius: number;
  height: number;
  /** Vertical center of the cone. */
  y: number;
}

/** Stacked cones from bottom to top. */
export const TREE_LAYERS: TreeLayer[] = [
  { radius: 1.7, height: 1.7, y: 1.05 },
  { radius: 1.35, height: 1.5, y: 1.95 },
  { radius: 1.0, height: 1.3, y: 2.75 },
  { radius: 0.62, height: 1.0, y: 3.45 },
];

export const TREE_SEGMENTS = 9;
export const TREE_COLORS = ["#1f5f3f", "#24704a", "#2b8055", "#33905f"];
export const TRUNK = { radius: 0.28, height: 0.6, color: "#6b4226" };

export const STAR_Y = 4.15;
export const STAR_COLOR = "#f5c542";

export const ORNAMENTS_PER_LAYER = [9, 7, 6, 4];
export const ORNAMENT_RADIUS = 0.13;
/** Height of the ornament ring, measured from each cone's base as a fraction of its height. */
export const ORNAMENT_RING_HEIGHT = 0.12;
export const ORNAMENT_COLORS = ["#c0392b", "#c79144", "#3b4a6b", "#ecf0f1", "#8e44ad"];

/** Light strings wound around the tree; each strand is offset evenly around the trunk. */
export const LIGHT_STRANDS = 2;
export const LIGHTS_PER_STRAND = 75;
export const LIGHT_SPIRAL_TURNS = 7;
export const LIGHT_MIN_HEIGHT = 0.35;
export const LIGHT_MAX_HEIGHT = 3.85;
/** Distance the string hangs outside the foliage. */
export const LIGHT_SURFACE_OFFSET = 0.035;
export const LIGHT_SEED = 2026;

export const BULB_RADIUS = 0.03;
/** Vertical stretch so bulbs read as drops instead of balls. */
export const BULB_ELONGATION = 1.6;
export const BULB_SOCKET_COLOR = "#173b25";

/** Classic string-light mix: mostly warm white with colored accents. Weights are relative. */
export const LIGHT_PALETTE: { color: string; weight: number }[] = [
  { color: "#ffcf8a", weight: 5 },
  { color: "#ff3b30", weight: 1.5 },
  { color: "#ffb300", weight: 1.5 },
  { color: "#2e9bff", weight: 1.2 },
  { color: "#30d158", weight: 1.2 },
];
/** Brightness multipliers (over 1 they drive the bloom halo). */
export const LIGHT_GLOW = { base: 1.9, amplitude: 0.8, off: 0.08 };
export const LIGHT_TWINKLE_SPEED = { min: 1.2, max: 3.4 };

export const CABLE_RADIUS = 0.006;
export const CABLE_SAMPLES_PER_TURN = 48;

/** A few real lights near the surface so the bulbs tint the foliage. */
export const FILL_LIGHTS = { count: 6, color: "#ffb867", intensity: 2.2, distance: 2.4, offset: 0.35 };

export const BLOOM = { intensity: 1.4, threshold: 0.85, smoothing: 0.25, radius: 0.75 };

export const SNOW_COUNT = 700;
export const SNOW_AREA = 7;
export const SNOW_HEIGHT = 8;
export const SNOW_FALL_SPEED = 0.6;

export const GROUND_RADIUS = 3.2;

export const GIFTS: { position: Vector3Tuple; size: number; color: string; ribbon: string }[] = [
  { position: [1.3, 0.22, 1.0], size: 0.44, color: "#c0392b", ribbon: "#f5c542" },
  { position: [-1.35, 0.18, 0.85], size: 0.36, color: "#3b4a6b", ribbon: "#ecf0f1" },
  { position: [0.2, 0.16, 1.65], size: 0.32, color: "#c79144", ribbon: "#c0392b" },
];

export const CAMERA_POSITION: Vector3Tuple = [0, 2.9, 8.6];
export const CAMERA_TARGET: Vector3Tuple = [0, 2.35, 0];
export const CAMERA_FOV = 45;
/** On portrait screens the vertical FOV widens so at least this horizontal FOV stays visible. */
export const CAMERA_MIN_HORIZONTAL_FOV = 33;
export const AUTO_ROTATE_SPEED = 0.8;
export const CELEBRATION_ROTATE_SPEED = 4;
export const CELEBRATION_DURATION_MS = 6000;

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const SURFACE_OFFSET = 0.06;

/** Radius of a cone's surface at an absolute height, or 0 when outside the cone. */
function coneRadiusAt(layer: TreeLayer, y: number): number {
  const base = layer.y - layer.height / 2;
  const t = (y - base) / layer.height;
  if (t < 0 || t > 1) return 0;
  return layer.radius * (1 - t);
}

/** Outer silhouette radius of the whole tree at a given height. */
function treeRadiusAt(y: number): number {
  return Math.max(...TREE_LAYERS.map((layer) => coneRadiusAt(layer, y)));
}

export function computeOrnamentPositions(): Vector3Tuple[] {
  const positions: Vector3Tuple[] = [];
  TREE_LAYERS.forEach((layer, layerIndex) => {
    const count = ORNAMENTS_PER_LAYER[layerIndex] ?? 0;
    const y = layer.y - layer.height / 2 + layer.height * ORNAMENT_RING_HEIGHT;
    const radius = coneRadiusAt(layer, y) + SURFACE_OFFSET;
    const phase = layerIndex * GOLDEN_ANGLE;
    for (let i = 0; i < count; i++) {
      const angle = phase + (i / count) * Math.PI * 2;
      positions.push([Math.cos(angle) * radius, y - ORNAMENT_RADIUS, Math.sin(angle) * radius]);
    }
  });
  return positions;
}

/** Point on a strand's spiral; `t` goes from 0 (bottom) to 1 (top). */
function spiralPoint(strand: number, t: number, extraOffset = 0): Vector3Tuple {
  const y = LIGHT_MIN_HEIGHT + t * (LIGHT_MAX_HEIGHT - LIGHT_MIN_HEIGHT);
  const radius = treeRadiusAt(y) + LIGHT_SURFACE_OFFSET + extraOffset;
  const angle = t * LIGHT_SPIRAL_TURNS * Math.PI * 2 + (strand / LIGHT_STRANDS) * Math.PI * 2;
  return [Math.cos(angle) * radius, y, Math.sin(angle) * radius];
}

export function computeBulbPositions(strand: number): Vector3Tuple[] {
  return Array.from({ length: LIGHTS_PER_STRAND }, (_, i) =>
    spiralPoint(strand, i / (LIGHTS_PER_STRAND - 1)),
  );
}

export function computeCablePoints(strand: number): Vector3Tuple[] {
  const samples = Math.ceil(LIGHT_SPIRAL_TURNS * CABLE_SAMPLES_PER_TURN);
  return Array.from({ length: samples + 1 }, (_, i) => spiralPoint(strand, i / samples));
}

export function computeFillLightPositions(): Vector3Tuple[] {
  const { count, offset } = FILL_LIGHTS;
  return Array.from({ length: count }, (_, i) => {
    const t = (i + 0.5) / count;
    const y = LIGHT_MIN_HEIGHT + t * (LIGHT_MAX_HEIGHT - LIGHT_MIN_HEIGHT);
    const radius = treeRadiusAt(y) + offset;
    const angle = i * GOLDEN_ANGLE * 2;
    return [Math.cos(angle) * radius, y, Math.sin(angle) * radius];
  });
}

/** Deterministic PRNG (mulberry32) so the light layout is identical on every visit. */
export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let x = state;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/** The year to wish for: next year once December has started. */
export function upcomingYear(date = new Date()): number {
  const DECEMBER = 11;
  return date.getMonth() === DECEMBER ? date.getFullYear() + 1 : date.getFullYear();
}
