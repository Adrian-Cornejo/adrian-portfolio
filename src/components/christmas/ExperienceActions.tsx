import { Gift, Mail, Music, VolumeX } from "lucide-react";
import { buttonClasses } from "../ui/buttonStyles";

const ICON_CLASS = "size-5";

interface ExperienceActionsProps {
  musicPlaying: boolean;
  onToggleMusic: () => void;
  onCreate: () => void;
  /** Shown only when the page was opened from a dedication link. */
  onShowMessage?: () => void;
}

const SQUARE_ICON_BUTTON = buttonClasses("icon", "md", "size-11 text-ink");

export function ExperienceActions({ musicPlaying, onToggleMusic, onCreate, onShowMessage }: ExperienceActionsProps) {
  return (
    <div className="absolute right-4 top-4 z-30 flex items-center gap-2">
      {onShowMessage && (
        <button type="button" onClick={onShowMessage} className={SQUARE_ICON_BUTTON} aria-label="Ver mensaje">
          <Mail className={ICON_CLASS} aria-hidden="true" />
        </button>
      )}
      <button
        type="button"
        onClick={onToggleMusic}
        aria-pressed={musicPlaying}
        aria-label={musicPlaying ? "Pausar música" : "Reproducir música"}
        className={`${SQUARE_ICON_BUTTON} ${musicPlaying ? "" : "xmas-pulse"}`}
      >
        {musicPlaying ? <Music className={ICON_CLASS} aria-hidden="true" /> : <VolumeX className={ICON_CLASS} aria-hidden="true" />}
      </button>
      <button type="button" onClick={onCreate} className={buttonClasses("primary", "sm", "h-11")}>
        <Gift className={ICON_CLASS} aria-hidden="true" />
        <span className="md:hidden">Dedicar</span>
        <span className="hidden md:inline">Dedica este árbol</span>
      </button>
    </div>
  );
}
