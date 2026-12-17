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
        <span className="animate-bounce text-7xl" aria-hidden="true">
          🎁
        </span>
        <p className="text-sm uppercase tracking-[0.2em] text-white/60">Tienes una sorpresa</p>
        <h2 className="font-serif text-3xl leading-tight">
          <span className="text-[#f5c542]">{dedication.from}</span> te envió un árbol de Navidad
        </h2>
        <p className="text-white/75">
          Para: <strong className="text-white">{dedication.to}</strong>
        </p>
        <button
          type="button"
          onClick={onOpen}
          autoFocus
          className="xmas-shimmer relative mt-2 overflow-hidden rounded-full border-2 border-[#f5c542] bg-gradient-to-br from-[#c62a33] to-[#6e0f16] px-8 py-3 text-lg font-semibold shadow-lg transition hover:-translate-y-0.5"
        >
          Abrir mi regalo 🎄
        </button>
        <p className="text-xs text-white/50">Sube el volumen: tiene música 🎶</p>
      </div>
    </Overlay>
  );
}
