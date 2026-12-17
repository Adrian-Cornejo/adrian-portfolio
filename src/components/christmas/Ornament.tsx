import { useState } from "react";
import { useCursor } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import type { Vector3Tuple } from "three";
import { ORNAMENT_COLORS, ORNAMENT_RADIUS } from "./treeConfig";
import { useBounce } from "./useBounce";

const CAP_COLOR = "#d4af37";

interface OrnamentProps {
  position: Vector3Tuple;
  initialColorIndex: number;
  onFirstTouch: () => void;
}

export function Ornament({ position, initialColorIndex, onFirstTouch }: OrnamentProps) {
  const [colorIndex, setColorIndex] = useState(initialColorIndex % ORNAMENT_COLORS.length);
  const [touched, setTouched] = useState(false);
  const [hovered, setHovered] = useState(false);
  const { ref, trigger } = useBounce();
  useCursor(hovered);

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    trigger();
    setColorIndex((current) => (current + 1) % ORNAMENT_COLORS.length);
    if (!touched) {
      setTouched(true);
      onFirstTouch();
    }
  };

  const color = ORNAMENT_COLORS[colorIndex];

  return (
    <group ref={ref} position={position}>
      <mesh
        castShadow
        onClick={handleClick}
        onPointerOver={(event) => {
          event.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        <sphereGeometry args={[ORNAMENT_RADIUS, 24, 24]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={touched ? 0.35 : 0.05}
          metalness={0.55}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[0, ORNAMENT_RADIUS, 0]}>
        <cylinderGeometry args={[0.035, 0.035, 0.06, 8]} />
        <meshStandardMaterial color={CAP_COLOR} metalness={0.8} roughness={0.3} />
      </mesh>
    </group>
  );
}
