import { useEffect, type ReactNode } from "react";

interface OverlayProps {
  label: string;
  onClose?: () => void;
  children: ReactNode;
}

/** Centered dialog over the 3D scene, styled like the portfolio's Card. Escape and backdrop clicks close it when `onClose` is given. */
export function Overlay({ label, onClose, children }: OverlayProps) {
  useEffect(() => {
    if (!onClose) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      className="absolute inset-0 z-40 flex items-center justify-center overflow-y-auto bg-bg/60 p-4 backdrop-blur-sm"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className="relative my-auto w-full max-w-md border border-border bg-surface p-6 font-sans text-ink shadow-2xl md:p-8"
      >
        <div className="mb-5 h-0.5 w-16 bg-accent-2" aria-hidden="true"></div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="absolute right-3 top-3 flex size-9 items-center justify-center border border-transparent text-xl text-ink-dim transition-colors hover:border-border hover:text-ink"
          >
            ×
          </button>
        )}
        {children}
      </div>
    </div>
  );
}
