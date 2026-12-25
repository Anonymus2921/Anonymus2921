import { icon } from "./card";
import { roles } from "./content";
import { TITLE_SLOT } from "./hero";
import { cycle, motion, sway } from "./motion";
import { clip, flowerDefs, frame, lantern, paper } from "./ornament";
import { n, svgDoc } from "./svg";
import type { Theme } from "./theme";
import { Glyphs, measure, type TextStyle } from "./type";

const W = 880;
const H = 276;
const PAD = 26;

export function rolesAlt(): string {
  return `What I do: ${roles.map((r) => `${r.title} (${r.stack.join(", ")})`).join("; ")}.`;
}

/** Kỹ năng là dãy đèn lồng treo trên dây hoa; đèn sáng lần lượt theo nhịp chức danh ở đầu trang. */
export function rolesArt(t: Theme): string {
  const g = new Glyphs();
  const col = (W - PAD * 2) / roles.length;
  const titleStyle: TextStyle = { font: "title", size: 17, tracking: -0.01 };
  const stackStyle: TextStyle = { font: "mono", size: 11 };
  const wire = (x: number) => 14 + 26 * (1 - ((x - W / 2) / (W / 2)) ** 2);

  const columns = roles.map((r, i) => {
    const cx = PAD + col * (i + 0.5);
    for (const w of [measure(titleStyle, r.title), ...r.stack.map((line) => measure(stackStyle, line))]) {
      if (w > col - 8) throw new Error(`role "${r.title}" is wider than its column`);
    }
    // Dây võng ở giữa nên bù độ dài dây treo để các đèn thẳng hàng.
    const top = wire(cx);
    const drop = 54 - top;
    const glow = `<circle class="glow" style="animation-delay:${i * TITLE_SLOT}s" cy="${n(drop + 40)}" r="58" fill="url(#halo)" opacity="0"/>`;
    return (
      `<g transform="translate(${n(cx)} ${n(top)})"><g class="den" style="animation-delay:${n(-i * 1.3)}s">` +
      `${lantern(t, drop, icon(r.icon, -12, -12, 24, t.onRed), glow)}</g></g>` +
      g.text(titleStyle, r.title, cx, 209, { fill: t.ink, anchor: "middle" }) +
      r.stack.map((line, j) => g.text(stackStyle, line, cx, 231 + j * 17, { fill: t.muted, anchor: "middle" })).join("")
    );
  });

  const garland = Array.from({ length: roles.length + 1 }, (_, i) => {
    const x = Math.min(W - 34, Math.max(34, PAD + col * i));
    return (
      `<g transform="translate(${n(x)} ${n(wire(x))})"><use href="#mai" transform="translate(-9 3) scale(.75)"/>` +
      `<use href="#dao" transform="translate(7 1) scale(.95)"/><use href="#nudao" transform="translate(17 8) rotate(130) scale(.8)"/></g>`
    );
  }).join("");

  const body =
    paper(t, W, H) +
    `<path clip-path="url(#page)" d="M0 14Q${W / 2} 66 ${W} 14" fill="none" stroke="${t.gold}" stroke-width="1.8"/>` +
    columns.join("") +
    garland +
    frame(t, W, H);
  const style = motion(
    sway("den", 3.2, 3.4),
    cycle("glow", roles.length, TITLE_SLOT, { enter: "opacity:0", lit: "opacity:1", exit: "opacity:0" }),
  );
  const halo =
    `<radialGradient id="halo"><stop offset=".45" stop-color="${t.mai}" stop-opacity=".75"/>` +
    `<stop offset="1" stop-color="${t.mai}" stop-opacity="0"/></radialGradient>`;
  return svgDoc({ width: W, height: H, title: rolesAlt(), style, defs: halo + flowerDefs(t) + clip("page", W, H) + g.defs(), body });
}
