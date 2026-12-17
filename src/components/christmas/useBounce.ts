import { useCallback, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";

const BOUNCE_DECAY_PER_SECOND = 1.6;
const BOUNCE_OSCILLATIONS = 3;
const DEFAULT_STRENGTH = 0.45;

/** Springy scale "pop" for a group, fired with `trigger()`. */
export function useBounce(strength = DEFAULT_STRENGTH) {
  const ref = useRef<Group>(null);
  const energy = useRef(0);

  useFrame((_, delta) => {
    if (!ref.current || energy.current === 0) return;
    energy.current = Math.max(0, energy.current - delta * BOUNCE_DECAY_PER_SECOND);
    const wave = Math.sin((1 - energy.current) * Math.PI * 2 * BOUNCE_OSCILLATIONS);
    ref.current.scale.setScalar(1 + wave * energy.current * strength);
  });

  const trigger = useCallback(() => {
    energy.current = 1;
  }, []);

  return { ref, trigger };
}
