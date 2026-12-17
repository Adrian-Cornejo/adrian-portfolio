import { useState } from "react";
import { useCursor } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import type { Vector3Tuple } from "three";
import { useBounce } from "./useBounce";

const RIBBON_WIDTH_RATIO = 0.18;
const RIBBON_OVERHANG = 1.02;

interface GiftProps {
  position: Vector3Tuple;
  size: number;
  color: string;
  ribbon: string;
}

export function Gift({ position, size, color, ribbon }: GiftProps) {
  const [hovered, setHovered] = useState(false);
  const { ref, trigger } = useBounce(0.35);
  useCursor(hovered);

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    trigger();
  };

  const ribbonWidth = size * RIBBON_WIDTH_RATIO;
  const ribbonLength = size * RIBBON_OVERHANG;

  return (
    <group
      ref={ref}
      position={position}
      onClick={handleClick}
      onPointerOver={(event) => {
        event.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      <mesh castShadow>
        <boxGeometry args={[size, size, size]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
      <mesh>
        <boxGeometry args={[ribbonWidth, ribbonLength, ribbonLength]} />
        <meshStandardMaterial color={ribbon} roughness={0.4} />
      </mesh>
      <mesh>
        <boxGeometry args={[ribbonLength, ribbonLength, ribbonWidth]} />
        <meshStandardMaterial color={ribbon} roughness={0.4} />
      </mesh>
    </group>
  );
}
