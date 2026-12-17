import { useEffect, type ReactNode } from "react";

interface OverlayProps {
  label: string;
  onClose?: () => void;
  children: ReactNode;
}

/** Centered dialog over the 3D scene. Escape and backdrop clicks close it when `onClose` is given. */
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
      className="absolute inset-0 z-40 flex items-center justify-center overflow-y-auto bg-[#060c1a]/60 p-4 backdrop-blur-sm"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className="relative my-auto w-full max-w-md rounded-3xl border border-[#f5c542]/40 bg-gradient-to-b from-[#13213d] to-[#0b1426] p-6 text-white shadow-2xl md:p-8"
      >
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full text-xl text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            ×
          </button>
        )}
        {children}
      </div>
    </div>
  );
}
