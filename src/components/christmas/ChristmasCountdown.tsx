import { useEffect, useRef, useState } from "react";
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
          className="flex min-w-14 flex-col items-center rounded-xl border border-white/15 bg-white/10 px-2 py-1.5 md:min-w-16"
        >
          <span className="font-mono text-2xl font-semibold tabular-nums text-white md:text-3xl">
            {String(timeLeft[key]).padStart(DIGITS, "0")}
          </span>
          <span className="text-[10px] uppercase tracking-widest text-white/60 md:text-xs">{label}</span>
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
      <div className="rounded-2xl border border-[#f5c542]/40 bg-black/40 px-6 py-3 text-center backdrop-blur-sm">
        <p className="font-serif text-2xl text-[#f5c542] md:text-4xl">¡Hoy es Navidad! 🎄</p>
      </div>
    );
  }

  const title = state.phase === "to-christmas" ? "Faltan para Navidad" : `Faltan para el Año Nuevo ${state.year}`;

  return (
    <div
      role="timer"
      aria-label={`${title}: ${describe(state.timeLeft)}`}
      className="flex flex-col items-center gap-2 rounded-2xl border border-white/10 bg-black/35 px-4 py-3 backdrop-blur-sm"
    >
      <p className="font-serif text-sm text-[#f5c542] md:text-base">{title}</p>
      <TimeBoxes timeLeft={state.timeLeft} />
    </div>
  );
}
