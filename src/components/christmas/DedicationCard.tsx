import { Gift, Heart, TreePine } from "lucide-react";
import { buttonClasses } from "../ui/buttonStyles";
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
        <p className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-ink-dim">
          <Heart className="size-4 text-accent-2" aria-hidden="true" />
          Una dedicatoria
        </p>
        <h2 className="font-serif text-3xl font-medium text-accent-2">Para {dedication.to}</h2>
        <p className="whitespace-pre-line break-words font-serif text-xl leading-relaxed text-ink">{message}</p>
        <p className="text-right text-ink-dim">
          Con cariño, <strong className="font-semibold text-ink">{dedication.from}</strong>
        </p>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <button type="button" onClick={onClose} className={buttonClasses("primary", "md", "flex-1")}>
            <TreePine className="size-5" aria-hidden="true" />
            Ver mi árbol
          </button>
          <button type="button" onClick={onCreateOwn} className={buttonClasses("outline", "md", "flex-1")}>
            <Gift className="size-5" aria-hidden="true" />
            Crear uno para alguien
          </button>
        </div>
      </div>
    </Overlay>
  );
}
