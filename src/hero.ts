import { couplet, profile } from "./content";
import { CUE, dolly, filmDefs, filmStyle, NIGHT, nightShow, scenes, shot } from "./film";
import type { ProfileData } from "./github";
import { cycle, motion, sway } from "./motion";
import { branch, clip, CLOUD, fall, flowerDefs, frame, paper, petals, rng, SWALLOW } from "./ornament";
import { n, svgDoc } from "./svg";
import { tetLine, upcomingTet } from "./tet";
import type { Theme } from "./theme";
import { Glyphs, measure, type TextStyle } from "./type";

const W = 880;
const H = 490;
const CX = W / 2;
/** Bề rộng còn lại giữa hai câu đối. */
const COLUMN = 600;
/** Chiều cao dải đen trên và dưới khi chiếu phim. */
const BAR = 36;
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

/** Tháp Rùa trên gò giữa Hồ Gươm; gốc toạ độ ở giữa chân gò. */
function turtleTower(t: Theme): string {
  const [wall, opening] = t.name === "dark" ? ["#75617F", "#FFCF7A"] : [t.panel, t.bark];
  const arches = (y: number, xs: readonly number[], w: number, h: number) =>
    xs.map((x) => `<path d="M${x - w / 2} ${y}v${-h + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V${y}Z"/>`).join("");
  return (
    `<path d="M-62 0C-50-10-32-13 0-13S50-10 62 0Z" fill="${t.leaf}"/>` +
    `<g fill="${wall}" stroke="${t.bark}" stroke-width="1.2">` +
    `<rect x="-31" y="-35" width="62" height="24"/><path d="M-35-35H35L31-39H-31Z"/>` +
    `<rect x="-23" y="-57" width="46" height="18"/><path d="M-27-57H27L23-61H-23Z"/>` +
    `<rect x="-11" y="-76" width="22" height="15"/><path d="M-19-74Q-11-78-9-85H9Q11-78 19-74Z"/></g>` +
    `<g fill="${opening}">${arches(-11, [-19, 0, 19], 10, 17)}${arches(-39, [-13, 0, 13], 7, 12)}<circle cy="-67" r="3.4"/></g>`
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

/** Hồ Gươm. Nước vẽ dư xuống dưới khung vì máy quay phóng to cảnh này trong phim. */
function landscape(t: Theme): string {
  const night = t.name === "dark";
  const rand = rng(52);
  const ripples = [
    [150, 452, 60], [262, 462, 90], [430, 448, 70], [520, 470, 110], [690, 458, 80], [780, 474, 60], [90, 474, 70], [360, 478, 80], [600, 484, 70],
  ]
    .map(([x, y, w], i) => `<path class="rip" style="animation-delay:${-i * 0.9}s" d="M${x} ${y}q${w! / 4} -4 ${w! / 2} 0t${w! / 2} 0"/>`)
    .join("");
  const trees = Array.from({ length: 62 }, (_, i) => {
    const r = 8 + rand() * 11;
    return `<circle cx="${n(i * 14.6 + rand() * 8, 1)}" cy="${n(434 - r * 0.55, 1)}" r="${n(r, 1)}"/>`;
  }).join("");
  const lamps = night
    ? Array.from({ length: 24 }, (_, i) => {
        const x = n(18 + i * 37 + rand() * 14, 1);
        return `<g class="lap" style="animation-delay:${n(-rand() * 3, 1)}s"><circle cx="${x}" cy="431" r="1.7"/><path d="M${x} 440v${n(8 + rand() * 12, 1)}" stroke="${t.mai}" stroke-opacity=".4" stroke-width="1.8" stroke-linecap="round"/></g>`;
      }).join("")
    : "";
  const tower = turtleTower(t);
  const span = bridge(t);
  return (
    `<path d="M0 412C90 372 150 398 230 386S380 362 470 388S640 366 720 382S830 366 880 390V490H0Z" fill="${t.hillFar}"/>` +
    `<path d="M0 432C120 404 210 424 330 414S560 420 660 408S820 414 880 404V490H0Z" fill="${t.hillNear}"/>` +
    `<g fill="${t.tree}">${trees}</g><path d="M0 436H880V580H0Z" fill="${t.water}"/>` +
    `<g fill="${t.mai}">${lamps}</g>` +
    `<g opacity=".28"><g transform="translate(258 443) scale(1 -.5)">${tower}</g><g transform="translate(596 446) scale(1 -.5)">${span}</g></g>` +
    (night ? `<ellipse cx="258" cy="412" rx="74" ry="52" fill="url(#den)"/>` : "") +
    `<g transform="translate(258 442)">${tower}</g><g transform="translate(596 442)">${span}</g>` +
    `<g fill="none" stroke="${t.line}" stroke-opacity=".45" stroke-width="1.1" stroke-linecap="round">${ripples}</g>`
  );
}

const stars = (): string => {
  const rand = rng(88);
  let out = "";
  for (let i = 0; i < 80; i++) {
    const [x, y, r, glow, phase] = [rand() * W, rand() * 330, 0.6 + rand(), 0.35 + rand() * 0.5, -rand() * 3];
    // Chừa vùng chữ, nếu không sao trông như dấu chấm lạc trong câu.
    if (x > 215 && x < 665 && y > 30) continue;
    const twinkle = i % 4 ? "" : ` class="lap" style="animation-delay:${n(phase, 1)}s"`;
    out += `<circle${twinkle} cx="${n(x, 1)}" cy="${n(y, 1)}" r="${n(r, 1)}" fill="#FFF0D6" fill-opacity="${n(glow)}"/>`;
  }
  return out;
};

/** Khung tối của phim: hai dải đen, phụ đề từng cảnh, và tên người dùng có mặt ngay từ giây đầu. */
function titles(g: Glyphs): string {
  const caption = (cls: string, big: string, small: string) =>
    `<g class="${cls}" opacity="0"><rect y="300" width="420" height="160" fill="url(#toi)"/><g fill-opacity=".32">${g.text({ font: "brush", size: 46 }, big, 41.5, 419.5, { fill: "#1A0E1E" })}</g>` +
    g.text({ font: "brush", size: 46 }, big, 40, 418, { fill: "#FFF6E0" }) +
    g.text({ font: "monoMedium", size: 12, tracking: 0.1 }, small, 42, 440, { fill: "#FFF6E0" }) +
    `</g>`;
  return (
    caption("c1", "Én về", "MÙA XUÂN") +
    caption("c2", "Việt Nam", "TỪ MIỀN TÂY RA HẠ LONG") +
    caption("c3", "Hà Nội", "21.03°N  105.85°E") +
    caption("c4", "Hồ Gươm", "ĐÊM GIAO THỪA") +
    `<g class="lb" opacity="0"><path d="M0 0H${W}V${BAR}H0ZM0 ${H - BAR}H${W}V${H}H0Z" fill="#0B0710"/>` +
    g.text({ font: "monoMedium", size: 12, tracking: 0.06 }, profile.intro[0], CX, H - 12.5, { fill: "#E9D7B0", anchor: "middle" }) +
    `</g>`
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
        [212, 122, 0.52, t.mai, "phcuc", 0],
        [672, 182, 0.46, t.peach, "phlieu", 1.7],
        [178, 268, 0.3, t.peachDeep, "phvong", 3.1],
      ]
        .map(([x, y, k, color, kind, delay]) => `<g transform="translate(${x} ${y}) scale(${k})" color="${color}"><use class="fw" style="animation-delay:${delay}s" href="#${kind}" opacity=".75"/></g>`)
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

  const { finale, greeting, lake } = CUE;
  const tetNow = upcomingTet();
  const cheer: TextStyle = { font: "brush", size: 74 };
  const greetingArt =
    `<g class="s6" opacity="0"><g transform="translate(${CX} 232)"><g class="s6z"><ellipse cy="-8" rx="400" ry="104" fill="url(#bong)"/><g fill-opacity=".7">${g.text(cheer, "Chúc mừng năm mới", 2.5, 3, { fill: "#4A1026", ...centre })}</g>` +
    g.text(cheer, "Chúc mừng năm mới", 0, 0, { fill: "#FFE3A0", ...centre }) +
    (tetNow ? g.text({ font: "title", size: 21, tracking: 0.12 }, `${tetNow.name} · ${tetNow.year}`, 0, 46, { fill: "#FFF6E0", ...centre }) : "") +
    `</g></g></g>`;

  // Đêm Hồ Gươm vừa là cảnh phim vừa là nền của chế độ tối; chế độ sáng thì đêm tan dần thành sáng mùng Một.
  const lakeNight =
    `<g class="dem"${night ? "" : ` opacity="0"`}><rect width="${W}" height="${H}" fill="url(#troidem)"/>${stars()}${night ? "" : `<rect class="rang" width="${W}" height="${H}" fill="url(#binhminh)" opacity="0"/>`}<g class="cam">${landscape(NIGHT)}</g></g>`;

  const body =
    paper(t, W, H) +
    `<g clip-path="url(#page)">` +
    (night ? "" : landscape(t)) +
    lakeNight +
    `<g class="vao" style="animation-delay:${finale + 1}s">${sky}${clouds}</g>` +
    nightShow() +
    greetingArt +
    `<g class="canhp" style="animation-delay:${finale - 0.1}s"><g transform="translate(884 -6)"><g class="br">${branch(t, "dao", 21, { x: 0, y: 0, angle: 254, length: 300, width: 9 }, 3, (x, y) => open(-x, y))}</g></g></g>` +
    `<g class="canht" style="animation-delay:${finale - 0.1}s"><g transform="translate(-4 -6)"><g class="br" style="animation-delay:-3s">${branch(t, "mai", 8, { x: 0, y: 0, angle: 106, length: 300, width: 9 }, 3, open)}</g></g></g>` +
    couplet
      .map(
        (line, i) =>
          `<g transform="translate(${i ? W - 74 : 74} 22)"><g class="cuon" style="animation-delay:${n(finale + 0.5 + i * 0.25)}s"><g class="cd" style="animation-delay:${-i * 2}s">${scroll(t, g, line)}</g></g></g>`,
      )
      .join("") +
    `<g class="vao" style="animation-delay:${finale + 1}s">${petals(5, 14, W, H, [t.peach, t.mai, t.peachDeep])}</g>` +
    `<g class="ten" style="animation-delay:${finale + 0.7}s">${text}</g>` +
    scenes(
      `<g transform="translate(900 -30) scale(1.7)">${branch(NIGHT, "dao", 21, { x: 0, y: 0, angle: 254, length: 190, width: 9 }, 2)}</g>`,
    ) +
    titles(g) +
    `</g>` +
    frame(t, W, H);

  // Máy quay bắt đầu sát Tháp Rùa, lia sang cầu Thê Húc rồi lùi ra toàn cảnh trước khi pháo hoa nổ.
  const aim = (x: number, y: number, k: number) => `translate(${n(440 - x * k)}px,${n(255 - y * k)}px) scale(${k})`;
  const camera = CUE.pullOut - lake[0];
  const film =
    filmStyle() +
    `.cam{animation:cam ${n(camera)}s cubic-bezier(.45,.05,.4,1) ${lake[0]}s both}` +
    `@keyframes cam{0%{transform:${aim(258, 398, 2.7)};animation-timing-function:linear}48%{transform:${aim(400, 402, 2.2)}}100%{transform:none}}` +
    `.lap{animation:lap 2.2s ease-in-out infinite alternate}@keyframes lap{from{opacity:.35}to{opacity:1}}` +
    (night ? "" : `.dem{animation:dem 1.8s ease-in-out ${finale + 0.1}s backwards}@keyframes dem{from{opacity:1}to{opacity:0}}` +
      // Giữ bình minh đến khi lớp đêm tan hẳn, nếu không trời sẽ tối lại giữa chừng.
      `.rang{animation:rang 1.5s ease-in ${n(finale - 1.2)}s both}@keyframes rang{from{opacity:0}to{opacity:1}}`) +
    shot("s6", greeting, 0.5, 0.6) +
    dolly("s6z", greeting, "scale(.86)", "scale(1.04)", "cubic-bezier(.1,.8,.3,1)") +
    shot("c1", [0.8, 3.6], 0.5, 0.4) +
    shot("c2", [4.3, 8.7], 0.5, 0.4) +
    shot("c3", [9.4, 12.3], 0.5, 0.4) +
    shot("c4", [12.9, 15.2], 0.5, 0.4) +
    `.lb{animation:lb ${finale}s linear backwards}@keyframes lb{0%,95%{opacity:1}100%{opacity:0}}` +
    `.vao{animation:vao 1.2s ease-out backwards}@keyframes vao{from{opacity:0}}` +
    `.ten{animation:ten 1.1s cubic-bezier(.2,.8,.2,1) backwards}@keyframes ten{from{opacity:0;transform:translateY(16px)}}` +
    `.canhp{animation:canhp 1.4s cubic-bezier(.2,.8,.2,1) backwards}@keyframes canhp{from{opacity:0;transform:translate(150px,-110px)}}` +
    `.canht{animation:canht 1.4s cubic-bezier(.2,.8,.2,1) backwards}@keyframes canht{from{opacity:0;transform:translate(-150px,-110px)}}` +
    `.cuon{animation:cuon 1.1s cubic-bezier(.25,1.1,.4,1) backwards}@keyframes cuon{from{opacity:0;transform:scaleY(.04)}25%{opacity:1}}`;
  return svgDoc({
    width: W,
    height: H,
    title: heroAlt(data),
    style: style + motion(film),
    defs: flowerDefs(t) + CLOUD + SWALLOW + clip("page", W, H) + `<radialGradient id="bong"><stop stop-color="#120B26" stop-opacity=".78"/><stop offset=".55" stop-color="#120B26" stop-opacity=".5"/><stop offset="1" stop-color="#120B26" stop-opacity="0"/></radialGradient>` + filmDefs() + g.defs(),
    body,
  });
}
