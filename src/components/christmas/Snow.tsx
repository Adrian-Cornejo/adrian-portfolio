import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Points } from "three";
import { SNOW_AREA, SNOW_COUNT, SNOW_FALL_SPEED, SNOW_HEIGHT } from "./treeConfig";

const FLAKE_SIZE = 0.06;
const SPEED_VARIANTS = 5;
const DRIFT_AMPLITUDE = 0.15;

function createFlakePositions(count: number): Float32Array {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * SNOW_AREA * 2;
    positions[i * 3 + 1] = Math.random() * SNOW_HEIGHT;
    positions[i * 3 + 2] = (Math.random() - 0.5) * SNOW_AREA * 2;
  }
  return positions;
}

interface SnowProps {
  /** Pause falling, e.g. for prefers-reduced-motion. */
  paused?: boolean;
}

export function Snow({ paused = false }: SnowProps) {
  const pointsRef = useRef<Points>(null);
  const positions = useMemo(() => createFlakePositions(SNOW_COUNT), []);

  useFrame(({ clock }, delta) => {
    if (paused || !pointsRef.current) return;
    const attribute = pointsRef.current.geometry.attributes.position;
    const array = attribute.array as Float32Array;
    const time = clock.elapsedTime;
    for (let i = 0; i < SNOW_COUNT; i++) {
      const speed = SNOW_FALL_SPEED * (0.5 + (i % SPEED_VARIANTS) / SPEED_VARIANTS);
      array[i * 3 + 1] -= delta * speed;
      array[i * 3] += Math.sin(time + i) * delta * DRIFT_AMPLITUDE;
      if (array[i * 3 + 1] < 0) array[i * 3 + 1] = SNOW_HEIGHT;
    }
    attribute.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={FLAKE_SIZE} color="#ffffff" transparent opacity={0.85} depthWrite={false} />
    </points>
  );
}
