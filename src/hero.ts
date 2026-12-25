import { couplet, profile } from "./content";
import type { ProfileData } from "./github";
import { cycle, motion, sway } from "./motion";
import { branch, clip, CLOUD, fall, flowerDefs, frame, paper, petals, SWALLOW } from "./ornament";
import { n, polar, svgDoc } from "./svg";
import { tetLine } from "./tet";
import type { Theme } from "./theme";
import { Glyphs, measure, type TextStyle } from "./type";

const W = 880;
const H = 490;
const CX = W / 2;
/** Bề rộng còn lại giữa hai câu đối. */
const COLUMN = 600;
/** Seconds each title stays up; lanterns light up on the same beat. */
export const TITLE_SLOT = 3;

export function heroAlt(data: ProfileData): string {
  return (
    `${profile.name} (${profile.location}): ${profile.titles.join(", ")}. ${profile.intro.join(" ")} ` +
    `${couplet.join(" / ")}. ${data.total.toLocaleString("en-US")} contributions over the last year.`
  );
}

/** Câu đối đỏ viết dọc, mỗi chữ một hàng; gốc toạ độ tại điểm treo. */
function scroll(t: Theme, g: Glyphs, line: string): string {
  const words = line.split(" ");
  const step = 43;
  const w = 74;
  const h = words.length * step + 26;
  const style: TextStyle = { font: "brush", size: 28 };
  for (const word of words) if (measure(style, word) > w - 10) throw new Error(`couplet word is too wide: "${word}"`);
  const rod = (y: number) =>
    `<rect x="${-w / 2 - 7}" y="${y}" width="${w + 14}" height="8" rx="4" fill="${t.bark}"/>` +
    `<circle cx="${-w / 2 - 7}" cy="${y + 4}" r="5" fill="${t.gold}"/><circle cx="${w / 2 + 7}" cy="${y + 4}" r="5" fill="${t.gold}"/>`;
  return (
    `<path d="M-26 24L0 0L26 24" fill="none" stroke="${t.gold}" stroke-width="1.2"/>` +
    `<rect x="${-w / 2}" y="26" width="${w}" height="${h}" fill="${t.red}"/>` +
    `<rect x="${-w / 2 + 5}" y="36" width="${w - 10}" height="${h - 18}" fill="none" stroke="${t.onRed}" stroke-opacity=".6"/>` +
    rod(22) +
    rod(26 + h - 4) +
    words.map((word, i) => g.text(style, word, 0, 72 + i * step, { fill: t.onRed, anchor: "middle" })).join("")
  );
}

function firework(r: number, color: string): string {
  return Array.from({ length: 18 }, (_, i) => {
    const reach = i % 2 ? r * 0.72 : r;
    const [x0, y0] = polar(0, 0, reach * 0.35, i * 20);
    const [x1, y1] = polar(0, 0, reach, i * 20);
    return `<path d="M${n(x0)} ${n(y0)}L${n(x1)} ${n(y1)}" stroke="${color}" stroke-width="1.4" stroke-linecap="round" stroke-dasharray="7 4"/><circle cx="${n(x1)}" cy="${n(y1)}" r="1.8" fill="${color}"/>`;
  }).join("");
}

/** Tháp Rùa trên gò giữa Hồ Gươm; gốc toạ độ ở giữa chân gò. */
function turtleTower(t: Theme): string {
  const arches = (y: number, xs: readonly number[], w: number, h: number) =>
    xs.map((x) => `<path d="M${x - w / 2} ${y}v${-h + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y}Z"/>`).join("");
  return (
    `<path d="M-62 0C-50-10-32-13 0-13S50-10 62 0Z" fill="${t.leaf}"/>` +
    `<g fill="${t.panel}" stroke="${t.bark}" stroke-width="1.2">` +
    `<rect x="-31" y="-35" width="62" height="24"/><path d="M-35-35H35L31-39H-31Z"/>` +
    `<rect x="-23" y="-57" width="46" height="18"/><path d="M-27-57H27L23-61H-23Z"/>` +
    `<rect x="-11" y="-76" width="22" height="15"/><path d="M-19-74Q-11-78-9-85H9Q11-78 19-74Z"/></g>` +
    `<g fill="${t.bark}">${arches(-11, [-19, 0, 19], 10, 17)}${arches(-39, [-13, 0, 13], 7, 12)}<circle cy="-67" r="3.4"/></g>`
  );
}

