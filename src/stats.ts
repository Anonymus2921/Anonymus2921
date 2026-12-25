import { CARD, cardDoc, icon } from "./card";
import { languages as config } from "./content";
import type { ProfileData } from "./github";
import { n } from "./svg";
import type { Theme } from "./theme";
import { Glyphs, measure, type TextStyle } from "./type";

/** `yearly` metrics cover the contribution calendar (the last 12 months); the rest are totals. */
type Metric = { value: number; label: string; icon: string; yearly?: boolean };

function metrics(data: ProfileData): Metric[] {
  return [
    { value: data.stars, label: "stars", icon: "star-fill" },
    { value: data.forks, label: "forks", icon: "repo-forked" },
    { value: data.followers, label: "followers", icon: "people" },
    { value: data.commits, label: "commits", icon: "git-commit", yearly: true },
    { value: data.pullRequests, label: "PRs", icon: "git-pull-request", yearly: true },
    { value: data.newRepos, label: "new repos", icon: "repo", yearly: true },
  ];
}

export function statsAlt(data: ProfileData): string {
  return `GitHub by the numbers: ${metrics(data)
    .map((m) => `${m.value.toLocaleString("en-US")} ${m.label}${m.yearly ? " in the last year" : ""}`)
    .join(", ")}.`;
}

/** Sáu tờ lịch bloc, mỗi tờ một con số; tờ lịch lật xuống khi tải. */
export function statsArt(t: Theme, data: ProfileData): string {
  const { W, PAD } = CARD;
  const g = new Glyphs();
  const num: TextStyle = { font: "bold", size: 32, tracking: -0.02 };
  const label: TextStyle = { font: "mono", size: 10.5 };
  const gap = 12;
  const w = (W - PAD * 2 - gap * 2) / 3;
  const h = 84;

  const sheets = metrics(data).map((m, i) => {
    const x = PAD + (i % 3) * (w + gap);
    const y = i < 3 ? 60 : 156;
    const text = m.yearly ? `${m.label} · 1y` : m.label;
    const labelW = 16 + measure(label, text);
    if (labelW > w - 8) throw new Error(`stat label "${text}" is wider than its sheet`);
    const lx = (w - labelW) / 2;
    const value = g.roll(num, m.value.toLocaleString("en-US"), w / 2, 65, { fill: t.ink, anchor: "middle", delay: 0.4 + i * 0.12 });
    return (
      `<g transform="translate(${n(x)} ${y})"><rect x="3" y="4" width="${n(w)}" height="${h}" rx="5" fill="${t.line}" fill-opacity=".28"/>` +
      `<g class="to" style="animation-delay:${n(0.1 + i * 0.1)}s"><rect width="${n(w)}" height="${h}" rx="5" fill="${t.panel}" stroke="${t.line}" stroke-opacity=".5"/>` +
      `<path d="M0 25V5a5 5 0 0 1 5-5H${n(w - 5)}a5 5 0 0 1 5 5V25Z" fill="${t.red}"/>` +
      icon(m.icon, lx, 7, 12, t.onRed) +
      g.text(label, text, lx + 16, 17, { fill: t.onRed }) +
      value.svg +
      `<path d="M${n(w - 14)} ${h}L${n(w)} ${h - 14}V${h - 5}a5 5 0 0 1-5 5Z" fill="${t.gold}" fill-opacity=".55"/></g>` +
      `<g fill="${t.gold}"><rect x="${n(w * 0.28)}" y="-6" width="4" height="12" rx="2"/><rect x="${n(w * 0.72 - 4)}" y="-6" width="4" height="12" rx="2"/></g></g>`
    );
  });

  const heading = g.text({ font: "brush", size: 23 }, "Lịch xuân", PAD + 14, 42, { fill: t.gold }) +
    g.text({ font: "mono", size: 11 }, "GitHub by the numbers", W - PAD - 14, 40, { fill: t.muted, anchor: "end" });
  return cardDoc(t, {
    title: statsAlt(data),
    body: heading + sheets.join(""),
    defs: g.defs(),
    style: `.to{animation:to .8s cubic-bezier(.3,1.3,.5,1) backwards}@keyframes to{from{transform:scaleY(.05);opacity:0}}`,
  });
}

/** Byte shares after `config.ignore`, top languages first, the rest as "Other". */
function shares(data: ProfileData): { name: string; share: number }[] {
  const kept = data.languages.filter((l) => !(config.ignore as readonly string[]).includes(l.name));
  const total = kept.reduce((sum, l) => sum + l.bytes, 0);
  if (!total) throw new Error("no language bytes left after the ignore list");
  const top = kept.slice(0, config.top).map((l) => ({ name: l.name, share: l.bytes / total }));
  const rest = 1 - top.reduce((sum, l) => sum + l.share, 0);
  return rest >= 0.005 ? [...top, { name: "Other", share: rest }] : top;
}

export function languagesAlt(data: ProfileData): string {
  return `Languages across public repositories: ${shares(data)
    .map((s) => `${s.name} ${Math.round(s.share * 100)}%`)
    .join(", ")}.`;
}

