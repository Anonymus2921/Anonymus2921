import { n, polar } from "./svg";
import type { Theme } from "./theme";

/** Số giả ngẫu nhiên có hạt giống: ảnh vẽ lại hằng ngày không đổi nét, tránh commit thừa. */
export function rng(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const turn = (count: number, shape: string): string =>
  Array.from({ length: count }, (_, i) => `<g transform="rotate(${n((i * 360) / count)})">${shape}</g>`).join("");

const stamens = (color: string, r: number): string =>
  turn(7, `<path d="M0 0V${-r}" stroke="${color}" stroke-width=".7"/><circle cy="${-r}" r=".9" fill="${color}"/>`);

/** Hoa đào, hoa mai (bán kính khoảng 12) và nụ, dùng lại qua `<use>`. */
export function flowerDefs(t: Theme): string {
  const petal = "M0 0C-7-3-8-10-3-12.4Q-1-13 0-11.4Q1-13 3-12.4C8-10 7-3 0 0Z";
  const round = "M0 0C-8-3-8.5-12 0-12.6C8.5-12 8-3 0 0Z";
  return (
    `<g id="dao">${turn(5, `<path d="${petal}" fill="${t.peach}" stroke="${t.peachDeep}" stroke-width=".5"/>`)}` +
    `<circle r="3.4" fill="${t.peachDeep}"/>${stamens(t.onRed, 5.4)}</g>` +
    `<g id="mai">${turn(5, `<path d="${round}" fill="${t.mai}" stroke="${t.gold}" stroke-width=".5"/>`)}` +
    `<circle r="2.6" fill="${t.redDeep}"/>${stamens(t.redDeep, 5)}</g>` +
    `<g id="nudao"><path d="M0 2C-5-1-4-8 0-9C4-8 5-1 0 2Z" fill="${t.peachDeep}"/><path d="M-3 0Q0 4 3 0" fill="${t.leaf}"/></g>` +
    `<g id="numai"><path d="M0 2C-5-1-4-8 0-9C4-8 5-1 0 2Z" fill="${t.mai}"/><path d="M-3 0Q0 4 3 0" fill="${t.leaf}"/></g>`
  );
}

type Limb = { x: number; y: number; angle: number; length: number; width: number };

/**
 * Cành hoa mọc theo hạt giống: thân gấp khúc, nhánh nhỏ dần, hoa và nụ dày về phía ngọn.
 * `free` trả về false ở vùng dành cho chữ; nhánh nào chạm vùng đó thì ngừng mọc.
 */
export function branch(
  t: Theme,
  kind: "dao" | "mai",
  seed: number,
  root: Limb,
  depth = 3,
  free: (x: number, y: number) => boolean = () => true,
): string {
  const rand = rng(seed);
  const wood: string[] = [];
  const blooms: string[] = [];
  const bloom = (x: number, y: number, small: boolean) => {
    const open = rand() > (small ? 0.35 : 0.2);
    const k = open ? 0.6 + rand() * 0.45 : 0.75;
    blooms.push(`<use href="#${open ? kind : `nu${kind}`}" transform="translate(${n(x)} ${n(y)}) rotate(${n(rand() * 360, 0)}) scale(${n(k)})"/>`);
  };
  const grow = (limb: Limb, level: number) => {
    let { x, y, angle, width } = limb;
    const steps = level === depth ? 6 : 3;
    for (let i = 0; i < steps; i++) {
      const bend = angle + (i % 2 ? 1 : -1) * (8 + rand() * 12);
      const [x1, y1] = polar(x, y, limb.length / steps, bend);
      if (!free(x1, y1)) break;
      wood.push(`<path stroke-width="${n(width)}" d="M${n(x)} ${n(y)}L${n(x1)} ${n(y1)}"/>`);
      x = x1;
      y = y1;
      width *= 0.82;
      if (level > 0 && (i > 0 || level < depth)) {
        const side = (i % 2 ? 1 : -1) * (32 + rand() * 24);
        grow({ x, y, angle: angle + side, length: limb.length * (0.36 + rand() * 0.14), width: width * 0.66 }, level - 1);
      }
      if (level < 2 && rand() > 0.5) bloom(x + (rand() - 0.5) * 6, y + (rand() - 0.5) * 6, level === 0);
    }
    bloom(x, y, level === 0);
  };
  grow(root, depth);
  return `<g stroke="${t.bark}" stroke-linecap="round" fill="none">${wood.join("")}</g>${blooms.join("")}`;
}

/** Cánh hoa rơi chéo khung hình; vị trí nghỉ rải sẵn để ảnh tĩnh vẫn có cánh hoa. */
export function petals(seed: number, count: number, width: number, height: number, colors: readonly string[]): string {
  const rand = rng(seed);
  return Array.from({ length: count }, (_, i) => {
    const seconds = 11 + rand() * 9;
    const rest = `translate(${n(-rand() * 60)}px,${n(rand() * height)}px) rotate(${n(rand() * 360, 0)}deg)`;
    return (
      `<g transform="translate(${n(((i + rand()) / count) * (width + 80))} 0)">` +
      `<path class="fall" style="transform:${rest};animation-duration:${n(seconds, 1)}s;animation-delay:${n(-rand() * seconds, 1)}s" ` +
      `d="M0-5C5-4 5 3 0 6C-5 3-5-4 0-5Z" fill="${colors[i % colors.length]}" opacity=".85"/></g>`
    );
  }).join("");
}

export const fall = (height: number): string =>
  `.fall{animation:fall 14s linear infinite}@keyframes fall{` +
  `0%{transform:translate(0,-12px) rotate(0)}25%{transform:translate(-46px,${n(height * 0.25)}px) rotate(130deg)}` +
  `50%{transform:translate(-34px,${n(height * 0.5)}px) rotate(210deg)}75%{transform:translate(-92px,${n(height * 0.76)}px) rotate(330deg)}` +
  `100%{transform:translate(-88px,${height + 14}px) rotate(420deg)}}`;

/** Đèn lồng đỏ, gốc toạ độ tại điểm treo; tâm thân đèn ở (0, drop + 40). */
export function lantern(t: Theme, drop: number, inside: string, glow = ""): string {
  const cy = drop + 40;
  const ribs = [14, 29].map((rx) => `<ellipse cy="${cy}" rx="${rx}" ry="33"/>`).join("");
  return (
    `<path d="M0 0V${drop}" stroke="${t.gold}" stroke-width="1.2"/>` +
    `<path d="M0 ${cy + 40}v8m-5 0h10m-10 0v20m2.5-20v24m2.5-24v26m2.5-26v24m2.5-24v20" stroke="${t.red}" stroke-width="1.3" fill="none"/>` +
    `<circle cy="${cy + 47}" r="3" fill="${t.gold}"/>` +
    glow +
    `<ellipse cy="${cy}" rx="43" ry="33" fill="${t.red}"/>` +
    `<g fill="none" stroke="${t.redDeep}" stroke-width="1.2" opacity=".7">${ribs}</g>` +
    `<rect x="-16" y="${cy - 39}" width="32" height="8" rx="2.5" fill="${t.gold}"/>` +
    `<rect x="-16" y="${cy + 31}" width="32" height="8" rx="2.5" fill="${t.gold}"/>` +
    `<circle cy="${cy}" r="22" fill="${t.redDeep}" stroke="${t.onRed}" stroke-width="1"/>` +
    `<g transform="translate(0 ${cy})">${inside}</g>`
  );
}

/** Chim én quay đầu sang trái. */
export const SWALLOW =
  `<path id="en" d="M-17 1C-13-4-6-5 0-3C4-13 13-21 26-25C19-17 15-9 13-2C19-1 27-2 36-6C30 0 26 2 22 3C27 5 32 9 36 14C27 12 18 9 11 6C6 6 3 6 0 6C-2 12-6 17-13 21C-11 14-11 9-9 5C-12 5-15 3-17 1Z"/>`;

/** Mây cuộn trong tranh dân gian. */
export const CLOUD =
  `<path id="may" d="M-46 0H48M-38 0a9 9 0 0 1 3-17a15 15 0 0 1 28-5a12 12 0 0 1 21 4a10 10 0 0 1 16 8a6 6 0 0 1 0 10M-26-7a5 5 0 1 1 5 5M-2-9a6 6 0 1 1 6 6M20-6a4 4 0 1 1 4 4" fill="none" stroke-width="1.3" stroke-linecap="round"/>`;

/** Viền kép bo góc với hoa văn chữ triện ở bốn góc, thay cho khung trơn. */
export function frame(t: Theme, w: number, h: number): string {
  const corner = `<path d="M8 30V8H30M14 24V14H24V20H19"/>`;
  return (
    `<g fill="none" stroke="${t.line}">` +
    `<rect x=".75" y=".75" width="${w - 1.5}" height="${h - 1.5}" rx="10" stroke-opacity=".6" stroke-width="1.5"/>` +
    `<g stroke-opacity=".75" stroke-width="1.4">${corner}<g transform="translate(${w} 0) scale(-1 1)">${corner}</g>` +
    `<g transform="translate(0 ${h}) scale(1 -1)">${corner}</g><g transform="translate(${w} ${h}) scale(-1 -1)">${corner}</g></g></g>`
  );
}

export const paper = (t: Theme, w: number, h: number): string => `<rect width="${w}" height="${h}" rx="10" fill="${t.paper}"/>`;

export const clip = (id: string, w: number, h: number): string =>
  `<clipPath id="${id}"><rect width="${w}" height="${h}" rx="10"/></clipPath>`;
