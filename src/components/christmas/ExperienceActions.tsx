import { buttonClasses } from "../ui/buttonStyles";

interface ExperienceActionsProps {
  musicPlaying: boolean;
  onToggleMusic: () => void;
  onCreate: () => void;
  /** Shown only when the page was opened from a dedication link. */
  onShowMessage?: () => void;
}

const SQUARE_ICON_BUTTON = buttonClasses("icon", "md", "size-11 text-ink");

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

function GiftIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="8" width="18" height="4" />
      <path d="M12 8v13M19 12v9H5v-9" />
      <path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="4" width="20" height="16" />
      <path d="m22 7-10 6L2 7" />
    </svg>
  );
}

export function ExperienceActions({ musicPlaying, onToggleMusic, onCreate, onShowMessage }: ExperienceActionsProps) {
  return (
    <div className="absolute right-4 top-4 z-30 flex items-center gap-2">
      {onShowMessage && (
        <button type="button" onClick={onShowMessage} className={SQUARE_ICON_BUTTON} aria-label="Ver mensaje">
          <MailIcon />
        </button>
      )}
      <button
        type="button"
        onClick={onToggleMusic}
        aria-pressed={musicPlaying}
        aria-label={musicPlaying ? "Pausar música" : "Reproducir música"}
        className={`${SQUARE_ICON_BUTTON} ${musicPlaying ? "" : "xmas-pulse"}`}
      >
        <MusicIcon muted={!musicPlaying} />
      </button>
      <button type="button" onClick={onCreate} className={buttonClasses("primary", "sm", "h-11")}>
        <GiftIcon />
        <span className="md:hidden">Dedicar</span>
        <span className="hidden md:inline">Dedica este árbol</span>
      </button>
    </div>
  );
}
