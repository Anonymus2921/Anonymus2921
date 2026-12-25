import type { Day, ProfileData } from "./github";
import { motion, ROLL } from "./motion";
import { clip, flowerDefs, frame, paper, SWALLOW } from "./ornament";
import { n, svgDoc } from "./svg";
import type { Theme } from "./theme";
import { Glyphs, measure, type TextStyle } from "./type";

const W = 880;
const H = 262;
const PAD = 30;
const TOP = 134; // centre of the Sunday row
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Current and longest runs of days with a contribution. An empty today does not break the current run. */
export function streaks(days: readonly Day[]): { current: number; longest: number } {
  let longest = 0;
  let run = 0;
  for (const d of days) {
    run = d.count > 0 ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  let i = days.length - 1;
  if (days[i]?.count === 0) i--;
  let current = 0;
  while (i >= 0 && days[i]!.count > 0) {
    current++;
    i--;
  }
  return { current, longest };
}

function headline(data: ProfileData): [number, string][] {
  const { current, longest } = streaks(data.weeks.flat());
  return [
    [data.total, "contributions in the last year"],
    [current, `${current === 1 ? "day" : "days"} in the current streak`],
    [longest, `${longest === 1 ? "day" : "days"} in the longest streak`],
  ];
}

export function activityAlt(data: ProfileData): string {
  return `Contribution calendar: ${headline(data)
    .map(([v, l]) => `${v.toLocaleString("en-US")} ${l}`)
    .join(", ")}.`;
}

/**
 * Lịch đóng góp là một vườn đào: ngày trống là chấm đất, ngày càng nhiều đóng góp
 * hoa càng nở to. Vườn nở dần từ trái sang phải khi tải, chim én bay ngang.
 */
export function activityArt(t: Theme, data: ProfileData): string {
  const g = new Glyphs();
  const pitch = (W - PAD * 2) / data.weeks.length;

  const num: TextStyle = { font: "bold", size: 26, tracking: -0.02 };
  const label: TextStyle = { font: "mono", size: 11 };
  let x = PAD;
  const header = headline(data).map(([value, text], i) => {
    const rolled = g.roll(num, value.toLocaleString("en-US"), x, 82, { fill: t.ink, delay: 0.3 + i * 0.15 });
    const out = rolled.svg + g.text(label, text, x + rolled.width + 9, 82, { fill: t.muted });
    x += rolled.width + 9 + measure(label, text) + 34;
    return out;
  });
  if (x - 34 > W - PAD) throw new Error("activity headline is wider than the band");

  const months: string[] = [];
  let lastLabel = -3;
  data.weeks.forEach((week, c) => {
    const month = Number(week[0]!.date.slice(5, 7)) - 1;
    const previous = c > 0 ? Number(data.weeks[c - 1]![0]!.date.slice(5, 7)) - 1 : -1;
    if (month === previous || c - lastLabel < 3) return;
    months.push(g.text({ font: "mono", size: 10 }, MONTHS[month]!, PAD + c * pitch + 2, 116, { fill: t.muted }));
    lastLabel = c;
  });

  const columns = data.weeks.map((week, c) => {
    const cx = PAD + (c + 0.5) * pitch;
    const days = week
      .map((d) => `<use href="#c${d.level}" transform="translate(${n(cx)} ${n(TOP + d.weekday * pitch)}) rotate(${(c * 47 + d.weekday * 29) % 72})"/>`)
      .join("");
    return `<g class="wk" style="animation-delay:${n(0.2 + c * 0.018)}s">${days}</g>`;
  });

  const cells =
    `<g id="c0"><circle r="1.4" fill="${t.line}" opacity=".4"/></g>` +
    `<g id="c1"><use href="#nudao" transform="translate(0 2.6) scale(.8)"/></g>` +
    `<g id="c2"><use href="#dao" transform="scale(.5)"/></g>` +
    `<g id="c3"><use href="#dao" transform="scale(.64)"/></g>` +
    `<g id="c4"><use href="#mai" transform="scale(.8)"/></g>`;

  // Lúc nghỉ (reduced motion) chim đậu ở góc phải phía trên các tuần mới nhất.
  const bird =
    `<g class="glide" style="transform:translate(${W - 86}px,52px)"><use href="#en" transform="scale(.75)" fill="${t.ink}" fill-opacity=".85"/></g>`;

  const heading =
    g.text({ font: "brush", size: 25 }, "Vườn đào", PAD, 46, { fill: t.gold }) +
    g.text({ font: "mono", size: 11 }, "more contributions, fuller blossoms", PAD + 118, 44, { fill: t.muted });
  const style = motion(
    ROLL,
    `.wk{animation:wk .6s cubic-bezier(.3,1.4,.5,1) backwards}@keyframes wk{from{opacity:0;transform:translateY(8px)}}`,
    `.glide{animation:glide 22s linear infinite}` +
      `@keyframes glide{0%{transform:translate(${W + 40}px,70px)}12%{transform:translate(${W * 0.74}px,40px)}25%{transform:translate(${W * 0.46}px,64px)}38%{transform:translate(${W * 0.2}px,34px)}50%,100%{transform:translate(-50px,50px)}}`,
  );

  return svgDoc({
    width: W,
    height: H,
    title: activityAlt(data),
    style,
    defs: flowerDefs(t) + SWALLOW + cells + clip("page", W, H) + g.defs(),
    body: paper(t, W, H) + heading + header.join("") + months.join("") + columns.join("") + `<g clip-path="url(#page)">${bird}</g>` + frame(t, W, H),
  });
}
