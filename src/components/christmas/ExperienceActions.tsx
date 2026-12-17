interface ExperienceActionsProps {
  musicPlaying: boolean;
  onToggleMusic: () => void;
  onCreate: () => void;
  /** Shown only when the page was opened from a dedication link. */
  onShowMessage?: () => void;
}

const iconButtonClass =
  "flex h-10 items-center justify-center gap-2 rounded-full border border-white/25 bg-black/35 px-3 text-sm font-medium text-white backdrop-blur-sm transition hover:bg-black/55";

function MusicIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
      {muted && <path d="M3 3l18 18" />}
    </svg>
  );
}

export function ExperienceActions({ musicPlaying, onToggleMusic, onCreate, onShowMessage }: ExperienceActionsProps) {
  return (
    <div className="absolute right-4 top-4 z-30 flex items-center gap-2">
      {onShowMessage && (
        <button type="button" onClick={onShowMessage} className={iconButtonClass} aria-label="Ver mensaje">
          <span aria-hidden="true">💌</span>
        </button>
      )}
      <button
        type="button"
        onClick={onToggleMusic}
        aria-pressed={musicPlaying}
        aria-label={musicPlaying ? "Pausar música" : "Reproducir música"}
        className={`${iconButtonClass} ${musicPlaying ? "" : "xmas-pulse"}`}
      >
        <MusicIcon muted={!musicPlaying} />
        <span className="hidden md:inline">{musicPlaying ? "Música" : "Poner música"}</span>
      </button>
      <button
        type="button"
        onClick={onCreate}
        className="xmas-shimmer relative flex h-10 items-center overflow-hidden rounded-full border-2 border-[#f5c542] bg-gradient-to-br from-[#c62a33] to-[#6e0f16] px-4 text-sm font-semibold text-white shadow-lg transition hover:-translate-y-0.5"
      >
        <span className="md:hidden">Dedicar 🎁</span>
        <span className="hidden md:inline">Dedica este árbol 🎁</span>
      </button>
    </div>
  );
}
