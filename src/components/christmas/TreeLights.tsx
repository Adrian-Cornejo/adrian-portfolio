import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { MeshStandardMaterial } from "three";
import {
  LIGHT_COLORS,
  LIGHT_RADIUS,
  LIGHT_TWINKLE_SPEED,
  computeLightPositions,
} from "./treeConfig";

const GLOW_BASE = 1.4;
const GLOW_AMPLITUDE = 1.1;
const GLOW_OFF = 0.05;
const PHASE_STEP = 1.7;

interface TreeLightsProps {
  on: boolean;
}

export function TreeLights({ on }: TreeLightsProps) {
  const positions = useMemo(computeLightPositions, []);
  const materials = useRef<MeshStandardMaterial[]>([]);

  useFrame(({ clock }) => {
    const time = clock.elapsedTime;
    materials.current.forEach((material, index) => {
      material.emissiveIntensity = on
        ? GLOW_BASE + Math.sin(time * LIGHT_TWINKLE_SPEED + index * PHASE_STEP) * GLOW_AMPLITUDE
        : GLOW_OFF;
    });
  });

  return (
    <group>
      {positions.map((position, index) => {
        const color = LIGHT_COLORS[index % LIGHT_COLORS.length];
        return (
          <mesh key={index} position={position}>
            <sphereGeometry args={[LIGHT_RADIUS, 10, 10]} />
            <meshStandardMaterial
              ref={(material) => {
                if (material) materials.current[index] = material;
              }}
              color={color}
              emissive={color}
              toneMapped={false}
            />
          </mesh>
        );
      })}
    </group>
  );
}
