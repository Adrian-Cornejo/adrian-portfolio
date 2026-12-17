import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  CatmullRomCurve3,
  Color,
  Object3D,
  TubeGeometry,
  Vector3,
  type InstancedMesh,
  type PointLight,
  type Vector3Tuple,
} from "three";
import {
  BULB_ELONGATION,
  BULB_RADIUS,
  BULB_SOCKET_COLOR,
  CABLE_RADIUS,
  FILL_LIGHTS,
  LIGHT_GLOW,
  LIGHT_PALETTE,
  LIGHT_SEED,
  LIGHT_STRANDS,
  LIGHT_TWINKLE_SPEED,
  computeBulbPositions,
  computeCablePoints,
  computeFillLightPositions,
  seededRandom,
} from "./treeConfig";

const SOCKET_HEIGHT_RATIO = 0.9;
const SOCKET_WIDTH_RATIO = 0.55;
const CABLE_RADIAL_SEGMENTS = 4;
const HARMONIC_RATIO = 2.7;
const HARMONIC_WEIGHT = 0.35;
const FILL_FLICKER = { speed: 1.3, depth: 0.2 };
const FALLBACK_COLOR = "#ffffff";

interface Bulb {
  position: Vector3Tuple;
  /** Linear color normalized to unit luminance so every hue blooms evenly. */
  color: Color;
  phase: number;
  speed: number;
}

function luminance(color: Color): number {
  return 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b;
}

function pickPaletteColor(roll: number): string {
  const total = LIGHT_PALETTE.reduce((sum, entry) => sum + entry.weight, 0);
  let threshold = roll * total;
  for (const entry of LIGHT_PALETTE) {
    threshold -= entry.weight;
    if (threshold <= 0) return entry.color;
  }
  return LIGHT_PALETTE.at(-1)?.color ?? FALLBACK_COLOR;
}

function createBulbs(): Bulb[] {
  const random = seededRandom(LIGHT_SEED);
  const positions = Array.from({ length: LIGHT_STRANDS }, (_, strand) => computeBulbPositions(strand)).flat();
  return positions.map((position) => {
    const color = new Color(pickPaletteColor(random()));
    color.multiplyScalar(1 / Math.max(luminance(color), Number.EPSILON));
    const { min, max } = LIGHT_TWINKLE_SPEED;
    return { position, color, phase: random() * Math.PI * 2, speed: min + random() * (max - min) };
  });
}

/** Two detuned sine waves read as an irregular, incandescent-like shimmer. */
function twinkle(time: number, bulb: Bulb): number {
  const primary = Math.sin(time * bulb.speed + bulb.phase);
  const harmonic = Math.sin(time * bulb.speed * HARMONIC_RATIO + bulb.phase * 1.3);
  const wave = primary * (1 - HARMONIC_WEIGHT) + harmonic * HARMONIC_WEIGHT;
  return LIGHT_GLOW.base + wave * LIGHT_GLOW.amplitude;
}

function createCableGeometry(strand: number): TubeGeometry {
  const points = computeCablePoints(strand).map((point) => new Vector3(...point));
  const curve = new CatmullRomCurve3(points);
  return new TubeGeometry(curve, points.length * 2, CABLE_RADIUS, CABLE_RADIAL_SEGMENTS, false);
}

interface TreeLightsProps {
  on: boolean;
}

export function TreeLights({ on }: TreeLightsProps) {
  const bulbs = useMemo(createBulbs, []);
  const cables = useMemo(() => Array.from({ length: LIGHT_STRANDS }, (_, strand) => createCableGeometry(strand)), []);
  const fillPositions = useMemo(computeFillLightPositions, []);
  const bulbMesh = useRef<InstancedMesh>(null);
  const socketMesh = useRef<InstancedMesh>(null);
  const fillLights = useRef<PointLight[]>([]);
  const scratchColor = useMemo(() => new Color(), []);

  useEffect(() => () => cables.forEach((geometry) => geometry.dispose()), [cables]);

  useLayoutEffect(() => {
    const bulbsInstanced = bulbMesh.current;
    const socketsInstanced = socketMesh.current;
    if (!bulbsInstanced || !socketsInstanced) return;
    const dummy = new Object3D();
    const socketLift = BULB_RADIUS * BULB_ELONGATION;
    bulbs.forEach((bulb, index) => {
      dummy.position.set(...bulb.position);
      dummy.scale.set(1, BULB_ELONGATION, 1);
      dummy.updateMatrix();
      bulbsInstanced.setMatrixAt(index, dummy.matrix);
      bulbsInstanced.setColorAt(index, bulb.color);

      dummy.position.y += socketLift;
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      socketsInstanced.setMatrixAt(index, dummy.matrix);
    });
    bulbsInstanced.instanceMatrix.needsUpdate = true;
    socketsInstanced.instanceMatrix.needsUpdate = true;
  }, [bulbs]);

  useFrame(({ clock }) => {
    const mesh = bulbMesh.current;
    if (!mesh?.instanceColor) return;
    const time = clock.elapsedTime;
    bulbs.forEach((bulb, index) => {
      const brightness = on ? twinkle(time, bulb) : LIGHT_GLOW.off;
      mesh.setColorAt(index, scratchColor.copy(bulb.color).multiplyScalar(brightness));
    });
    mesh.instanceColor.needsUpdate = true;

    fillLights.current.forEach((light, index) => {
      const flicker = 1 - FILL_FLICKER.depth + Math.sin(time * FILL_FLICKER.speed + index) * FILL_FLICKER.depth;
      light.intensity = on ? FILL_LIGHTS.intensity * flicker : 0;
    });
  });

  return (
    <group>
      {cables.map((geometry, strand) => (
        <mesh key={strand} geometry={geometry}>
          <meshStandardMaterial color={BULB_SOCKET_COLOR} roughness={0.7} />
        </mesh>
      ))}

      <instancedMesh ref={bulbMesh} args={[undefined, undefined, bulbs.length]}>
        <sphereGeometry args={[BULB_RADIUS, 10, 8]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>

      <instancedMesh ref={socketMesh} args={[undefined, undefined, bulbs.length]}>
        <cylinderGeometry
          args={[BULB_RADIUS * SOCKET_WIDTH_RATIO, BULB_RADIUS * SOCKET_WIDTH_RATIO, BULB_RADIUS * SOCKET_HEIGHT_RATIO, 6]}
        />
        <meshStandardMaterial color={BULB_SOCKET_COLOR} roughness={0.6} />
      </instancedMesh>

      {fillPositions.map((position, index) => (
        <pointLight
          key={index}
          ref={(light) => {
            if (light) fillLights.current[index] = light;
          }}
          position={position}
          color={FILL_LIGHTS.color}
          distance={FILL_LIGHTS.distance}
          decay={2}
        />
      ))}
    </group>
  );
}
