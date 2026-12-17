import { useMemo } from "react";
import { Environment, Lightformer } from "@react-three/drei";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { BackSide, Color } from "three";
import { BLOOM } from "./treeConfig";

const SKY_RADIUS = 40;
const SKY_COLORS = { top: "#060c1a", horizon: "#1f3156" };
const ENVIRONMENT_RESOLUTION = 128;
const ENVIRONMENT_INTENSITY = 0.6;
const BLOOM_MULTISAMPLING = 4;

const SKY_VERTEX_SHADER = /* glsl */ `
  varying float vHeight;
  void main() {
    vHeight = normalize(position).y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKY_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 topColor;
  uniform vec3 horizonColor;
  varying float vHeight;
  void main() {
    gl_FragColor = vec4(mix(horizonColor, topColor, smoothstep(-0.1, 0.7, vHeight)), 1.0);
    #include <colorspace_fragment>
  }
`;

/** Night-sky gradient rendered inside the scene (bloom needs an opaque frame). */
export function SkyDome() {
  const uniforms = useMemo(
    () => ({
      topColor: { value: new Color(SKY_COLORS.top) },
      horizonColor: { value: new Color(SKY_COLORS.horizon) },
    }),
    [],
  );
  return (
    <mesh>
      <sphereGeometry args={[SKY_RADIUS, 32, 16]} />
      <shaderMaterial
        side={BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={SKY_VERTEX_SHADER}
        fragmentShader={SKY_FRAGMENT_SHADER}
      />
    </mesh>
  );
}

/** Procedural reflections for the ornaments: warm glow from the lights, cool moonlight. No HDR download. */
export function OrnamentReflections() {
  return (
    <Environment resolution={ENVIRONMENT_RESOLUTION} environmentIntensity={ENVIRONMENT_INTENSITY}>
      <Lightformer form="ring" intensity={2.5} color="#ffcf8a" position={[0, 3, 4]} scale={2.5} />
      <Lightformer intensity={1.2} color="#bcd4ff" position={[-5, 4, -2]} scale={[5, 2, 1]} />
      <Lightformer intensity={0.8} color="#ff9a5c" position={[4, 1, -3]} scale={[3, 3, 1]} />
    </Environment>
  );
}

export function GlowEffects() {
  return (
    <EffectComposer multisampling={BLOOM_MULTISAMPLING}>
      <Bloom
        mipmapBlur
        intensity={BLOOM.intensity}
        luminanceThreshold={BLOOM.threshold}
        luminanceSmoothing={BLOOM.smoothing}
        radius={BLOOM.radius}
      />
    </EffectComposer>
  );
}