/** Cầu Thê Húc: thân cong màu son, trụ gỗ đôi. */
function bridge(t: Theme): string {
  const half = 105;
  const y = (x: number) => -30 + 20 * (x / half) ** 2;
  const xs = Array.from({ length: 11 }, (_, i) => -half + (i * half) / 5);
  return (
    `<g fill="none" stroke="${t.red}" stroke-linecap="round">` +
    `<path stroke-width="5" d="M${-half} -10Q0 -50 ${half} -10"/>` +
    `<path stroke-width="1.8" d="M${-half} -24Q0 -64 ${half} -24"/>` +
    `<path stroke-width="1.8" d="${xs.map((x) => `M${n(x)} ${n(y(x))}v-14`).join("")}"/>` +
    `<path stroke-width="2.6" d="${xs.filter((_, i) => i % 2).map((x) => `M${n(x)} ${n(y(x))}V3`).join("")}"/></g>`
  );
}

function landscape(t: Theme): string {
  const ripples = [
    [150, 452, 60], [262, 462, 90], [430, 448, 70], [520, 470, 110], [690, 458, 80], [780, 474, 60], [90, 474, 70],
  ]
    .map(([x, y, w], i) => `<path class="rip" style="animation-delay:${-i * 0.9}s" d="M${x} ${y}q${w! / 4} -4 ${w! / 2} 0t${w! / 2} 0"/>`)
    .join("");
  return (
    `<path d="M0 412C90 372 150 398 230 386S380 362 470 388S640 366 720 382S830 366 880 390V490H0Z" fill="${t.hillFar}"/>` +
    `<path d="M0 432C120 404 210 424 330 414S560 420 660 408S820 414 880 404V490H0Z" fill="${t.hillNear}"/>` +
    `<path d="M0 436H880V490H0Z" fill="${t.water}"/>` +
    `<g transform="translate(258 442)">${turtleTower(t)}</g>` +
    `<g transform="translate(596 442)">${bridge(t)}</g>` +
    `<g fill="none" stroke="${t.line}" stroke-opacity=".55" stroke-width="1.3" stroke-linecap="round">${ripples}</g>`
  );
}

