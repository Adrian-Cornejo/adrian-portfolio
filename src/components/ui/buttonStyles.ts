/** Single source of truth for button styling, shared by `Button.astro` and React islands. */
export type ButtonVariant = "primary" | "secondary" | "outline" | "icon";
export type ButtonSize = "sm" | "md" | "lg";

const BASE =
  "inline-flex items-center justify-center gap-2 font-sans font-medium transition-colors duration-200 no-underline disabled:opacity-60 disabled:cursor-not-allowed";

const SIZES: Record<ButtonSize, string> = {
  sm: "px-4 py-2 text-sm",
  md: "px-6 py-3 text-sm",
  lg: "px-8 py-4 text-sm",
};

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-accent text-bg hover:opacity-90",
  secondary: "bg-surface text-ink border border-border hover:border-accent",
  outline: "border border-border text-ink hover:border-accent hover:text-accent",
  icon: "p-3 bg-surface border border-border hover:border-accent",
};

export function buttonClasses(variant: ButtonVariant = "primary", size: ButtonSize = "md", extra = ""): string {
  const sizeClass = variant === "icon" ? "" : SIZES[size];
  return [BASE, sizeClass, VARIANTS[variant], extra].filter(Boolean).join(" ");
}

/** Form fields matching the button system (square, theme borders). */
export const INPUT_CLASSES =
  "w-full bg-bg border border-border px-4 py-2.5 text-ink placeholder:text-ink-dim/70 focus:border-accent focus:outline-none";
