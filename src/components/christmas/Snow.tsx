import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CanvasTexture, type Points } from "three";
import { SNOW_AREA, SNOW_COUNT, SNOW_FALL_SPEED, SNOW_HEIGHT } from "./treeConfig";

const FLAKE_SIZE = 0.07;
const SPEED_VARIANTS = 5;
const DRIFT_AMPLITUDE = 0.15;
const FLAKE_TEXTURE_SIZE = 64;

/** Soft round sprite so flakes are discs with a feathered edge, not squares. */
function createFlakeTexture(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = FLAKE_TEXTURE_SIZE;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas 2D context unavailable for snow texture");
  const center = FLAKE_TEXTURE_SIZE / 2;
  const gradient = context.createRadialGradient(center, center, 0, center, center, center);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.5, "rgba(255,255,255,0.8)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, FLAKE_TEXTURE_SIZE, FLAKE_TEXTURE_SIZE);
  return new CanvasTexture(canvas);
}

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
  const flakeTexture = useMemo(createFlakeTexture, []);
  useEffect(() => () => flakeTexture.dispose(), [flakeTexture]);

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
      <pointsMaterial
        size={FLAKE_SIZE}
        map={flakeTexture}
        color="#ffffff"
        transparent
        opacity={0.8}
        depthWrite={false}
      />
    </points>
  );
}
