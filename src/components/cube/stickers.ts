import { CanvasTexture, SRGBColorSpace } from "three";
import type { Sticker } from "./faces";

const SIZE = 256;
const MONO = '"Geist Mono", ui-monospace, monospace';
const ACCENT = "#3cd3a4";

function tile(ctx: CanvasRenderingContext2D, strength: number) {
  const pad = 10;
  const r = 38;
  ctx.beginPath();
  ctx.roundRect(pad, pad, SIZE - pad * 2, SIZE - pad * 2, r);
  const g = ctx.createLinearGradient(0, pad, 0, SIZE - pad);
  g.addColorStop(0, `rgba(255,255,255,${0.11 * strength})`);
  g.addColorStop(1, `rgba(255,255,255,${0.025 * strength})`);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = `rgba(255,255,255,${0.18 * strength})`;
  ctx.stroke();
}

function fitText(ctx: CanvasRenderingContext2D, text: string, max: number, start: number) {
  let size = start;
  do {
    ctx.font = `500 ${size}px ${MONO}`;
    size -= 2;
  } while (ctx.measureText(text).width > max && size > 12);
}

function draw(ctx: CanvasRenderingContext2D, sticker: Sticker) {
  ctx.clearRect(0, 0, SIZE, SIZE);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  switch (sticker.kind) {
    case "blank":
      tile(ctx, 0.55);
      break;

    case "icon": {
      tile(ctx, 1);
      const s = 104;
      ctx.save();
      ctx.translate((SIZE - s) / 2, (SIZE - s) / 2);
      ctx.scale(s / 24, s / 24);
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.fill(new Path2D(sticker.path));
      ctx.restore();
      break;
    }

    case "text":
      tile(ctx, 1);
      fitText(ctx, sticker.text, 190, 42);
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.fillText(sticker.text, SIZE / 2, SIZE / 2 + 2);
      break;

    case "label": {
      tile(ctx, 1.4);
      const label = sticker.text.toUpperCase();
      ctx.letterSpacing = "3px";
      fitText(ctx, label, 196, 30);
      ctx.fillStyle = "#ffffff";
      ctx.fillText(label, SIZE / 2, SIZE / 2 + 14);
      ctx.letterSpacing = "0px";
      ctx.beginPath();
      ctx.arc(SIZE / 2, SIZE / 2 - 30, 7, 0, Math.PI * 2);
      ctx.fillStyle = ACCENT;
      ctx.fill();
      break;
    }
  }
}

export type StickerTexture = {
  texture: CanvasTexture;
  redraw: () => void;
};

export function createStickerTexture(sticker: Sticker): StickerTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d")!;
  draw(ctx, sticker);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;

  return {
    texture,
    // Called again once the web font has loaded, so text stickers use Geist Mono.
    redraw: () => {
      draw(ctx, sticker);
      texture.needsUpdate = true;
    },
  };
}
