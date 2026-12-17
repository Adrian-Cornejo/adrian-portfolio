import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { PerspectiveCamera } from "three";
import { OrbitControls } from "@react-three/drei";
import { Sparkles } from "lucide-react";
import { buttonClasses } from "../ui/buttonStyles";
import { ChristmasCountdown } from "./ChristmasCountdown";
import { DedicationCard } from "./DedicationCard";
import { parseDedication, type Dedication } from "./dedication";
import { ExperienceActions } from "./ExperienceActions";
import { Gift } from "./Gift";
import { GiftIntro } from "./GiftIntro";
import { useMusicBox } from "./useMusicBox";
import { GlowEffects, OrnamentReflections, SkyDome } from "./SceneAtmosphere";
import { Ornament } from "./Ornament";
import { Snow } from "./Snow";
import { Star } from "./Star";
import { TreeLights } from "./TreeLights";
import {
  AUTO_ROTATE_SPEED,
  CAMERA_FOV,
  CAMERA_MIN_HORIZONTAL_FOV,
  CAMERA_POSITION,
  CAMERA_TARGET,
  CELEBRATION_DURATION_MS,
  CELEBRATION_ROTATE_SPEED,
  GIFTS,
  GROUND_RADIUS,
  TREE_COLORS,
  TREE_LAYERS,
  TREE_SEGMENTS,
  TRUNK,
  computeOrnamentPositions,
  upcomingYear,
} from "./treeConfig";

/** Lazy so the QR library only downloads when someone creates a dedication. */
const DedicationCreator = lazy(() =>
  import("./DedicationCreator").then((module) => ({ default: module.DedicationCreator })),
);

type Panel = "none" | "gift" | "message" | "create";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const MIN_POLAR_ANGLE = Math.PI / 4;
const MAX_POLAR_ANGLE = Math.PI / 1.9;
/** Capped below 2 because bloom is full-screen work on high-density phone screens. */
const MAX_DEVICE_PIXEL_RATIO: [number, number] = [1, 1.5];

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia(REDUCED_MOTION_QUERY);
    setReduced(query.matches);
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

function TreeBody() {
  return (
    <group>
      <mesh position={[0, TRUNK.height / 2, 0]} castShadow>
        <cylinderGeometry args={[TRUNK.radius, TRUNK.radius * 1.15, TRUNK.height, 12]} />
        <meshStandardMaterial color={TRUNK.color} roughness={0.9} />
      </mesh>
      {TREE_LAYERS.map((layer, index) => (
        <mesh key={index} position={[0, layer.y, 0]} castShadow receiveShadow>
          <coneGeometry args={[layer.radius, layer.height, TREE_SEGMENTS]} />
          <meshStandardMaterial color={TREE_COLORS[index]} roughness={0.8} flatShading />
        </mesh>
      ))}
    </group>
  );
}

const DEGREES_TO_RADIANS = Math.PI / 180;

/** Keeps the tree's full width in view on portrait (phone) screens by widening the vertical FOV. */
function ResponsiveFov() {
  const camera = useThree((state) => state.camera);
  const aspect = useThree((state) => state.size.width / state.size.height);

  useEffect(() => {
    if (!(camera instanceof PerspectiveCamera)) return;
    const minHorizontal = CAMERA_MIN_HORIZONTAL_FOV * DEGREES_TO_RADIANS;
    const fittedVertical = 2 * Math.atan(Math.tan(minHorizontal / 2) / aspect) / DEGREES_TO_RADIANS;
    camera.fov = Math.max(CAMERA_FOV, fittedVertical);
    camera.updateProjectionMatrix();
  }, [camera, aspect]);

  return null;
}

function SnowGround() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <circleGeometry args={[GROUND_RADIUS, 48]} />
      <meshStandardMaterial color="#eef3f8" roughness={1} />
    </mesh>
  );
}

interface ChristmasTreeProps {
  /** Taller canvas for the standalone /navidad page. */
  fullscreen?: boolean;
}

