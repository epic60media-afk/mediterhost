"use client";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { Icon } from "@/components/Icon";

export type ShareMemory = {
  kind: "memory";
  title: string;
  placeName: string;
  number: number;
  total: number;
  illustration: string;
  dateLabel: string;
  categoryLabel: string;
};

export type ShareAlbum = {
  kind: "album";
  owned: number;
  total: number;
  percent: number;
  progressLabel: string;
  stagesLabel: string;
  tiles: { illustration: string; owned: boolean }[];
  journey: string | null;
  stamp: string | null;
};

const NAVY = "#002453";
const SUN = "#FFCD00";
const W = 1080;
const H = 1350;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function fontFamily(varName: string, fallback: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  return v || fallback;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = "";
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function drawLock(ctx: CanvasRenderingContext2D, cx: number, cy: number, s: number) {
  ctx.save();
  ctx.fillStyle = "rgba(255,255,255,0.92)";
  ctx.beginPath();
  ctx.arc(cx, cy, s, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#6b7a90";
  ctx.fillStyle = "#6b7a90";
  ctx.lineWidth = s * 0.14;
  ctx.beginPath();
  ctx.arc(cx, cy - s * 0.15, s * 0.28, Math.PI, 0);
  ctx.stroke();
  roundRect(ctx, cx - s * 0.42, cy - s * 0.15, s * 0.84, s * 0.62, s * 0.1);
  ctx.fill();
  ctx.restore();
}

async function render(data: ShareMemory | ShareAlbum, labels: { header: string; tagline: string }): Promise<Blob> {
  await document.fonts.ready;
  const display = fontFamily("--rdc-font-display", "sans-serif");
  const body = fontFamily("--rdc-font-body", "sans-serif");
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;

  // Background
  ctx.fillStyle = NAVY;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(255,205,0,0.25)";
  ctx.setLineDash([10, 14]);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(W - 90, 120, 260, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  const logo = await loadImage("/brand/logo-dark.svg");
  const lw = 520;
  ctx.drawImage(logo, 70, 70, lw, (lw * logo.height) / logo.width);

  ctx.fillStyle = SUN;
  ctx.font = `800 40px ${display}`;
  ctx.fillText(labels.header.toUpperCase(), 76, 290);

  if (data.kind === "memory") {
    const x = 110;
    const y = 330;
    const w = W - 220;
    const h = 900;
    ctx.fillStyle = "#fff";
    roundRect(ctx, x, y, w, h, 42);
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = SUN;
    ctx.stroke();
    // number pill
    ctx.fillStyle = SUN;
    roundRect(ctx, x + 40, y + 36, 170, 56, 28);
    ctx.fill();
    ctx.fillStyle = NAVY;
    ctx.font = `800 32px ${display}`;
    ctx.fillText(`${String(data.number).padStart(2, "0")}/${data.total}`, x + 66, y + 75);
    ctx.font = `700 28px ${body}`;
    ctx.fillStyle = "#4d6687";
    ctx.textAlign = "right";
    ctx.fillText(data.categoryLabel.toUpperCase(), x + w - 40, y + 74);
    ctx.textAlign = "left";
    const art = await loadImage(`/illustrations/${data.illustration}.svg`);
    const aw = w - 80;
    const ah = (aw * 3) / 4;
    ctx.save();
    roundRect(ctx, x + 40, y + 118, aw, ah, 26);
    ctx.clip();
    ctx.drawImage(art, x + 40, y + 118, aw, ah);
    ctx.restore();
    ctx.fillStyle = NAVY;
    ctx.font = `800 58px ${display}`;
    const lines = wrap(ctx, data.title, w - 80).slice(0, 2);
    lines.forEach((l, i) => ctx.fillText(l, x + 40, y + 118 + ah + 80 + i * 64));
    ctx.font = `700 32px ${body}`;
    ctx.fillStyle = "#1a3a66";
    ctx.fillText(data.dateLabel, x + 40, y + h - 44);
  } else {
    ctx.fillStyle = "#fff";
    ctx.font = `800 44px ${display}`;
    ctx.fillText(data.progressLabel, 76, 360);
    ctx.fillStyle = "rgba(255,255,255,0.18)";
    roundRect(ctx, 76, 392, W - 152, 26, 13);
    ctx.fill();
    ctx.fillStyle = SUN;
    roundRect(ctx, 76, 392, Math.max(26, ((W - 152) * data.percent) / 100), 26, 13);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.font = `700 30px ${body}`;
    ctx.fillText(data.stagesLabel, 76, 470);

    const cols = 5;
    const gap = 18;
    const tile = (W - 152 - gap * (cols - 1)) / cols;
    const top = 510;
    const imgs = await Promise.all(data.tiles.map((t) => loadImage(`/illustrations/${t.illustration}.svg`).catch(() => null)));
    data.tiles.forEach((t, i) => {
      const cx = 76 + (i % cols) * (tile + gap);
      const cy = top + Math.floor(i / cols) * (tile + gap);
      ctx.save();
      roundRect(ctx, cx, cy, tile, tile, 20);
      ctx.fillStyle = "#fff";
      ctx.fill();
      ctx.clip();
      const im = imgs[i];
      if (im) ctx.drawImage(im, cx - tile * 0.165, cy, tile * 1.33, tile);
      if (!t.owned) {
        ctx.fillStyle = "rgba(0,36,83,0.62)";
        ctx.fillRect(cx, cy, tile, tile);
      }
      ctx.restore();
      if (!t.owned) drawLock(ctx, cx + tile / 2, cy + tile / 2, tile * 0.2);
      else {
        ctx.lineWidth = 6;
        ctx.strokeStyle = SUN;
        roundRect(ctx, cx, cy, tile, tile, 20);
        ctx.stroke();
      }
    });
    const rows = Math.ceil(data.tiles.length / cols);
    let yy = top + rows * (tile + gap) + 40;
    if (data.journey) {
      ctx.fillStyle = "#fff";
      ctx.font = `700 32px ${body}`;
      ctx.fillText(data.journey, 76, yy);
      yy += 30;
    }
    if (data.stamp) {
      ctx.save();
      ctx.translate(W - 250, Math.min(H - 190, yy + 40));
      ctx.rotate(-0.2);
      ctx.strokeStyle = SUN;
      ctx.lineWidth = 7;
      roundRect(ctx, -170, -52, 340, 104, 18);
      ctx.stroke();
      ctx.fillStyle = SUN;
      ctx.font = `800 34px ${display}`;
      ctx.textAlign = "center";
      ctx.fillText(data.stamp.toUpperCase(), 0, 12);
      ctx.restore();
    }
  }

  ctx.textAlign = "left";
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  ctx.font = `700 28px ${body}`;
  ctx.fillText(labels.tagline.toUpperCase(), 76, H - 56);

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("blob"))), "image/png"));
}

