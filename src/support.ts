import { icon } from "./card";
import { profile, support } from "./content";
import { motion, sway } from "./motion";
import { clip, fall, flowerDefs, frame, paper, petals } from "./ornament";
import { n, svgDoc } from "./svg";
import type { Theme } from "./theme";
import { Glyphs, measure, wrap, type TextStyle } from "./type";

const W = 880;
const H = 350;
const PAD = 40;
/** Bề rộng thẻ QR; nhỏ hơn thì điện thoại khó quét. */
const TILE_W = 212;

export type QrImage = { base64: string; width: number; height: number };

export function supportAlt(): string {
  return `${support.title}. ${support.message} ${support.messageVi} VietQR for ${support.bank.name}, ${support.bank.holder}.`;
}

/** Thẻ QR rút ra từ bao lì xì; túi bao chỉ che mép dưới thẻ, không chạm vào mã. */
export function supportArt(t: Theme, qr: QrImage): string {
  const g = new Glyphs();
  const tileH = (TILE_W * qr.height) / qr.width;
  const ty = 24;
  const pocketY = ty + tileH - 6;
  if (pocketY > H - 80) throw new Error("QR image is too tall for the envelope");
  const ex = 34;
  const ew = TILE_W + 36;
  const tx = ex + 18;
  const mid = ex + ew / 2;
  const bottom = H - 22;

  const back = `<path d="M${ex} ${n(pocketY - 26)}L${ex + 20} ${n(pocketY - 44)}H${ex + ew - 20}L${ex + ew} ${n(pocketY - 26)}V${bottom}H${ex}Z" fill="${t.redDeep}"/>`;
  const box = `width="${TILE_W}" height="${n(tileH)}"`;
  const tile =
    `<g transform="translate(${tx} ${ty})"><g class="rut"><image ${box} clip-path="url(#tile)" href="data:image/png;base64,${qr.base64}"/>` +
    `<rect ${box} rx="14" fill="none" stroke="${t.line}" stroke-opacity=".35"/></g></g>`;
  const pocket =
    `<path d="M${ex} ${n(pocketY)}Q${mid} ${n(pocketY + 22)} ${ex + ew} ${n(pocketY)}V${bottom - 8}a8 8 0 0 1-8 8H${ex + 8}a8 8 0 0 1-8-8Z" fill="${t.red}"/>` +
    `<path d="M${ex} ${n(pocketY)}Q${mid} ${n(pocketY + 22)} ${ex + ew} ${n(pocketY)}" fill="none" stroke="${t.onRed}" stroke-width="1.6"/>` +
    g.text({ font: "brush", size: 30 }, "Lộc Xuân", mid, bottom - 16, { fill: t.onRed, anchor: "middle" }) +
    `<use href="#dao" transform="translate(${ex + 30} ${bottom - 26}) scale(1.1)"/><use href="#dao" transform="translate(${ex + ew - 30} ${bottom - 26}) scale(1.1)"/>`;

  // Dây pháo bên phải: từng cặp quả so le quanh dây, đuôi loé lửa.
  const px = W - 62;
  const crackers = Array.from({ length: 9 }, (_, i) => {
    const y = 26 + i * 21;
    return [-1, 1]
      .map((side) => `<g transform="translate(0 ${y}) rotate(${side * 58})"><rect x="-5" y="2" width="10" height="25" rx="2" fill="${t.red}"/><path d="M-5 6h10M-5 22h10" stroke="${t.onRed}" stroke-width="1.6"/></g>`)
      .join("");
  }).join("");
  const spark = Array.from({ length: 10 }, (_, i) => `<path transform="rotate(${i * 36})" d="M0-6V${i % 2 ? -13 : -19}" stroke="${i % 2 ? t.mai : t.peachDeep}" stroke-width="2" stroke-linecap="round"/>`).join("");
  const firecrackers =
    `<g transform="translate(${px} 0)"><g class="phao"><path d="M0 0V236" stroke="${t.gold}" stroke-width="2"/>${crackers}` +
    `<g transform="translate(0 240)"><g class="loe">${spark}<circle r="4" fill="${t.mai}"/></g></g></g></g>`;

  const left = ex + ew + 40;
  const column = px - 44 - left;
  const message: TextStyle = { font: "body", size: 17 };
  const vi: TextStyle = { font: "body", size: 15 };
  const lines = wrap(message, support.message, column);
  const viLines = wrap(vi, support.messageVi, column);
  const viY = 126 + lines.length * 26 + 8;
  if (viY + (viLines.length - 1) * 22 > H - 92) throw new Error("support copy is too long for the block");
  const text = [
    g.text({ font: "brush", size: 42 }, support.title, left, 88, { fill: t.gold }),
    ...lines.map((line, i) => g.text(message, line, left, 126 + i * 26, { fill: t.soft })),
    ...viLines.map((line, i) => g.text(vi, line, left, viY + i * 22, { fill: t.muted })),
    g.text({ font: "monoMedium", size: 11, tracking: 0.16 }, `${support.bank.name.toUpperCase()} · VIETQR · NAPAS 247`, left, H - 66, { fill: t.muted }),
    g.text({ font: "bold", size: 23, tracking: 0.02 }, support.bank.holder, left, H - 36, { fill: t.ink }),
  ].join("");

  const style = motion(
    `.rut{animation:rut 1.6s cubic-bezier(.2,1.1,.3,1) backwards .3s}@keyframes rut{from{transform:translateY(64px)}}`,
    sway("phao", 1.8, 3),
    `.loe{animation:loe .9s steps(4) infinite alternate}@keyframes loe{from{transform:scale(.5) rotate(0)}to{transform:scale(1.15) rotate(40deg)}}`,
    fall(H),
  );
  return svgDoc({
    width: W,
    height: H,
    title: supportAlt(),
    style,
    defs: `<clipPath id="tile"><rect ${box} rx="14"/></clipPath>${clip("page", W, H)}${flowerDefs(t)}${g.defs()}`,
    body:
      paper(t, W, H) +
      // Cánh hoa nằm dưới bao lì xì để không bay ngang qua mã QR.
      `<g clip-path="url(#page)">${petals(12, 8, W, H, [t.peach, t.mai])}${firecrackers}</g>` +
      back + tile + pocket + text + frame(t, W, H),
  });
}

/** Rendered only after the GitHub Sponsors profile goes public. */
export function sponsorButton(t: Theme): string {
  const g = new Glyphs();
  const label: TextStyle = { font: "title", size: 16 };
  const textW = measure(label, "Sponsor on GitHub");
  const w = Math.ceil(24 + 18 + 10 + textW + 24);
  const h = 48;
  const body =
    `<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="12" fill="${t.gold}" fill-opacity=".08" stroke="${t.gold}" stroke-opacity=".55"/>` +
    icon("heart-fill", 24, 15, 18, t.gold) +
    g.text(label, "Sponsor on GitHub", 24 + 18 + 10, 30, { fill: t.ink });
  return svgDoc({ width: w, height: h, title: `Sponsor ${profile.name} on GitHub`, defs: g.defs(), body });
}