export function hero(t: Theme, data: ProfileData): string {
  const g = new Glyphs();
  const centre = { anchor: "middle" } as const;
  const title: TextStyle = { font: "title", size: 24, tracking: -0.01 };
  const intro: TextStyle = { font: "body", size: 17 };
  const pill: TextStyle = { font: "bold", size: 15 };
  const meta: TextStyle = { font: "mono", size: 12.5 };
  const metaText = `${profile.location} · ${profile.stack}`;
  for (const [style, text] of [
    ...profile.titles.map((s) => [title, s] as const),
    ...profile.intro.map((s) => [intro, s] as const),
    [meta, metaText] as const,
  ]) {
    if (measure(style, text) > COLUMN) throw new Error(`hero text runs into the couplets: "${text}"`);
  }

  const tet = tetLine();
  const pillW = measure(pill, tet) + 72;
  const flower = (x: number) => `<use href="#dao" transform="translate(${n(x)} 313) scale(.75)"/>`;
  const text = [
    g.text({ font: "brush", size: 25 }, profile.greeting, CX, 54, { fill: t.gold, ...centre }),
    g.text({ font: "brush", size: 108 }, profile.name, CX, 164, { fill: t.ink, ...centre }),
    ...profile.titles.map(
      (s, i) =>
        `<g class="ti" style="animation-delay:${i * TITLE_SLOT}s"${i ? ` opacity="0"` : ""}>${g.text(title, s, CX, 232, { fill: t.gold, ...centre })}</g>`,
    ),
    ...profile.intro.map((line, i) => g.text(intro, line, CX, 262 + i * 24, { fill: t.soft, ...centre })),
    `<rect x="${n(CX - pillW / 2)}" y="298" width="${n(pillW)}" height="30" rx="15" fill="${t.red}"/>`,
    flower(CX - pillW / 2 + 18),
    flower(CX + pillW / 2 - 18),
    g.text(pill, tet, CX, 318.5, { fill: t.onRed, ...centre }),
    g.text(meta, metaText, CX, 353, { fill: t.muted, ...centre }),
  ].join("");

  const night = t.name === "dark";
  const sky = night
    ? [
        [214, 116, 46, t.mai, 0],
        [668, 176, 40, t.peach, 1.7],
        [178, 268, 28, t.peachDeep, 3.1],
      ]
        .map(([x, y, r, color, delay]) => `<g transform="translate(${x} ${y})"><g class="fw" style="animation-delay:${delay}s" opacity=".75">${firework(r as number, color as string)}</g></g>`)
        .join("")
    : `<g fill="${t.ink}" fill-opacity=".8">` +
      [
        [642, 222, 0.7, 0],
        [706, 232, 0.55, -2],
        [214, 236, 0.6, -4],
      ]
        .map(([x, y, k, delay]) => `<g transform="translate(${x} ${y}) scale(${k})"><use class="bob" style="animation-delay:${delay}s" href="#en"/></g>`)
        .join("") +
      `</g>`;
  const clouds =
    `<g stroke="${t.line}" stroke-opacity=".5"><g transform="translate(170 376)"><use class="drift" href="#may"/></g>` +
    `<g transform="translate(700 352) scale(.8)"><use class="drift" style="animation-delay:-5s" href="#may"/></g></g>`;

  const style = motion(
    sway("cd", 0.9, 4.5),
    sway("br", 0.7, 5.5),
    fall(H),
    cycle("ti", profile.titles.length, TITLE_SLOT, {
      enter: "opacity:0;transform:translateY(10px)",
      lit: "opacity:1;transform:translateY(0)",
      exit: "opacity:0;transform:translateY(-10px)",
    }),
    `.rip{animation:rip 4s ease-in-out infinite alternate}@keyframes rip{from{transform:translateX(-8px)}to{transform:translateX(8px)}}`,
    `.drift{animation:drift 12s ease-in-out infinite alternate}@keyframes drift{from{transform:translateX(-14px)}to{transform:translateX(14px)}}`,
    night
      ? `.fw{animation:fw 4.6s cubic-bezier(.1,.7,.3,1) infinite backwards}@keyframes fw{0%{transform:scale(.05);opacity:0}8%{opacity:1}45%{transform:scale(1);opacity:.9}75%,100%{transform:scale(1.08) translateY(6px);opacity:0}}`
      : `.bob{animation:bob 6s ease-in-out infinite alternate}@keyframes bob{from{transform:translate(12px,8px)}to{transform:translate(-22px,-10px)}}`,
  );

  // Khoảng trống cho chữ, tính từ mép ngoài vào: hẹp dần khi xuống tới các dòng giới thiệu.
  const open = (x: number, y: number) => x < (y < 40 ? 330 : 268) && y < (x > 190 ? 208 : 300);

  const body =
    paper(t, W, H) +
    `<g clip-path="url(#page)">` +
    sky +
    clouds +
    landscape(t) +
    `<g transform="translate(884 -6)"><g class="br">${branch(t, "dao", 21, { x: 0, y: 0, angle: 254, length: 300, width: 9 }, 3, (x, y) => open(-x, y))}</g></g>` +
    `<g transform="translate(-4 -6)"><g class="br" style="animation-delay:-3s">${branch(t, "mai", 8, { x: 0, y: 0, angle: 106, length: 300, width: 9 }, 3, open)}</g></g>` +
    `<g transform="translate(74 22)"><g class="cd">${scroll(t, g, couplet[0])}</g></g>` +
    `<g transform="translate(${W - 74} 22)"><g class="cd" style="animation-delay:-2s">${scroll(t, g, couplet[1])}</g></g>` +
    petals(5, 14, W, H, [t.peach, t.mai, t.peachDeep]) +
    text +
    `</g>` +
    frame(t, W, H);
  return svgDoc({ width: W, height: H, title: heroAlt(data), style, defs: flowerDefs(t) + CLOUD + SWALLOW + clip("page", W, H) + g.defs(), body });
}
