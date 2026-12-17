import { buttonClasses } from "../ui/buttonStyles";
import type { Dedication } from "./dedication";
import { Overlay } from "./Overlay";

interface GiftIntroProps {
  dedication: Dedication;
  /** Called from the click, so it may start audio. */
  onOpen: () => void;
}

export function GiftIntro({ dedication, onOpen }: GiftIntroProps) {
  return (
    <Overlay label={`Regalo de ${dedication.from}`}>
      <div className="flex flex-col items-center gap-5 text-center">
        <span className="animate-bounce text-6xl" aria-hidden="true">
          🎁
        </span>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-ink-dim">Tienes una sorpresa</p>
        <h2 className="font-serif text-3xl font-medium leading-tight">
          <span className="text-accent-2">{dedication.from}</span> te envió un árbol de Navidad
        </h2>
        <p className="text-ink-dim">
          Para: <strong className="font-semibold text-ink">{dedication.to}</strong>
        </p>
        <button type="button" onClick={onOpen} autoFocus className={buttonClasses("primary", "md", "mt-2 w-full sm:w-auto")}>
          Abrir mi regalo 🎄
        </button>
        <p className="text-xs text-ink-dim">Sube el volumen: tiene música 🎶</p>
      </div>
    </Overlay>
  );
}
