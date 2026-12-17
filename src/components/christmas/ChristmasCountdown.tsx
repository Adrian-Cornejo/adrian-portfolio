import { useEffect, useRef, useState } from "react";
import { TreePine } from "lucide-react";
import { getCountdownState, type CountdownState, type TimeLeft } from "./countdown";

const TICK_MS = 1000;
const DIGITS = 2;

const UNITS: { key: keyof TimeLeft; label: string }[] = [
  { key: "days", label: "días" },
  { key: "hours", label: "horas" },
  { key: "minutes", label: "min" },
  { key: "seconds", label: "seg" },
];

function describe(timeLeft: TimeLeft): string {
  return `${timeLeft.days} días, ${timeLeft.hours} horas y ${timeLeft.minutes} minutos`;
}

function TimeBoxes({ timeLeft }: { timeLeft: TimeLeft }) {
  return (
    <div className="flex gap-2 md:gap-3" aria-hidden="true">
      {UNITS.map(({ key, label }) => (
        <div
          key={key}
          className="flex min-w-14 flex-col items-center border border-border bg-bg px-2 py-1.5 md:min-w-16"
        >
          <span className="font-mono text-2xl font-semibold tabular-nums text-ink md:text-3xl">
            {String(timeLeft[key]).padStart(DIGITS, "0")}
          </span>
          <span className="font-mono text-[10px] uppercase tracking-widest text-ink-dim md:text-xs">{label}</span>
        </div>
      ))}
    </div>
  );
}

interface ChristmasCountdownProps {
  /** Fired once when the countdown reaches Christmas Day while the page is open. */
  onChristmasArrived?: () => void;
}

export function ChristmasCountdown({ onChristmasArrived }: ChristmasCountdownProps) {
  // Rendered only after mount: the server's clock would not match the visitor's.
  const [state, setState] = useState<CountdownState | null>(null);
  const previousPhase = useRef<CountdownState["phase"] | null>(null);

  useEffect(() => {
    const tick = () => setState(getCountdownState(new Date()));
    tick();
    const interval = window.setInterval(tick, TICK_MS);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!state) return;
    if (previousPhase.current === "to-christmas" && state.phase === "christmas-day") onChristmasArrived?.();
    previousPhase.current = state.phase;
  }, [state, onChristmasArrived]);

  if (!state) return null;

  if (state.phase === "christmas-day") {
    return (
      <div className="border border-border bg-surface/90 px-6 py-3 text-center backdrop-blur-sm">
        <p className="flex items-center gap-3 font-serif text-2xl font-medium text-accent-2 md:text-4xl">
          <TreePine className="size-7 md:size-9" aria-hidden="true" />
          ¡Hoy es Navidad!
        </p>
      </div>
    );
  }

  const title = state.phase === "to-christmas" ? "Faltan para Navidad" : `Faltan para el Año Nuevo ${state.year}`;

  return (
    <div
      role="timer"
      aria-label={`${title}: ${describe(state.timeLeft)}`}
      className="flex flex-col items-center gap-2 border border-border bg-surface/90 px-4 py-3 backdrop-blur-sm"
    >
      <p className="font-serif text-sm font-medium text-accent-2 md:text-base">{title}</p>
      <TimeBoxes timeLeft={state.timeLeft} />
    </div>
  );
}
