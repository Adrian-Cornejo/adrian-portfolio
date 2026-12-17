import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  DEDICATION_LIMITS,
  buildDedicationUrl,
  isDedicationComplete,
  sanitizeDedication,
  type Dedication,
} from "./dedication";
import { Overlay } from "./Overlay";
import { downloadCanvas, qrFileName, renderQrCard } from "./qrCard";

const COPIED_FEEDBACK_MS = 2000;
const SHARE_TEXT = "🎄 Te dediqué un árbol de Navidad, ábrelo aquí:";

interface DedicationCreatorProps {
  initial?: Partial<Dedication>;
  onClose: () => void;
}

interface SharePack {
  dedication: Dedication;
  url: string;
  card: HTMLCanvasElement;
  preview: string;
}

const inputClass =
  "w-full rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-white placeholder:text-white/40 focus:border-[#f5c542] focus:outline-none";

function CharacterCount({ value, max }: { value: string; max: number }) {
  return (
    <span className="text-xs text-white/50">
      {value.length}/{max}
    </span>
  );
}

export function DedicationCreator({ initial, onClose }: DedicationCreatorProps) {
  const [from, setFrom] = useState(initial?.from ?? "");
  const [to, setTo] = useState(initial?.to ?? "");
  const [message, setMessage] = useState(initial?.message ?? "");
  const [pack, setPack] = useState<SharePack | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(copiedTimer.current), []);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const dedication = sanitizeDedication({ from, to, message });
    if (!isDedicationComplete(dedication)) {
      setError("Escribe de parte de quién es y para quién.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const url = buildDedicationUrl(window.location.origin, dedication);
      const card = await renderQrCard(url, dedication);
      setPack({ dedication, url, card, preview: card.toDataURL("image/png") });
    } catch (cause) {
      console.error(cause);
      setError("No se pudo generar el código QR. Inténtalo de nuevo.");
    } finally {
      setBusy(false);
    }
  };

  const copyLink = async () => {
    if (!pack) return;
    try {
      await navigator.clipboard.writeText(pack.url);
      setCopied(true);
      window.clearTimeout(copiedTimer.current);
      copiedTimer.current = window.setTimeout(() => setCopied(false), COPIED_FEEDBACK_MS);
    } catch (cause) {
      console.error(cause);
      setError("No se pudo copiar. Mantén presionado el enlace para copiarlo.");
    }
  };

  const downloadQr = async () => {
    if (!pack) return;
    try {
      await downloadCanvas(pack.card, qrFileName(pack.dedication));
    } catch (cause) {
      console.error(cause);
      setError("No se pudo descargar la imagen.");
    }
  };

  const share = async () => {
    if (!pack) return;
    const text = SHARE_TEXT;
    try {
      const blob = await new Promise<Blob | null>((resolve) => pack.card.toBlob(resolve, "image/png"));
      const file = blob ? new File([blob], qrFileName(pack.dedication), { type: "image/png" }) : null;
      if (file && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ title: "Árbol de Navidad", text: `${text} ${pack.url}`, files: [file] });
      } else {
        await navigator.share({ title: "Árbol de Navidad", text, url: pack.url });
      }
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === "AbortError") return;
      console.error(cause);
      setError("No se pudo abrir el menú para compartir. Copia el enlace o descarga el QR.");
    }
  };

  if (pack) {
    const canShare = typeof navigator.share === "function";
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${SHARE_TEXT} ${pack.url}`)}`;
    return (
      <Overlay label="Comparte tu árbol" onClose={onClose}>
        <div className="flex flex-col gap-4">
          <h2 className="font-serif text-2xl text-[#f5c542]">¡Listo! Compártelo 🎁</h2>
          <img
            src={pack.preview}
            alt={`Tarjeta con código QR para ${pack.dedication.to}`}
            className="mx-auto w-48 rounded-xl shadow-lg md:w-56"
          />
          <div className="flex gap-2">
            <input readOnly value={pack.url} onFocus={(event) => event.currentTarget.select()} className={`${inputClass} text-xs`} aria-label="Enlace de tu árbol" />
            <button
              type="button"
              onClick={copyLink}
              className="shrink-0 rounded-xl bg-white/15 px-4 text-sm font-medium transition hover:bg-white/25"
            >
              {copied ? "¡Copiado!" : "Copiar"}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={downloadQr}
              className="rounded-full bg-[#f5c542] px-4 py-2.5 text-sm font-semibold text-[#3a0a0f] transition hover:brightness-110"
            >
              Descargar QR
            </button>
            {canShare ? (
              <button
                type="button"
                onClick={share}
                className="rounded-full bg-gradient-to-br from-[#c62a33] to-[#6e0f16] px-4 py-2.5 text-sm font-semibold transition hover:brightness-110"
              >
                Compartir
              </button>
            ) : (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-[#25d366] px-4 py-2.5 text-center text-sm font-semibold text-[#06301a] transition hover:brightness-110"
              >
                WhatsApp
              </a>
            )}
          </div>
          <div className="flex justify-between text-sm">
            <button type="button" onClick={() => setPack(null)} className="text-white/70 underline-offset-4 hover:underline">
              ← Editar
            </button>
            <a href={pack.url} target="_blank" rel="noopener noreferrer" className="text-white/70 underline-offset-4 hover:underline">
              Ver cómo se ve ↗
            </a>
          </div>
          {error && <p className="text-sm text-[#ff8a80]" role="alert">{error}</p>}
        </div>
      </Overlay>
    );
  }

  return (
    <Overlay label="Crea tu dedicatoria" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <h2 className="font-serif text-2xl text-[#f5c542]">Dedica este árbol 🎄</h2>
          <p className="mt-1 text-sm text-white/70">
            Se creará un enlace y un QR. Al abrirlo, la persona verá tu mensaje con música navideña.
          </p>
        </div>
        <label className="flex flex-col gap-1.5">
          <span className="flex justify-between text-sm font-medium">
            De parte de <CharacterCount value={from} max={DEDICATION_LIMITS.name} />
          </span>
          <input
            value={from}
            onChange={(event) => setFrom(event.target.value)}
            maxLength={DEDICATION_LIMITS.name}
            placeholder="Tu nombre"
            required
            autoFocus
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="flex justify-between text-sm font-medium">
            Para <CharacterCount value={to} max={DEDICATION_LIMITS.name} />
          </span>
          <input
            value={to}
            onChange={(event) => setTo(event.target.value)}
            maxLength={DEDICATION_LIMITS.name}
            placeholder="¿A quién se lo dedicas?"
            required
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="flex justify-between text-sm font-medium">
            Mensaje (opcional) <CharacterCount value={message} max={DEDICATION_LIMITS.message} />
          </span>
          <textarea
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            maxLength={DEDICATION_LIMITS.message}
            rows={4}
            placeholder="Escribe tus buenos deseos…"
            className={`${inputClass} resize-none`}
          />
        </label>
        <p className="text-xs text-white/50">
          Tu mensaje viaja dentro del enlace: no se guarda en ningún servidor.
        </p>
        {error && <p className="text-sm text-[#ff8a80]" role="alert">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="xmas-shimmer relative overflow-hidden rounded-full border-2 border-[#f5c542] bg-gradient-to-br from-[#c62a33] to-[#6e0f16] px-6 py-3 font-semibold shadow-lg transition hover:-translate-y-0.5 disabled:opacity-60"
        >
          {busy ? "Creando…" : "Crear enlace y QR ✨"}
        </button>
      </form>
    </Overlay>
  );
}
