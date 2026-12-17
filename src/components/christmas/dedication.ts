/** A personal greeting carried entirely in the share URL (nothing is stored server-side). */
export interface Dedication {
  from: string;
  to: string;
  message: string;
}

export const DEDICATION_PARAMS = { from: "de", to: "para", message: "msg" } as const;

/** Short enough to keep the QR code easy to scan. */
export const DEDICATION_LIMITS = { name: 30, message: 200 } as const;

export const DEDICATION_PAGE_PATH = "/navidad";

// Control characters except line feed, which messages may use.
const CONTROL_CHARACTERS = /[\u0000-\u0009\u000B-\u001F\u007F]/g;
const SPACE_RUNS = /[ \t]+/g;
const EXCESS_LINE_BREAKS = /\n{3,}/g;

function cleanName(value: string | null): string {
  return (value ?? "").replace(CONTROL_CHARACTERS, "").replace(/\n/g, " ").replace(SPACE_RUNS, " ").trim().slice(0, DEDICATION_LIMITS.name);
}

function cleanMessage(value: string | null): string {
  return (value ?? "")
    .replace(/\r\n?/g, "\n")
    .replace(CONTROL_CHARACTERS, "")
    .replace(SPACE_RUNS, " ")
    .replace(EXCESS_LINE_BREAKS, "\n\n")
    .trim()
    .slice(0, DEDICATION_LIMITS.message);
}

export function sanitizeDedication(input: { from?: string; to?: string; message?: string }): Dedication {
  return {
    from: cleanName(input.from ?? null),
    to: cleanName(input.to ?? null),
    message: cleanMessage(input.message ?? null),
  };
}

export function isDedicationComplete(dedication: Dedication): boolean {
  return dedication.from.length > 0 && dedication.to.length > 0;
}

/** Reads a dedication from a query string; null when the link carries none. */
export function parseDedication(search: string): Dedication | null {
  const params = new URLSearchParams(search);
  const dedication = sanitizeDedication({
    from: params.get(DEDICATION_PARAMS.from) ?? undefined,
    to: params.get(DEDICATION_PARAMS.to) ?? undefined,
    message: params.get(DEDICATION_PARAMS.message) ?? undefined,
  });
  return isDedicationComplete(dedication) ? dedication : null;
}

export function buildDedicationUrl(origin: string, dedication: Dedication): string {
  const url = new URL(DEDICATION_PAGE_PATH, origin);
  url.searchParams.set(DEDICATION_PARAMS.from, dedication.from);
  url.searchParams.set(DEDICATION_PARAMS.to, dedication.to);
  if (dedication.message) url.searchParams.set(DEDICATION_PARAMS.message, dedication.message);
  return url.toString();
}
