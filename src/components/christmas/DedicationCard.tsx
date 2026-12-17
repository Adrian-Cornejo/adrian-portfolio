import type { Dedication } from "./dedication";
import { Overlay } from "./Overlay";
import { upcomingYear } from "./treeConfig";

interface DedicationCardProps {
  dedication: Dedication;
  onClose: () => void;
  onCreateOwn: () => void;
}

export function DedicationCard({ dedication, onClose, onCreateOwn }: DedicationCardProps) {
  const message =
    dedication.message || `¡Te deseo una muy Feliz Navidad y un próspero ${upcomingYear()} lleno de alegría!`;

  return (
    <Overlay label={`Mensaje de ${dedication.from} para ${dedication.to}`} onClose={onClose}>
      <div className="flex flex-col gap-5">
        <p className="text-sm uppercase tracking-[0.2em] text-white/60">💌 Una dedicatoria</p>
        <h2 className="font-serif text-3xl text-[#f5c542]">Para {dedication.to}</h2>
        <p className="whitespace-pre-line break-words font-serif text-xl leading-relaxed text-white/90">{message}</p>
        <p className="text-right text-white/75">
          Con cariño, <strong className="text-white">{dedication.from}</strong>
        </p>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-full bg-[#f5c542] px-5 py-2.5 font-semibold text-[#3a0a0f] transition hover:brightness-110"
          >
            Ver mi árbol 🎄
          </button>
          <button
            type="button"
            onClick={onCreateOwn}
            className="flex-1 rounded-full border border-white/30 px-5 py-2.5 font-medium transition hover:bg-white/10"
          >
            Crear uno para alguien
          </button>
        </div>
      </div>
    </Overlay>
  );
}