export default function ChristmasTree({ fullscreen = false }: ChristmasTreeProps) {
  const ornamentPositions = useMemo(computeOrnamentPositions, []);
  const totalOrnaments = ornamentPositions.length;
  const [touchedCount, setTouchedCount] = useState(0);
  const [lightsOn, setLightsOn] = useState(true);
  const [celebrating, setCelebrating] = useState(false);
  const [showGreeting, setShowGreeting] = useState(false);
  const celebrationTimer = useRef<number | undefined>(undefined);
  const reducedMotion = usePrefersReducedMotion();
  const music = useMusicBox();
  const [dedication, setDedication] = useState<Dedication | null>(null);
  const [panel, setPanel] = useState<Panel>("none");

  // Read on mount: the page is prerendered, so the query string is only known in the browser.
  useEffect(() => {
    const fromLink = parseDedication(window.location.search);
    if (!fromLink) return;
    setDedication(fromLink);
    setPanel("gift");
  }, []);

  const celebrate = useCallback(() => {
    setCelebrating(true);
    setShowGreeting(true);
    setLightsOn(true);
    window.clearTimeout(celebrationTimer.current);
    celebrationTimer.current = window.setTimeout(() => setCelebrating(false), CELEBRATION_DURATION_MS);
  }, []);

  useEffect(() => () => window.clearTimeout(celebrationTimer.current), []);

  const handleOrnamentTouched = useCallback(() => setTouchedCount((count) => count + 1), []);

  useEffect(() => {
    if (touchedCount === totalOrnaments) celebrate();
  }, [touchedCount, totalOrnaments, celebrate]);

  const rotateSpeed = celebrating ? CELEBRATION_ROTATE_SPEED : AUTO_ROTATE_SPEED;

  const openGift = () => {
    void music.play();
    celebrate();
    setPanel("message");
  };

  const closePanel = useCallback(() => setPanel("none"), []);
  const greeting = dedication
    ? `¡Feliz Navidad, ${dedication.to}!`
    : `¡Feliz Navidad y próspero ${upcomingYear()}!`;

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl bg-gradient-to-b from-[#0b1426] via-[#13213d] to-[#1f3156] shadow-xl ${
        fullscreen ? "h-[100svh] rounded-none" : "h-[70vh] min-h-[440px] max-h-[720px]"
      }`}
    >
      <Canvas
        shadows
        dpr={MAX_DEVICE_PIXEL_RATIO}
        camera={{ position: CAMERA_POSITION, fov: CAMERA_FOV }}
        aria-label="Árbol de Navidad 3D interactivo"
      >
        <ResponsiveFov />
        <SkyDome />
        <OrnamentReflections />
        <ambientLight intensity={0.25} />
        <directionalLight
          position={[4, 7, 5]}
          color="#cfdcff"
          intensity={0.8}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <hemisphereLight args={["#bcd4ff", "#1f3156", 0.3]} />

        <TreeBody />
        {ornamentPositions.map((position, index) => (
          <Ornament
            key={index}
            position={position}
            initialColorIndex={index}
            onFirstTouch={handleOrnamentTouched}
          />
        ))}
        <TreeLights on={lightsOn} />
        <Star active={celebrating} onActivate={celebrate} />
        {GIFTS.map((gift, index) => (
          <Gift key={index} {...gift} />
        ))}
        <SnowGround />
        <Snow paused={reducedMotion} />

        <OrbitControls
          target={CAMERA_TARGET}
          enablePan={false}
          enableZoom={false}
          minPolarAngle={MIN_POLAR_ANGLE}
          maxPolarAngle={MAX_POLAR_ANGLE}
          autoRotate={!reducedMotion}
          autoRotateSpeed={rotateSpeed}
          enableDamping
        />
        <GlowEffects />
      </Canvas>

      <div className="pointer-events-none absolute inset-x-0 top-16 flex justify-center px-4 lg:top-4">
        <ChristmasCountdown onChristmasArrived={celebrate} />
      </div>

      {showGreeting && (
        <div className="pointer-events-none absolute inset-x-0 bottom-28 flex justify-center px-4 md:bottom-20">
          <p className="flex items-center gap-3 border border-border bg-surface/90 px-6 py-3 text-center font-serif text-xl font-medium text-accent-2 backdrop-blur-sm md:text-3xl">
            <Sparkles className="size-6 shrink-0 md:size-8" aria-hidden="true" />
            {greeting}
          </p>
        </div>
      )}

      <ExperienceActions
        musicPlaying={music.playing}
        onToggleMusic={music.toggle}
        onCreate={() => setPanel("create")}
        onShowMessage={dedication ? () => setPanel("message") : undefined}
      />

      {dedication && panel === "gift" && <GiftIntro dedication={dedication} onOpen={openGift} />}
      {dedication && panel === "message" && (
        <DedicationCard dedication={dedication} onClose={closePanel} onCreateOwn={() => setPanel("create")} />
      )}
      {panel === "create" && (
        <Suspense fallback={null}>
          <DedicationCreator
            initial={dedication ? { to: dedication.from } : undefined}
            onClose={closePanel}
          />
        </Suspense>
      )}

      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-3 p-4 font-sans text-sm text-ink md:flex-row md:justify-between">
        <p className="text-center md:text-left">
          Arrastra para girar · Toca las esferas · Toca la estrella
        </p>
        <div className="flex items-center gap-3">
          <span className="font-mono" aria-live="polite">
            {touchedCount}/{totalOrnaments} esferas
          </span>
          <button
            type="button"
            onClick={() => setLightsOn((on) => !on)}
            aria-pressed={lightsOn}
            className={buttonClasses("secondary", "sm")}
          >
            {lightsOn ? "Apagar luces" : "Encender luces"}
          </button>
        </div>
      </div>
    </div>
  );
}
