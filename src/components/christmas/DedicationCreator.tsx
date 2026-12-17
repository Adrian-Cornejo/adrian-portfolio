import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  DEDICATION_LIMITS,
  buildDedicationUrl,
  isDedicationComplete,
  sanitizeDedication,
  type Dedication,
} from "./dedication";
import { ArrowLeft, Check, Copy, Download, ExternalLink, MessageCircle, QrCode, Share2 } from "lucide-react";
import { Overlay } from "./Overlay";
import { INPUT_CLASSES, buttonClasses } from "../ui/buttonStyles";
import { downloadCanvas, qrFileName, renderQrCard } from "./qrCard";

const COPIED_FEEDBACK_MS = 2000;
const SHARE_TEXT = "Te dediqué un árbol de Navidad, ábrelo aquí:";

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

const inputClass = INPUT_CLASSES;

function CharacterCount({ value, max }: { value: string; max: number }) {
  return (
    <span className="font-mono text-xs text-ink-dim">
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
          <h2 className="font-serif text-2xl font-medium text-ink">¡Listo! Compártelo</h2>
          <img
            src={pack.preview}
            alt={`Tarjeta con código QR para ${pack.dedication.to}`}
            className="mx-auto w-48 border border-border shadow-lg md:w-56"
          />
          <div className="flex gap-2">
            <input readOnly value={pack.url} onFocus={(event) => event.currentTarget.select()} className={`${inputClass} text-xs`} aria-label="Enlace de tu árbol" />
            <button
              type="button"
              onClick={copyLink}
              className={buttonClasses("secondary", "sm", "shrink-0")}
            >
              {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
              {copied ? "¡Copiado!" : "Copiar"}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={downloadQr}
              className={buttonClasses("primary", "md")}
            >
              <Download className="size-5" aria-hidden="true" />
              Descargar QR
            </button>
            {canShare ? (
              <button
                type="button"
                onClick={share}
                className={buttonClasses("outline", "md")}
              >
                <Share2 className="size-5" aria-hidden="true" />
                Compartir
              </button>
            ) : (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonClasses("outline", "md", "hover:border-green-600 hover:text-green-600")}
              >
                <MessageCircle className="size-5" aria-hidden="true" />
                WhatsApp
              </a>
            )}
          </div>
          <div className="flex justify-between text-sm">
            <button type="button" onClick={() => setPack(null)} className="inline-flex items-center gap-1.5 text-ink-dim underline-offset-4 transition-colors hover:text-accent hover:underline">
              <ArrowLeft className="size-4" aria-hidden="true" />
              Editar
            </button>
            <a href={pack.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-ink-dim underline-offset-4 transition-colors hover:text-accent hover:underline">
              Ver cómo se ve
              <ExternalLink className="size-4" aria-hidden="true" />
            </a>
          </div>
          {error && <p className="text-sm text-red-400" role="alert">{error}</p>}
        </div>
      </Overlay>
    );
  }

  return (
    <Overlay label="Crea tu dedicatoria" onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <h2 className="font-serif text-2xl font-medium text-ink">Dedica este árbol</h2>
          <p className="mt-1 text-sm text-ink-dim">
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
        <p className="text-xs text-ink-dim">
          Tu mensaje no se guarda en ningún lado, solo lo verá quien reciba tu enlace.
        </p>
        {error && <p className="text-sm text-red-400" role="alert">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className={buttonClasses("primary", "md")}
        >
          <QrCode className="size-5" aria-hidden="true" />
          {busy ? "Creando…" : "Crear enlace y QR"}
        </button>
      </form>
    </Overlay>
  );
}
