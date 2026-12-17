import { useMemo, useRef, useState } from "react";
import { useCursor } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { ExtrudeGeometry, Shape, type Mesh } from "three";
import { STAR_COLOR, STAR_Y } from "./treeConfig";
import { useBounce } from "./useBounce";

const STAR_POINTS = 5;
const STAR_OUTER_RADIUS = 0.42;
const STAR_INNER_RADIUS = 0.18;
const STAR_DEPTH = 0.1;
const STAR_SPIN_SPEED = 0.9;
const STAR_GLOW = { idle: 1.6, active: 3.5 };
const STAR_LIGHT = { idle: 1.5, active: 6, distance: 6 };

function createStarGeometry(): ExtrudeGeometry {
  const shape = new Shape();
  const vertexCount = STAR_POINTS * 2;
  for (let i = 0; i < vertexCount; i++) {
    const radius = i % 2 === 0 ? STAR_OUTER_RADIUS : STAR_INNER_RADIUS;
    const angle = (i / vertexCount) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geometry = new ExtrudeGeometry(shape, {
    depth: STAR_DEPTH,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  geometry.center();
  return geometry;
}

interface StarProps {
  active: boolean;
  onActivate: () => void;
}

export function Star({ active, onActivate }: StarProps) {
  const geometry = useMemo(createStarGeometry, []);
  const meshRef = useRef<Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const { ref, trigger } = useBounce(0.6);
  useCursor(hovered);

  useFrame((_, delta) => {
    if (meshRef.current) meshRef.current.rotation.y += delta * STAR_SPIN_SPEED * (active ? 3 : 1);
  });

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    trigger();
    onActivate();
  };

  return (
    <group ref={ref} position={[0, STAR_Y, 0]}>
      <mesh
        ref={meshRef}
        geometry={geometry}
        onClick={handleClick}
        onPointerOver={(event) => {
          event.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
      >
        <meshStandardMaterial
          color={STAR_COLOR}
          emissive={STAR_COLOR}
          emissiveIntensity={active ? STAR_GLOW.active : STAR_GLOW.idle}
          metalness={0.4}
          roughness={0.3}
          toneMapped={false}
        />
      </mesh>
      <pointLight
        color={STAR_COLOR}
        intensity={active ? STAR_LIGHT.active : STAR_LIGHT.idle}
        distance={STAR_LIGHT.distance}
      />
    </group>
  );
}
