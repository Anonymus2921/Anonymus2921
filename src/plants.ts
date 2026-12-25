import type { Project } from "./content";
import { branch, rng } from "./ornament";
import { n, polar } from "./svg";
import type { Theme } from "./theme";

/** Khổ tranh tứ quý bên trái thẻ dự án; bốn cây vẽ trong khung này. */
export const PLANT = { W: 112, H: 206 } as const;

export const plantName: Record<Project["plant"], string> = { tung: "Tùng", cuc: "Cúc", truc: "Trúc", mai: "Mai" };

/** Tán thông: chùm lá kim xoè nửa vòng, xếp nhiều lớp. */
function pine(t: Theme): string {
  const fan = (x: number, y: number, r: number) => {
    const needles = Array.from({ length: 15 }, (_, i) => {
      const [x1, y1] = polar(0, 0, r, -91 + i * 13);
      return `M0 0L${n(x1)} ${n(y1)}`;
    }).join("");
    return `<g transform="translate(${x} ${y})"><path d="M${-r} 1A${r} ${r} 0 0 1 ${r} 1Z" fill="${t.leaf}" fill-opacity=".45" stroke="none"/><path d="${needles}"/></g>`;
  };
  const pad = (cls: string, fans: readonly [number, number, number][]) => `<g class="gio ${cls}">${fans.map((f) => fan(...f)).join("")}</g>`;
  return (
    `<path d="M50 206C62 176 34 158 48 128S78 96 60 64" fill="none" stroke="${t.bark}" stroke-width="11" stroke-linecap="round"/>` +
    `<path d="M46 134Q30 126 24 112M64 100Q84 100 90 88M58 160Q78 158 86 146" fill="none" stroke="${t.bark}" stroke-width="5" stroke-linecap="round"/>` +
    `<path d="M52 192q6-4 3-10M46 160q8 0 8-8M58 122q6-4 4-12" fill="none" stroke="${t.panel}" stroke-width="1.4"/>` +
    `<g stroke="${t.leaf}" stroke-width="1.3" stroke-linecap="round">` +
    pad("", [[38, 66, 19], [82, 68, 18], [60, 58, 24], [60, 38, 19]]) +
    pad("g2", [[15, 112, 13], [36, 114, 14], [26, 104, 16]]) +
    pad("g3", [[80, 92, 14], [99, 94, 12], [90, 84, 15], [78, 150, 12], [95, 150, 13], [87, 142, 14]]) +
    `</g>`
  );
}

function chrysanthemum(t: Theme): string {
  const flower = (x: number, y: number, k: number) => {
    const ring = (count: number, r: number, w: number, shift: number) =>
      Array.from(
        { length: count },
        (_, i) => `<path transform="rotate(${n((i * 360) / count + shift)})" d="M0 0C${-w} ${-r * 0.5} ${-w} ${-r} 0 ${-r}C${w} ${-r} ${w} ${-r * 0.5} 0 0Z"/>`,
      ).join("");
    return `<g transform="translate(${x} ${y}) scale(${k})" fill="${t.mai}" stroke="${t.gold}" stroke-width=".8">${ring(18, 25, 4.4, 0)}${ring(14, 18, 4, 9)}${ring(9, 11, 3.4, 0)}<circle r="3.6" fill="${t.gold}"/></g>`;
  };
  const leaf = (x: number, y: number, a: number) =>
    `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0C6-3 7-9 13-8C13-13 20-13 21-9C27-10 30-4 34 0C30 4 26 8 21 7C19 11 13 11 12 7C7 8 5 3 0 0Z" fill="${t.leaf}"/>`;
  return (
    `<g class="gio"><path d="M54 206C52 160 66 120 62 66M55 180C40 150 36 140 30 122M57 170C76 156 84 150 88 136" fill="none" stroke="${t.leaf}" stroke-width="3" stroke-linecap="round"/>` +
    leaf(59, 152, -28) + leaf(55, 176, 205) + leaf(62, 104, 196) + leaf(56, 192, -12) + leaf(63, 98, -20) +
    flower(62, 58, 1.35) + flower(28, 116, 0.86) + flower(88, 130, 0.78) + `</g>`
  );
}

function bamboo(t: Theme): string {
  const stalk = (x: number, top: number, w: number) => {
    let out = "";
    for (let y = 206; y > top; y -= 36) {
      const h = Math.min(33, y - top);
      out += `<rect x="${x - w / 2}" y="${n(y - h)}" width="${w}" height="${n(h)}" rx="2.4"/>`;
    }
    return `<g fill="${t.leaf}">${out}</g>`;
  };
  const spray = (x: number, y: number, side: 1 | -1, cls: string) =>
    `<g transform="translate(${x} ${y}) scale(${side} 1)"><g class="gio ${cls}"><path d="M0 0Q12-8 22-4" fill="none" stroke="${t.leaf}" stroke-width="1.6"/>` +
    [[8, 40], [14, 12], [20, -14], [20, 62], [12, 84]]
      .map(([dx, a]) => `<path transform="translate(${dx} -5) rotate(${a})" d="M0 0Q12-6 29 0Q12 5 0 0Z" fill="${t.leaf}" stroke="${t.panel}" stroke-width=".7"/>`)
      .join("") +
    `</g></g>`;
  return (
    `<g opacity=".5">${stalk(84, 50, 6)}</g>` + stalk(34, 8, 11) + stalk(62, 28, 8) +
    spray(39, 62, 1, "") + spray(29, 98, -1, "g2") + spray(66, 100, 1, "g3") + spray(39, 134, 1, "g2") + spray(66, 30, 1, "") + spray(29, 28, -1, "g3")
  );
}

export function plant(t: Theme, kind: Project["plant"]): string {
  if (kind === "tung") return pine(t);
  if (kind === "cuc") return chrysanthemum(t);
  if (kind === "truc") return bamboo(t);
  return `<g transform="translate(26 206)"><g class="gio">${branch(t, "mai", 14, { x: 0, y: 0, angle: 14, length: 180, width: 8 })}</g></g>`;
}

/** Vài lá hoặc cánh rơi trong khung tranh, màu theo từng cây. */
export function drift(t: Theme, kind: Project["plant"]): string {
  const rand = rng(kind.length * 31 + kind.charCodeAt(0));
  const color = kind === "mai" || kind === "cuc" ? t.mai : t.leaf;
  return Array.from(
    { length: 3 },
    (_, i) =>
      `<g transform="translate(${n(40 + rand() * 90)} 0)"><path class="fall" style="transform:translate(-20px,${n(30 + rand() * 150)}px) rotate(${n(rand() * 300, 0)}deg);animation-delay:${n(-i * 4.3)}s" d="M0-4C4-3 4 2 0 5C-4 2-4-3 0-4Z" fill="${color}"/></g>`,
  ).join("");
}
