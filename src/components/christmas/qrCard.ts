import QRCode from "qrcode";
import type { Dedication } from "./dedication";
import { seededRandom } from "./treeConfig";

const CARD = { width: 1080, height: 1350, padding: 80 };
const COLORS = {
  skyTop: "#0b1426",
  skyBottom: "#1f3156",
  gold: "#f5c542",
  text: "#ffffff",
  muted: "rgba(255,255,255,0.72)",
  qrDark: "#0b1426",
  qrLight: "#ffffff",
};
const QR = { boxSize: 660, padding: 40, top: 430, radius: 36 };
const SNOW = { count: 90, maxRadius: 4, seed: 1224 };
const SERIF = '"Fraunces", Georgia, serif';
const SANS = '"Public Sans", system-ui, sans-serif';
const FILE_NAME_MAX = 40;

function fitFont(context: CanvasRenderingContext2D, text: string, weight: string, size: number, family: string, maxWidth: number): void {
  let current = size;
  context.font = `${weight} ${current}px ${family}`;
  while (context.measureText(text).width > maxWidth && current > 20) {
    current -= 2;
    context.font = `${weight} ${current}px ${family}`;
  }
}

function drawCentered(context: CanvasRenderingContext2D, text: string, y: number, color: string): void {
  context.fillStyle = color;
  context.textAlign = "center";
  context.fillText(text, CARD.width / 2, y);
}

function drawBackground(context: CanvasRenderingContext2D): void {
  const gradient = context.createLinearGradient(0, 0, 0, CARD.height);
  gradient.addColorStop(0, COLORS.skyTop);
  gradient.addColorStop(1, COLORS.skyBottom);
  context.fillStyle = gradient;
  context.fillRect(0, 0, CARD.width, CARD.height);

  const random = seededRandom(SNOW.seed);
  context.fillStyle = "rgba(255,255,255,0.55)";
  for (let i = 0; i < SNOW.count; i++) {
    context.beginPath();
    context.arc(random() * CARD.width, random() * CARD.height, 1 + random() * SNOW.maxRadius, 0, Math.PI * 2);
    context.fill();
  }
}

async function drawQr(context: CanvasRenderingContext2D, url: string): Promise<void> {
  const boxX = (CARD.width - QR.boxSize) / 2;
  context.fillStyle = COLORS.qrLight;
  context.beginPath();
  context.roundRect(boxX, QR.top, QR.boxSize, QR.boxSize, QR.radius);
  context.fill();

  const qrCanvas = document.createElement("canvas");
  const qrSize = QR.boxSize - QR.padding * 2;
  await QRCode.toCanvas(qrCanvas, url, {
    width: qrSize,
    margin: 0,
    errorCorrectionLevel: "M",
    color: { dark: COLORS.qrDark, light: COLORS.qrLight },
  });
  context.drawImage(qrCanvas, boxX + QR.padding, QR.top + QR.padding, qrSize, qrSize);
}

/** Draws a shareable 4:5 card (Instagram-friendly) with the dedication's QR code. */
export async function renderQrCard(url: string, dedication: Dedication): Promise<HTMLCanvasElement> {
  await document.fonts?.ready;
  const canvas = document.createElement("canvas");
  canvas.width = CARD.width;
  canvas.height = CARD.height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas 2D no disponible para generar el QR");

  const maxTextWidth = CARD.width - CARD.padding * 2;
  drawBackground(context);

  context.font = `96px ${SANS}`;
  drawCentered(context, "🎄", 170, COLORS.text);

  fitFont(context, `Para ${dedication.to}`, "600", 64, SERIF, maxTextWidth);
  drawCentered(context, `Para ${dedication.to}`, 280, COLORS.gold);

  fitFont(context, `Un árbol de Navidad de ${dedication.from}`, "400", 40, SANS, maxTextWidth);
  drawCentered(context, `Un árbol de Navidad de ${dedication.from}`, 350, COLORS.muted);

  await drawQr(context, url);

  context.font = `600 44px ${SERIF}`;
  drawCentered(context, "Escanéame y abre tu sorpresa ✨", QR.top + QR.boxSize + 110, COLORS.text);
  context.font = `400 30px ${SANS}`;
  drawCentered(context, new URL(url).host + new URL(url).pathname, QR.top + QR.boxSize + 170, COLORS.muted);

  return canvas;
}

export function qrFileName(dedication: Dedication): string {
  const slug = dedication.to
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, FILE_NAME_MAX);
  return `arbol-navidad${slug ? `-para-${slug}` : ""}.png`;
}

export async function downloadCanvas(canvas: HTMLCanvasElement, fileName: string): Promise<void> {
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("No se pudo generar la imagen del QR");
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(objectUrl);
}
