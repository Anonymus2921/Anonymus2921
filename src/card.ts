import octicons from "@primer/octicons";
import { profile, type Project } from "./content";
import type { RepoStats } from "./github";
import { motion, ROLL, sway } from "./motion";
import { clip, fall, flowerDefs, frame, paper } from "./ornament";
import { drift, PLANT, plant, plantName } from "./plants";
import { n, svgDoc } from "./svg";
import type { Theme } from "./theme";
import { Glyphs, measure, wrap, type TextStyle } from "./type";

/** Half-width widget size: two sit side by side in the README. */
export const CARD = { W: 430, H: 262, PAD: 24 } as const;

/** Octicon at `size` px with its top-left corner at (x, y); prefers the 24px drawing. */
export function icon(name: string, x: number, y: number, size: number, fill: string): string {
  const o = octicons[name as keyof typeof octicons];
  if (!o) throw new Error(`unknown octicon "${name}"`);
  const h = o.heights[24] ? 24 : 16;
  return `<g fill="${fill}" stroke="none" transform="translate(${n(x)} ${n(y)}) scale(${n(size / h, 4)})">${o.heights[h]!.path}</g>`;
}

/** Nền giấy và khung chữ triện chung cho các thẻ nửa chiều rộng. */
export function cardDoc(t: Theme, o: { title: string; body: string; defs?: string; style?: string }): string {
  const { W, H } = CARD;
  return svgDoc({
    width: W,
    height: H,
    title: o.title,
    style: motion(ROLL, o.style ?? ""),
    defs: clip("page", W, H) + (o.defs ?? ""),
    body: paper(t, W, H) + o.body + frame(t, W, H),
  });
}

export function cardAlt(p: Project, s: RepoStats): string {
  return `${p.title}: ${p.story} ${s.stars} stars, ${s.forks} forks.`;
}

/** Thẻ dự án: tranh tứ quý treo bên trái, nội dung bên phải. */
export function card(t: Theme, p: Project, s: RepoStats): string {
  const { W, H, PAD } = CARD;
  const g = new Glyphs();
  const left = PAD + PLANT.W + 20;
  const column = W - PAD - left;

  const story: TextStyle = { font: "body", size: 14 };
  const lines = wrap(story, p.story, column);
  if (lines.length > 5) throw new Error(`story for ${p.repo} wraps to ${lines.length} lines; keep it to 5`);
  const title: TextStyle = { font: "title", size: 21, tracking: -0.015 };
  if (measure(title, p.title) > column) throw new Error(`title of ${p.repo} is too wide`);
  const pathStyle: TextStyle = { font: "mono", size: 10.5 };
  const fullPath = `${profile.projectsLogin}/${p.repo}`;
  // Đường dẫn quá dài thì chỉ hiện tên repo để không tràn thẻ.
  const path = measure(pathStyle, fullPath) > column ? p.repo : fullPath;

  const num: TextStyle = { font: "monoMedium", size: 12.5 };
  const stack: TextStyle = { font: "mono", size: 11.5 };
  const footY = H - 30;
  const stars = g.roll(num, String(s.stars), left + 18, footY, { fill: t.ink, delay: 0.3 });
  const forkX = left + 18 + stars.width + 14;
  const forks = g.roll(num, String(s.forks), forkX + 18, footY, { fill: t.ink, delay: 0.45 });
  if (forkX + 18 + forks.width + 12 > W - PAD - measure(stack, p.stack)) throw new Error(`footer of ${p.repo} overflows`);

  const picture =
    `<g transform="translate(${PAD} 28)"><rect width="${PLANT.W}" height="${PLANT.H}" rx="4" fill="${t.panel}"/>` +
    `<g clip-path="url(#tranh)">${plant(t, p.plant)}${drift(t, p.plant)}</g>` +
    `<rect width="${PLANT.W}" height="${PLANT.H}" rx="4" fill="none" stroke="${t.line}" stroke-opacity=".6"/>` +
    `<rect x="${PLANT.W - 46}" y="${PLANT.H - 24}" width="46" height="24" rx="4" fill="${t.red}"/>` +
    g.text({ font: "brush", size: 16 }, plantName[p.plant], PLANT.W - 23, PLANT.H - 7, { fill: t.onRed, anchor: "middle" }) +
    `</g>`;

  const body = [
    picture,
    g.text(pathStyle, path, left, 46, { fill: t.muted }),
    g.text(title, p.title, left, 78, { fill: t.ink }),
    ...lines.map((line, i) => g.text(story, line, left, 107 + i * 21, { fill: t.soft })),
    icon("star", left, footY - 11.5, 14, t.gold),
    stars.svg,
    icon("repo-forked", forkX, footY - 11.5, 14, t.gold),
    forks.svg,
    g.text(stack, p.stack, W - PAD, footY, { fill: t.muted, anchor: "end" }),
  ].join("");

  const style =
    `.gio{transform-box:fill-box;transform-origin:50% 100%}.g2{animation-delay:-1.6s!important}.g3{animation-delay:-2.7s!important}` + sway("gio", 1.6, 4) + fall(PLANT.H);
  const defs = `<clipPath id="tranh"><rect width="${PLANT.W}" height="${PLANT.H}" rx="4"/></clipPath>${flowerDefs(t)}${g.defs()}`;
  return cardDoc(t, { title: cardAlt(p, s), body, defs, style });
}