export function ShareButton({ data, text, variant = "primary" }: { data: ShareMemory | ShareAlbum; text: string; variant?: "primary" | "ghost" }) {
  const t = useTranslations("share");
  const tc = useTranslations("common");
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");

  async function onClick() {
    setState("busy");
    try {
      const blob = await render(data, {
        header: data.kind === "memory" ? t("imageAchievement") : t("imageAlbum"),
        tagline: tc("tagline"),
      });
      const file = new File([blob], data.kind === "memory" ? "recuerdo-del-camino.png" : "mi-camino.png", { type: "image/png" });
      const shareData = { files: [file], title: tc("appName"), text };
      if (navigator.canShare?.(shareData)) {
        try {
          await navigator.share(shareData);
          setState("idle");
          return;
        } catch (e) {
          if ((e as Error).name === "AbortError") {
            setState("idle");
            return;
          }
        }
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setState("done");
    } catch {
      setState("error");
    }
  }

  return (
    <div className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={onClick}
        disabled={state === "busy"}
        data-testid="share-button"
        className={
          variant === "primary"
            ? "inline-flex items-center gap-2 rounded-full bg-navy px-5 py-3 font-display font-bold text-white shadow-[var(--shadow-soft)] disabled:opacity-60"
            : "inline-flex items-center gap-2 rounded-full border border-navy-100 bg-white px-4 py-2.5 font-bold text-navy disabled:opacity-60"
        }
      >
        <Icon name="share" size={18} />
        {state === "busy" ? t("generating") : data.kind === "album" ? t("album") : t("button")}
      </button>
      <span role="status" className="text-xs font-semibold text-navy-500" data-testid="share-status">
        {state === "done" ? t("downloaded") : state === "error" ? t("error") : ""}
      </span>
    </div>
  );
}
