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

export const LIGHT_COUNT = 46;
export const LIGHT_RADIUS = 0.045;
export const LIGHT_SPIRAL_TURNS = 5;
export const LIGHT_COLORS = ["#ffd166", "#ff6b6b", "#4dd4ff", "#9bff8a"];
export const LIGHT_TWINKLE_SPEED = 3;
export const LIGHT_MIN_HEIGHT = 0.4;
export const LIGHT_MAX_HEIGHT = 3.8;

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

export const CAMERA_POSITION: Vector3Tuple = [0, 2.6, 7.2];
export const CAMERA_TARGET: Vector3Tuple = [0, 2, 0];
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

export function computeLightPositions(): Vector3Tuple[] {
  const positions: Vector3Tuple[] = [];
  for (let i = 0; i < LIGHT_COUNT; i++) {
    const t = i / (LIGHT_COUNT - 1);
    const y = LIGHT_MIN_HEIGHT + t * (LIGHT_MAX_HEIGHT - LIGHT_MIN_HEIGHT);
    const radius = treeRadiusAt(y) + SURFACE_OFFSET / 2;
    const angle = t * LIGHT_SPIRAL_TURNS * Math.PI * 2;
    positions.push([Math.cos(angle) * radius, y, Math.sin(angle) * radius]);
  }
  return positions;
}

/** The year to wish for: next year once December has started. */
export function upcomingYear(date = new Date()): number {
  const DECEMBER = 11;
  return date.getMonth() === DECEMBER ? date.getFullYear() + 1 : date.getFullYear();
}