/** Mâm ngũ quả: năm loại quả là năm ngôn ngữ đứng đầu, độ dài thanh là tỉ lệ thật. */
export function languagesArt(t: Theme, data: ProfileData): string {
  const { W, PAD } = CARD;
  const g = new Glyphs();
  const list = shares(data);
  // Màu theo thứ tự: chuối, bưởi, cam, hồng, thanh long; phần "Other" dùng màu trung tính.
  const fruit = [t.leaf, t.mai, "#E98A2B", t.red, t.peachDeep, t.muted];

  const leafy = (x: number, y: number, a: number) =>
    `<path transform="translate(${x} ${y}) rotate(${a})" d="M0 0Q8-9 20-4Q12 4 0 0Z" fill="${t.leaf}"/>`;
  const round = (x: number, y: number, r: number, color: string) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}" stroke="${t.ink}" stroke-opacity=".22"/>` +
    `<path d="M${n(x - r * 0.62)} ${n(y - r * 0.1)}A${n(r * 0.64)} ${n(r * 0.64)} 0 0 1 ${n(x - r * 0.1)} ${n(y - r * 0.62)}" fill="none" stroke="#FFF" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/>`;
  const bananas = [118, 136, 154, 206, 224, 242]
    .map((a) => `<path transform="rotate(${a}) scale(1.4)" d="M-5 0C-11 26-10 48 0 62C10 48 11 26 5 0Z" fill="${fruit[0]}" stroke="${t.paper}" stroke-width="1.2"/>`)
    .join("");
  const scales = [[74, 104], [90, 100], [82, 118], [70, 122], [94, 116]]
    .map(([x, y]) => `<path d="M${x} ${y}q-6-6-2-13q7 5 2 13Z" fill="${t.leaf}"/>`)
    .join("");
  const tray =
    `<path d="M28 194H156Q150 210 122 212H62Q34 210 28 194Z" fill="${t.red}" stroke="${t.gold}" stroke-width="1.4"/>` +
    `<path d="M80 212H104L112 230H72Z" fill="${t.redDeep}"/><rect x="62" y="229" width="60" height="6" rx="3" fill="${t.gold}"/>` +
    `<path d="M40 202H144" stroke="${t.onRed}" stroke-dasharray="2 5" stroke-width="2"/>`;
  const basket =
    `<g transform="translate(92 196)">${bananas}</g>` +
    `<g>${leafy(81, 91, -40)}${leafy(83, 91, 215)}</g>` +
    round(88, 146, 27, fruit[1]!) +
    `<ellipse cx="82" cy="110" rx="19" ry="22" fill="${fruit[4]}" stroke="${t.ink}" stroke-opacity=".22"/>${scales}` +
    round(50, 172, 20, fruit[2]!) + round(134, 172, 20, fruit[3]!) + round(94, 180, 15, fruit[2]!) + round(118, 140, 15, fruit[3]!) +
    round(54, 142, 13, fruit[2]!) + leafy(50, 153, -20) + leafy(134, 153, -25) + leafy(118, 126, -30);

  const name: TextStyle = { font: "body", size: 13.5 };
  const pct: TextStyle = { font: "monoMedium", size: 12 };
  const x0 = 192;
  const right = W - PAD - 6;
  const rows = list.map((s, i) => {
    const y = 74 + i * 29;
    if (x0 + 16 + measure(name, s.name) > right - 40) throw new Error(`language "${s.name}" is too long for the legend`);
    const value = s.share < 0.01 ? "<1%" : `${Math.round(s.share * 100)}%`;
    const width = right - x0;
    return (
      `<circle cx="${x0 + 5}" cy="${y - 4.5}" r="5" fill="${fruit[i]}"/>` +
      g.text(name, s.name, x0 + 16, y, { fill: t.ink }) +
      g.roll(pct, value, right, y, { fill: t.muted, anchor: "end", delay: 0.3 + i * 0.12 }).svg +
      `<rect x="${x0}" y="${y + 6}" width="${width}" height="4" rx="2" fill="${t.panel}"/>` +
      `<g transform="translate(${x0} ${y + 6})"><rect class="bar" style="animation-delay:${n(0.2 + i * 0.12)}s" width="${n(Math.max(3, s.share * width))}" height="4" rx="2" fill="${fruit[i]}"/></g>`
    );
  });

  const heading = g.text({ font: "brush", size: 23 }, "Mâm ngũ quả", PAD + 14, 42, { fill: t.gold }) +
    g.text({ font: "mono", size: 11 }, "languages · public repos", W - PAD - 14, 40, { fill: t.muted, anchor: "end" });
  return cardDoc(t, {
    title: languagesAlt(data),
    body: heading + basket + tray + rows.join(""),
    defs: g.defs(),
    style: `.bar{animation:bar 1.1s cubic-bezier(.2,.7,.2,1) backwards}@keyframes bar{from{transform:scaleX(0)}}`,
  });
}
