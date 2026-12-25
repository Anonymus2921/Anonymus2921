import { n, polar } from "./svg";
import { lantern, rng } from "./ornament";
import { themes, type Theme } from "./theme";

/**
 * Đoạn phim mở đầu của ảnh đầu trang, tính bằng giây từ lúc tải. Phim chạy một lần;
 * mọi cảnh có opacity 0 khi nghỉ nên ảnh tĩnh (reduced motion) là khung hình kết.
 */
export const CUE = {
  spring: [0, 4],
  country: [3.4, 9.2],
  hanoi: [8.6, 12.8],
  lake: [12.2, 14.8],
  pullOut: 17,
  fireworks: 15.4,
  greeting: [16.4, 19.6],
  finale: 19.2,
} as const;

const W = 880;
const H = 490;
/** Cảnh cuối của phim luôn là ban đêm, kể cả khi trang ở chế độ sáng. */
export const NIGHT: Theme = themes.find((t) => t.name === "dark")!;

/** Hiện rồi ẩn một cảnh trong khoảng thời gian cho trước. */
export function shot(cls: string, [from, to]: readonly [number, number], fadeIn: number, fadeOut: number): string {
  const d = to - from;
  return (
    `.${cls}{animation:${cls} ${n(d)}s linear ${from}s backwards}` +
    `@keyframes ${cls}{0%{opacity:0}${n((fadeIn / d) * 100)}%,${n(100 - (fadeOut / d) * 100)}%{opacity:1}100%{opacity:0}}`
  );
}

/** Chuyển động máy quay trong một cảnh. */
export const dolly = (cls: string, [from, to]: readonly [number, number], start: string, end: string, ease = "cubic-bezier(.4,.1,.5,.95)"): string =>
  `.${cls}{animation:${cls} ${n(to - from)}s ${ease} ${from}s both}@keyframes ${cls}{from{transform:${start}}to{transform:${end}}}`;

type Waypoint = readonly [x: number, y: number, scale: number];

/** Đường bay mượt qua các điểm (Catmull-Rom), đầu chim luôn hướng theo tiếp tuyến. */
function flight(cls: string, [from, to]: readonly [number, number], points: readonly Waypoint[]): string {
  const at = (u: number): [number, number, number] => {
    const s = Math.min(points.length - 2, Math.floor(u * (points.length - 1)));
    const f = u * (points.length - 1) - s;
    const p = [-1, 0, 1, 2].map((k) => points[Math.max(0, Math.min(points.length - 1, s + k))]!);
    return [0, 1, 2].map((c) => {
      const [a, b, d, e] = p.map((q) => q[c]!) as [number, number, number, number];
      return 0.5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f ** 3);
    }) as [number, number, number];
  };
  const frames = 40;
  let turn = 0;
  const keys = Array.from({ length: frames + 1 }, (_, i) => {
    const u = i / frames;
    const [x, y, k] = at(u);
    const [xa, ya] = at(Math.max(0, u - 0.01));
    const [xb, yb] = at(Math.min(1, u + 0.01));
    let angle = (Math.atan2(yb - ya, xb - xa) * 180) / Math.PI;
    // Giữ góc liên tục để chim không quay ngược một vòng khi lượn quá 180 độ.
    while (angle - turn > 180) angle -= 360;
    while (angle - turn < -180) angle += 360;
    turn = angle;
    // Bay về bên trái thì lật thân để bụng chim vẫn hướng xuống đất.
    const side = xb < xa ? -1 : 1;
    return `${n(u * 100)}%{transform:translate(${n(x, 1)}px,${n(y, 1)}px) rotate(${n(angle, 1)}deg) scale(${n(k)},${n(k * side)})}`;
  });
  return `.${cls}{animation:${cls} ${n(to - from)}s linear ${from}s both}@keyframes ${cls}{${keys.join("")}}`;
}

/** Chim én nhìn nghiêng, đầu hướng sang phải; hai cánh vỗ độc lập với thân. */
function swallow(cls: string, beat: number): string {
  const flap = `style="animation-duration:${beat}s"`;
  return (
    `<g class="${cls}">` +
    `<path class="canh" ${flap} d="M12-4C8-26-10-52-46-66C-38-44-28-20-10-3Z" fill="#34427A"/>` +
    `<path d="M-22 0L-70-17C-55-6-46-1-38 2C-47 6-56 13-66 25C-47 17-32 10-20 6Z" fill="#1F2A57"/>` +
    `<path d="M36 0C30-7 18-10 5-8C-8-6-20-3-30 2C-20 7-6 10 7 9C20 8 30 5 36 0Z" fill="#27346B"/>` +
    `<path d="M29 4C20 8 6 10-6 9C-14 8-22 6-28 3C-12 4 10 4 24 1Z" fill="#FFF3DE"/>` +
    `<path d="M36 0C31 4 24 6 18 5C20 1 26-2 36 0Z" fill="#C6573A"/><path d="M34-1.4L42 .6L34 2Z" fill="#2B2230"/><circle cx="27" cy="-3" r="1.5" fill="#FFF"/>` +
    `<path class="canh" ${flap} d="M10 2C10 22 0 46-32 62C-28 42-22 20-10 3Z" fill="#1F2A57"/>` +
    `<path class="canh" ${flap} d="M2 6C0 20-8 36-24 50C-20 34-16 18-8 6Z" fill="#4A5A98" opacity=".6"/></g>`
  );
}

/** Dải núi đồi lượn sóng, phủ kín từ sống núi xuống đáy khung. */
function ridge(width: number, y: number, amp: number, seed: number, fill: string): string {
  const rand = rng(seed);
  const [a, b, c] = [rand() * 6, rand() * 6, rand() * 6];
  let d = `M-20 ${H + 60}`;
  for (let x = -20; x <= width + 20; x += 20) {
    const v = Math.sin(x / 118 + a) * 0.55 + Math.sin(x / 61 + b) * 0.28 + Math.sin(x / 263 + c) * 0.7;
    d += `L${x} ${n(y - v * amp, 1)}`;
  }
  return `<path d="${d}V${H + 60}Z" fill="${fill}"/>`;
}

const gradient = (id: string, stops: readonly [number, string][]): string =>
  `<linearGradient id="${id}" x2="0" y2="1">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`;

const softCloud = (x: number, y: number, k: number): string =>
  `<g transform="translate(${x} ${y}) scale(${k})" fill="#FFF8EC" fill-opacity=".72"><ellipse rx="78" ry="13"/><ellipse cx="-22" cy="-12" rx="32" ry="18"/><ellipse cx="18" cy="-17" rx="38" ry="24"/><ellipse cx="50" cy="-6" rx="25" ry="13"/></g>`;

const sunDisc = (x: number, y: number, r: number): string =>
  `<circle cx="${x}" cy="${y}" r="${r * 3.4}" fill="url(#nang)"/><circle cx="${x}" cy="${y}" r="${r}" fill="#FFF1C9"/>`;

// ─── Cảnh 1: én về ───────────────────────────────────────────────────────────

function springScene(foreground: string): string {
  const rand = rng(77);
  const grass = Array.from({ length: 90 }, (_, i) => {
    const x = i * 13 + rand() * 9;
    const h = 24 + rand() * 34;
    return `M${n(x, 1)} 468q${n(rand() * 8 - 2, 1)} ${n(-h * 0.6, 1)} ${n(8 + rand() * 8, 1)} ${n(-h, 1)}`;
  }).join("");
  return (
    `<g class="s1" opacity="0"><rect width="${W}" height="${H}" fill="url(#troixuan)"/>${sunDisc(610, 250, 40)}` +
    `<g class="m1a">${softCloud(170, 120, 1.1)}${softCloud(520, 90, 0.8)}${softCloud(900, 150, 1.2)}${ridge(1050, 330, 40, 3, "#C6B4C9")}</g>` +
    `<g class="m1b">${ridge(1150, 372, 30, 9, "#A3B695")}${ridge(1150, 410, 20, 15, "#7FA36B")}</g>` +
    `<g class="m1c">${ridge(1250, 440, 8, 4, "#5C8A4C")}<path d="${grass}" fill="none" stroke="#3F6E3B" stroke-width="2.4" stroke-linecap="round"/></g>` +
    `<g class="b1c">${swallow("b1d", 0.2)}${swallow("b1e", 0.23)}${swallow("b1f", 0.19)}</g>` +
    swallow("b1b", 0.24) +
    `<g class="m1d">${foreground}</g>` +
    swallow("b1a", 0.3) +
    `</g>`
  );
}

// ─── Cảnh 2: đất nước ────────────────────────────────────────────────────────

const WORLD = 2200;

function palm(x: number, y: number, h: number, lean: number): string {
  const fronds = [-168, -140, -108, -78, -48, -18, 8]
    .map((a) => {
      const [ex, ey] = polar(0, 0, 66, a + 90);
      const droop = ey + 26;
      return `<path d="M0 0Q${n(ex * 0.5, 1)} ${n(ey * 0.9 - 14, 1)} ${n(ex, 1)} ${n(droop, 1)}Q${n(ex * 0.46, 1)} ${n(ey * 0.5 + 4, 1)} 0 0Z"/>`;
    })
    .join("");
  return (
    `<g transform="translate(${x} ${y})"><path d="M0 0Q${lean * 0.1} ${-h * 0.6} ${lean} ${-h}" fill="none" stroke="#6B4B38" stroke-width="8" stroke-linecap="round"/>` +
    `<g transform="translate(${lean} ${-h})"><g class="la" fill="#2F7A4C" stroke="#245F3D" stroke-width=".8">${fronds}</g><g fill="#8C5A33"><circle cx="-5" cy="7" r="5"/><circle cx="6" cy="8" r="5"/><circle cy="13" r="5"/></g></g></g>`
  );
}

/** Người đội nón lá chèo xuồng chở trái cây. */
const sampan = (x: number, y: number): string =>
  `<g transform="translate(${x} ${y})"><g class="thuyen"><path d="M52-64L70 12" stroke="#5B3B2A" stroke-width="3" stroke-linecap="round"/>` +
  `<path d="M44-10V-34Q44-46 54-46Q63-46 64-34L67-10Z" fill="#7B3F61"/><path d="M52-34L62-26" stroke="#F0C9A4" stroke-width="5" stroke-linecap="round"/><circle cx="54" cy="-52" r="7" fill="#F0C9A4"/><path d="M34-51L54-70L74-51Q54-45 34-51Z" fill="#F7E2B0" stroke="#C99B52"/>` +
  `<g stroke="#00000022"><circle cx="-34" cy="-13" r="8" fill="#F2A33A"/><circle cx="-20" cy="-14" r="9" fill="#D8493C"/><circle cx="-5" cy="-13" r="8" fill="#F5CB45"/><circle cx="9" cy="-13" r="8" fill="#7DB04A"/><circle cx="-27" cy="-24" r="8" fill="#F5CB45"/><circle cx="-12" cy="-25" r="8" fill="#F2A33A"/></g>` +
  `<path d="M-92-20Q-60 0 0 0T92-20Q70 16 40 16H-40Q-70 16-92-20Z" fill="#54362A"/><path d="M-84-13Q-50 5 0 5T84-13" fill="none" stroke="#C98B52" stroke-width="2"/></g></g>`;

function terraces(cx: number): string {
  const colors = ["#5C9A4E", "#8DB84F", "#D8C552", "#A9C458", "#E8CF62", "#79AC4F", "#C7CC58", "#94BC52", "#E2C95A", "#6FA44C"];
  const layers = colors
    .map((color, k) => {
      const half = 170 + k * 34;
      const pts = Array.from({ length: 33 }, (_, i) => {
        const u = i / 16 - 1;
        const y = 176 + k * 27 + Math.abs(u) ** 2.1 * (190 - k * 11) + Math.sin(u * 6 + k * 1.1) * 8;
        return `${n(cx + u * half + Math.sin(k * 1.7) * 26, 1)} ${n(y, 1)}`;
      });
      const line = `M${pts.join("L")}`;
      return `<path d="${line}V560H${n(cx - half)}Z" fill="${color}"/><path d="${line}" fill="none" stroke="#F8F3C8" stroke-opacity=".75" stroke-width="2.4"/>`;
    })
    .join("");
  const hut = (x: number, y: number, k: number) =>
    `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-18 0V16M-6 0V16M6 0V16M18 0V16" stroke="#5B3B2A" stroke-width="3"/><rect x="-22" y="-18" width="44" height="19" fill="#9A6541"/><rect x="-5" y="-14" width="10" height="15" fill="#4D3022"/><path d="M-32-16L-14-42H14L32-16Z" fill="#6E4A35"/><path d="M-32-16H32" stroke="#C99B5E" stroke-width="2"/></g>`;
  return layers + hut(cx - 74, 262, 1) + hut(cx + 96, 318, 1.15) + hut(cx - 10, 214, 0.75);
}

function karst(x: number, y: number, w: number, h: number, rock: string, shade: string, moss: string): string {
  return (
    `<g transform="translate(${x} ${y})"><path d="M${-w} 0C${n(-w * 1.05)} ${n(-h * 0.5)} ${n(-w * 0.72)} ${n(-h * 0.78)} ${n(-w * 0.45)} ${n(-h * 0.92)}Q${n(-w * 0.05)} ${n(-h * 1.12)} ${n(w * 0.34)} ${n(-h * 0.88)}C${n(w * 0.78)} ${n(-h * 0.72)} ${n(w * 0.94)} ${n(-h * 0.36)} ${w} 0Z" fill="${rock}"/>` +
    `<path d="M${n(w * 0.1)} ${n(-h)}Q${n(w * 0.22)} ${n(-h * 0.95)} ${n(w * 0.34)} ${n(-h * 0.88)}C${n(w * 0.78)} ${n(-h * 0.72)} ${n(w * 0.94)} ${n(-h * 0.36)} ${w} 0H${n(w * 0.25)}Q${n(w * 0.42)} ${n(-h * 0.5)} ${n(w * 0.1)} ${n(-h)}Z" fill="${shade}"/>` +
    `<path d="M${n(-w * 0.66)} ${n(-h * 0.74)}Q${n(-w * 0.45)} ${n(-h * 0.98)} ${n(-w * 0.05)} ${n(-h * 1.02)}Q${n(w * 0.24)} ${n(-h * 1)} ${n(w * 0.44)} ${n(-h * 0.8)}Q${n(w * 0.2)} ${n(-h * 0.84)} ${n(w * 0.1)} ${n(-h * 0.72)}Q${n(-w * 0.1)} ${n(-h * 0.86)} ${n(-w * 0.26)} ${n(-h * 0.7)}Q${n(-w * 0.44)} ${n(-h * 0.8)} ${n(-w * 0.66)} ${n(-h * 0.74)}Z" fill="${moss}"/>` +
    `<path d="M${n(-w * 0.5)} ${n(-h * 0.5)}l${n(w * 0.08)} ${n(h * 0.3)}M${n(-w * 0.15)} ${n(-h * 0.58)}l${n(w * 0.05)} ${n(h * 0.36)}M${n(-w * 0.72)} ${n(-h * 0.24)}l${n(w * 0.05)} ${n(h * 0.16)}" stroke="${shade}" stroke-width="2" stroke-linecap="round"/>` +
    `<ellipse rx="${n(w * 1.12)}" ry="4" cy="1" fill="#EAF6EE" fill-opacity=".55"/></g>`
  );
}

/** Thuyền buồm nâu cánh dơi trên vịnh Hạ Long. */
function junk(x: number, y: number, k: number): string {
  const sail = (dx: number, h: number, w: number) =>
    `<g transform="translate(${dx} -14)"><path d="M0 0V${-h - 8}" stroke="#4D3022" stroke-width="3"/><path d="M-4-4Q${-w * 0.5} ${-h * 0.5} -2 ${-h}Q${w * 0.75} ${-h * 0.92} ${w} ${-h * 0.46}Q${w * 0.9} ${-h * 0.14} ${w * 0.72} -4Z" fill="#B5522F"/>` +
    `<path d="M-3 ${n(-h * 0.78)}L${n(w * 0.66)} ${n(-h * 0.72)}M-10 ${n(-h * 0.52)}L${n(w * 0.98)} ${n(-h * 0.48)}M-9 ${n(-h * 0.26)}L${n(w * 0.93)} ${n(-h * 0.24)}" stroke="#7E331D" stroke-width="1.8"/></g>`;
  return (
    `<g transform="translate(${x} ${y}) scale(${k})"><g class="thuyen">${sail(-44, 74, 36)}${sail(0, 108, 50)}${sail(50, 66, 30)}` +
    `<path d="M-84-26L-66-12H70L92-30L78 12Q74 18 64 18H-60Q-70 18-74 8Z" fill="#5E3A29"/><path d="M-72-2H82" stroke="#D9A35C" stroke-width="2.5"/><rect x="-30" y="-20" width="56" height="9" fill="#8A5638"/></g></g>`
  );
}

function countryScene(): string {
  const glints = Array.from({ length: 46 }, (_, i) => `M${(i * 97) % WORLD} ${376 + ((i * 53) % 92)}h${18 + ((i * 31) % 40)}`).join("");
  const reeds = Array.from({ length: 34 }, (_, i) => `M${i * 19 + ((i * 7) % 11)} 470q2-22 ${(i % 3) * 7 - 5}-${36 + ((i * 13) % 22)}`).join("");
  return (
    `<g class="s2" opacity="0"><rect width="${W}" height="${H}" fill="url(#troingay)"/>${sunDisc(700, 120, 30)}` +
    `<g class="m2a">${softCloud(210, 100, 1)}${softCloud(560, 140, 0.8)}${softCloud(880, 92, 1.1)}${ridge(1500, 296, 46, 31, "#A9CBCB")}${ridge(1500, 330, 30, 12, "#86B5B2")}</g>` +
    `<g class="m2b"><rect y="358" width="${WORLD}" height="220" fill="url(#nuoc)"/><path d="${glints}" stroke="#EAF7EC" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/>` +
    `<path d="M-20 372Q140 338 330 352T700 366L780 376Q500 392 260 384T-20 392Z" fill="#4E8F4B"/>` +
    palm(70, 366, 190, 34) + palm(150, 362, 142, -22) + palm(236, 360, 214, 46) + palm(452, 364, 160, -34) + palm(530, 368, 206, 30) + palm(622, 370, 132, 24) +
    sampan(400, 412) +
    terraces(1060) +
    karst(1430, 366, 46, 128, "#9DB9AE", "#87A69E", "#7FAE84") + karst(1560, 362, 60, 172, "#93B2A8", "#7D9F98", "#74A67C") + karst(1996, 362, 54, 150, "#9DB9AE", "#87A69E", "#7FAE84") +
    karst(1494, 384, 62, 218, "#7F9C8E", "#5F7F76", "#4F8C58") + karst(1666, 380, 48, 150, "#7F9C8E", "#5F7F76", "#4F8C58") +
    karst(1906, 390, 74, 246, "#7F9C8E", "#5F7F76", "#4F8C58") + karst(2092, 392, 82, 206, "#748F84", "#56756E", "#458050") +
    junk(1778, 424, 1.05) + junk(1618, 400, 0.42) +
    `</g><g class="m2c"><path d="${reeds}" fill="none" stroke="#2E6B40" stroke-width="3.4" stroke-linecap="round"/></g></g>`
  );
}

// ─── Cảnh 3: Hà Nội ──────────────────────────────────────────────────────────

/** Khuê Văn Các, gốc toạ độ ở giữa chân nền. */
function khueVanCac(): string {
  const roof = (y: number, eave: number, top: number, h: number) =>
    `<path d="M${-eave} ${y - 9}Q${-eave * 0.82} ${y + 3} ${-eave * 0.6} ${y}H${eave * 0.6}Q${eave * 0.82} ${y + 3} ${eave} ${y - 9}Q${eave * 0.72} ${y - 10} ${top} ${y - h}H${-top}Q${-eave * 0.72} ${y - 10} ${-eave} ${y - 9}Z" fill="#B4472F"/>` +
    `<path d="M${-eave * 0.62} ${y - 1}H${eave * 0.62}" stroke="#F2B45E" stroke-width="2"/>` +
    Array.from({ length: 11 }, (_, i) => `<path d="M${n((i - 5) * (top / 5.6))} ${y - h + 2}L${n((i - 5) * (eave / 8.6))} ${y - 4}" stroke="#8A2F20" stroke-width="1.4"/>`).join("");
  const rays = Array.from({ length: 12 }, (_, i) => {
    const [a, b] = polar(0, -164, 10, i * 30);
    const [c, d] = polar(0, -164, 24, i * 30);
    return `M${n(a)} ${n(b)}L${n(c)} ${n(d)}`;
  }).join("");
  const pillar = (x: number, w: number) =>
    `<rect x="${x - w / 2}" y="-116" width="${w}" height="112" fill="#D9A777"/><rect x="${x + w / 2 - 6}" y="-116" width="6" height="112" fill="#B67F5A"/><path d="M${x - w / 2 + 5} -104V-16M${x + w / 2 - 9} -104V-16" stroke="#A66E4C" stroke-width="1.4"/><rect x="${x - w / 2 - 3}" y="-8" width="${w + 6}" height="8" fill="#B67F5A"/>`;
  return (
    `<path d="M-108 12H108L98 0H-98Z" fill="#8E6A72"/><path d="M-122 24H122L112 12H-112Z" fill="#7A5966"/>` +
    `<rect x="-52" y="-112" width="104" height="112" fill="#FFCB7A" fill-opacity=".34"/>` +
    pillar(-36, 15) + pillar(36, 15) + pillar(-68, 26) + pillar(68, 26) +
    `<rect x="-88" y="-128" width="176" height="13" fill="#C08A62"/><rect x="-92" y="-131" width="184" height="5" fill="#E6BC8C"/>` +
    `<rect x="-58" y="-196" width="116" height="66" fill="#8C3A2B"/><path d="M-58-134H58M-58-142H58M-50-142v8M-40-142v8M-30-142v8M30-142v8M40-142v8M50-142v8" stroke="#E0A050" stroke-width="1.8"/>` +
    `<path d="M-52-196V-131M52-196V-131" stroke="#5E2019" stroke-width="7"/>` +
    `<circle cy="-164" r="27" fill="#5E2019"/><circle cy="-164" r="24" fill="#FFD98A"/><circle cy="-164" r="10" fill="none" stroke="#8C3A2B" stroke-width="3"/><path d="${rays}" stroke="#8C3A2B" stroke-width="2.6"/>` +
    roof(-194, 102, 58, 24) + `<rect x="-46" y="-232" width="92" height="15" fill="#8C3A2B"/>` + roof(-230, 80, 38, 30) +
    `<path d="M-42-260H42" stroke="#8A2F20" stroke-width="6" stroke-linecap="round"/><path d="M-40-262q-10-2-11-11M40-262q10-2 11-11" fill="none" stroke="#8A2F20" stroke-width="4" stroke-linecap="round"/><circle cy="-267" r="5" fill="#F2B45E"/>`
  );
}

function oldQuarter(): string {
  const rand = rng(36);
  const walls = ["#E2A94F", "#CF7F55", "#D9BD86", "#8FA38A", "#C96F5E", "#E3B96B"];
  let out = "";
  const row = (x0: number, x1: number) => {
    let x = x0;
    let i = Math.floor(rand() * 6);
    while (x < x1) {
      const w = 46 + rand() * 26;
      const floors = 2 + Math.floor(rand() * 3);
      const h = floors * 46 + 14;
      const y = 404 - h;
      out += `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${walls[i++ % walls.length]}"/><rect x="${n(x + w - 7)}" y="${n(y)}" width="7" height="${n(h)}" fill="#3A1C3F" fill-opacity=".2"/>`;
      out += rand() > 0.4
        ? `<path d="M${n(x - 5)} ${n(y + 2)}L${n(x + 7)} ${n(y - 20)}H${n(x + w - 7)}L${n(x + w + 5)} ${n(y + 2)}Z" fill="#9A4434"/><path d="M${n(x - 5)} ${n(y + 2)}H${n(x + w + 5)}" stroke="#6E2B28" stroke-width="3"/>`
        : `<path d="M${n(x - 3)} ${n(y)}H${n(x + w + 3)}M${n(x + 2)} ${n(y - 9)}H${n(x + w - 2)}" stroke="#7D4A3F" stroke-width="5"/>`;
      for (let f = 0; f < floors; f++) {
        const wy = y + 12 + f * 46;
        const ground = f === floors - 1;
        for (const wx of [x + w * 0.27, x + w * 0.7]) {
          const lit = rand() > 0.28;
          out += `<rect x="${n(wx - 7)}" y="${n(wy)}" width="14" height="${ground ? 40 : 24}" fill="${lit ? "#FFDF8F" : "#5B3550"}"/><path d="M${n(wx)} ${n(wy)}v${ground ? 40 : 24}" stroke="#5B3550" stroke-width="1.4"/>`;
          if (!ground) out += `<path d="M${n(wx - 11)} ${n(wy)}v24M${n(wx + 11)} ${n(wy)}v24" stroke="#4F7C72" stroke-width="5"/>`;
        }
        if (!ground) out += `<path d="M${n(x + 3)} ${n(wy + 27)}H${n(x + w - 3)}" stroke="#4A2742" stroke-width="2.6"/>`;
      }
      x += w + 2;
    }
  };
  row(-70, 270);
  row(628, 960);
  return out;
}

/** Xe đạp chở đào Tết, đi từ trái sang phải. */
function flowerBike(): string {
  const wheel = (x: number) =>
    `<g transform="translate(${x} 0)"><circle r="21" fill="none" stroke="#2B1830" stroke-width="3.4"/><g class="banh"><path d="M-20 0H20M0-20V20M-14-14L14 14M-14 14L14-14" stroke="#6A4A66" stroke-width="1"/></g></g>`;
  const blooms = [[-46, -58, 1.2], [-28, -70, 1.3], [-62, -74, 1.1], [-44, -86, 1.35], [-20, -92, 1.05], [-66, -98, 1], [-38, -108, 1.15], [-54, -118, 0.9], [-14, -74, 0.9], [-76, -84, 0.85]]
    .map(([x, y, k]) => `<use href="#dao" transform="translate(${x} ${y}) scale(${k})"/>`)
    .join("");
  return (
    `<path d="M-42-34L-46-112M-42-34L-22-96M-42-34L-66-92M-42-34L-38-80" stroke="#5B3B2A" stroke-width="3" stroke-linecap="round"/>${blooms}` +
    wheel(-34) + wheel(40) +
    `<path d="M-34 0L-8-36H30L4 0H-34M-8-36L4 0L30-36L40 0M30-36L27-50H38M-12-44H-2M-8-36V-44" fill="none" stroke="#7E2B2B" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/><rect x="-60" y="-38" width="38" height="16" rx="3" fill="#9A6541"/>` +
    `<path d="M-6-46L10-22L4 0" fill="none" stroke="#2F2748" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M-13-46Q-14-80 2-84Q12-82 8-46Z" fill="#D95F74"/><path d="M4-74L18-60L33-52" fill="none" stroke="#C24E64" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6" cy="-92" r="8" fill="#F0C9A4"/><path d="M-16-93L6-114L28-93Q6-86-16-93Z" fill="#F7E2B0" stroke="#C99B52"/>`
  );
}

function hanoiScene(): string {
  let truss = "";
  for (let i = -1; i < 8; i++) {
    const x = i * 132;
    truss += `M${x} 318L${x + 20} 286L${x + 66} 262L${x + 112} 286L${x + 132} 318M${x + 20} 286V318M${x + 43} 274V318M${x + 66} 262V318M${x + 89} 274V318M${x + 112} 286V318M${x} 318L${x + 43} 274M${x + 43} 318L${x + 66} 262L${x + 89} 318M${x + 132} 318L${x + 89} 274`;
  }
  const tree = (x: number, y: number, k: number) =>
    `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0Q-4-40 2-74M0-40L-22-64M1-50L24-72" fill="none" stroke="#4A2B33" stroke-width="8" stroke-linecap="round"/><g fill="#3E6350"><circle cx="-26" cy="-78" r="27"/><circle cx="24" cy="-86" r="30"/><circle cy="-108" r="32"/></g><g fill="#54805F"><circle cx="-32" cy="-86" r="16"/><circle cx="12" cy="-116" r="18"/><circle cx="28" cy="-94" r="14"/></g></g>`;
  const lanterns = [[70, 0.62, 24], [206, 0.5, 40], [676, 0.5, 40], [812, 0.62, 24]]
    .map(([x, k, y]) => `<g transform="translate(${x} ${y}) scale(${k})"><g class="den3"><circle cy="70" r="82" fill="url(#den)"/>${lantern(NIGHT, 30, "")}</g></g>`)
    .join("");
  const cobbles = Array.from({ length: 40 }, (_, i) => `M${(i * 71) % 980 - 40} ${418 + ((i * 29) % 64)}h${16 + ((i * 17) % 22)}`).join("");
  return (
    `<g class="s3" opacity="0"><rect width="${W}" height="${H}" fill="url(#hoanghon)"/><g class="m3a">${sunDisc(440, 268, 58)}` +
    `<path d="${truss}" fill="none" stroke="#7D4468" stroke-width="3.4"/><path d="M-140 320H1040" stroke="#7D4468" stroke-width="7"/><path d="M-100 322V400M32 322V400M164 322V400M296 322V400M428 322V400M560 322V400M692 322V400M824 322V400M956 322V400" stroke="#6B3A5E" stroke-width="10"/></g>` +
    `<g class="m3b">${oldQuarter()}<rect x="-100" y="402" width="1100" height="160" fill="#54344F"/><path d="${cobbles}" stroke="#7B5470" stroke-width="3" stroke-linecap="round"/>` +
    `<ellipse cx="444" cy="424" rx="250" ry="22" fill="#FFCB7A" fill-opacity=".2"/>${tree(296, 408, 1)}${tree(598, 408, 1.08)}` +
    `<g transform="translate(444 404) scale(1.06)">${khueVanCac()}</g>` +
    `<g class="m3c"><g transform="translate(0 409)">${flowerBike()}</g></g></g>` +
    `<path d="M-10 18Q440 84 890 18" fill="none" stroke="#5B3550" stroke-width="2"/>${lanterns}</g>`
  );
}

// ─── Cảnh 5: pháo hoa ────────────────────────────────────────────────────────

/** Ba kiểu pháo hoa bán kính 100, đổi màu qua currentColor. */
export function burstDefs(): string {
  const rays = (count: number, inner: number, outer: (i: number) => number, w: number) =>
    Array.from({ length: count }, (_, i) => {
      const a = (i * 360) / count;
      const [x0, y0] = polar(0, 0, inner, a);
      const [x1, y1] = polar(0, 0, outer(i), a);
      return `<path d="M${n(x0, 1)} ${n(y0, 1)}L${n(x1, 1)} ${n(y1, 1)}" stroke-width="${w}"/><circle cx="${n(x1, 1)}" cy="${n(y1, 1)}" r="2.6" stroke="none"/>`;
    }).join("");
  const willow = Array.from({ length: 22 }, (_, i) => {
    const [x, y] = polar(0, 0, i % 2 ? 78 : 98, (i * 360) / 22);
    return `<path d="M${n(x * 0.18, 1)} ${n(y * 0.18, 1)}Q${n(x * 0.72, 1)} ${n(y * 0.86 - 8, 1)} ${n(x, 1)} ${n(y + 26, 1)}" stroke-width="2"/><circle cx="${n(x, 1)}" cy="${n(y + 26, 1)}" r="2.2" stroke="none"/>`;
  }).join("");
  const dots = (count: number, r: number, size: number) =>
    Array.from({ length: count }, (_, i) => {
      const [x, y] = polar(0, 0, r, (i * 360) / count);
      return `<circle cx="${n(x, 1)}" cy="${n(y, 1)}" r="${size}" stroke="none"/>`;
    }).join("");
  const wrap = (id: string, body: string) =>
    `<g id="${id}" fill="currentColor" stroke="currentColor" stroke-linecap="round">${body}</g>`;
  return (
    // Mỗi màu một gradient: currentColor trong defs không nhận màu của nơi dùng.
    SKY_COLORS.map(
      (c, i) =>
        `<radialGradient id="loe${i}"><stop stop-color="#FFF" stop-opacity=".85"/><stop offset=".12" stop-color="${c}" stop-opacity=".6"/><stop offset=".45" stop-color="${c}" stop-opacity=".2"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`,
    ).join("") +
    wrap("phcuc", rays(28, 26, (i) => (i % 2 ? 74 : 98), 2) + `<g opacity=".7">${dots(14, 40, 2)}</g>`) +
    wrap("phlieu", willow.replace(/fill="none"/g, "").replace(/<path /g, `<path fill="none" `)) +
    wrap("phvong", dots(30, 96, 3) + dots(22, 68, 2.4) + dots(12, 36, 2) + rays(12, 8, () => 26, 2))
  );
}

const SKY_COLORS = ["#FFD36B", "#FF8FA3", "#FF6B4A", "#9BE3C5", "#C9A6FF", "#FFE9B8"];

function fireworks(): string {
  const shells: readonly (readonly [number, number, number, string])[] = [
    [250, 140, 1.05, "phcuc"], [640, 126, 1.15, "phlieu"], [440, 92, 0.9, "phvong"], [116, 190, 0.75, "phvong"], [770, 206, 0.8, "phcuc"],
    [336, 86, 0.7, "phlieu"], [560, 84, 0.8, "phcuc"], [170, 100, 1.1, "phlieu"], [712, 96, 1.05, "phvong"], [440, 130, 1.4, "phcuc"],
    [80, 116, 0.8, "phcuc"], [812, 130, 0.85, "phlieu"], [300, 104, 0.95, "phvong"], [590, 100, 1, "phcuc"], [210, 170, 0.8, "phcuc"],
    [690, 180, 0.8, "phvong"], [440, 100, 1.2, "phlieu"], [130, 90, 0.95, "phvong"], [770, 90, 1, "phcuc"],
  ];
  return shells
    .map(([x, y, k, kind], i) => {
      const at = n(CUE.fireworks + i * 0.2);
      const c = i % SKY_COLORS.length;
      return (
        `<g color="${SKY_COLORS[c]}"><g transform="translate(${x} ${y})"><circle class="vut" style="animation-delay:${n(CUE.fireworks + i * 0.2 - 0.55)}s" r="2.8" fill="currentColor" opacity="0"/>` +
        `<g transform="scale(${k})"><g class="no" style="animation-delay:${at}s" opacity="0"><circle r="150" fill="url(#loe${c})"/><use href="#${kind}"/></g></g></g>` +
        `<ellipse class="soi" style="animation-delay:${at}s" cx="${x}" cy="462" rx="${n(110 * k)}" ry="24" fill="url(#loe${c})" opacity="0"/></g>`
      );
    })
    .join("");
}

/** Các cảnh phủ lên trên khung kết; cảnh sau nằm dưới cảnh trước để chuyển cảnh bằng cách mờ dần. */
export const scenes = (foreground: string): string => hanoiScene() + countryScene() + springScene(foreground) + `<g class="dan" opacity="0">${swallow("b2", 0.28)}</g>`;

export const nightShow = (): string => `<g class="s5" opacity="0">${fireworks()}</g>`;

export const filmDefs = (): string =>
  gradient("troixuan", [[0, "#7FA6CF"], [0.45, "#F3C4BD"], [0.75, "#FCE3BE"], [1, "#FFF0D0"]]) +
  gradient("troingay", [[0, "#4F9FC6"], [0.5, "#B9DEDA"], [0.8, "#FBEBC6"]]) +
  gradient("troidem", [[0, "#0D0A24"], [0.45, "#1E1642"], [0.8, "#47285F"], [1, "#6B3862"]]) +
  gradient("binhminh", [[0, "#8E7BB5"], [0.35, "#F2A9A0"], [0.65, "#FCD3A2"], [0.9, "#FFF0D0"]]) +
  gradient("nuoc", [[0, "#8CCBC0"], [0.35, "#4FA59F"], [1, "#2A7C80"]]) +
  gradient("hoanghon", [[0, "#3A2A63"], [0.35, "#8E4A80"], [0.62, "#E0787A"], [0.85, "#F8B56E"]]) +
  `<radialGradient id="nang"><stop stop-color="#FFF3CF" stop-opacity=".9"/><stop offset=".35" stop-color="#FFE3A6" stop-opacity=".45"/><stop offset="1" stop-color="#FFE3A6" stop-opacity="0"/></radialGradient>` +
  `<radialGradient id="den"><stop stop-color="#FFC96B" stop-opacity=".6"/><stop offset="1" stop-color="#FFC96B" stop-opacity="0"/></radialGradient>` +
  `<radialGradient id="toi" cx="0" cy="1" r="1"><stop stop-color="#140A1C" stop-opacity=".72"/><stop offset="1" stop-color="#140A1C" stop-opacity="0"/></radialGradient>` +
  burstDefs();

export const filmStyle = (): string => {
  const { spring, country, hanoi } = CUE;
  return [
    shot("s1", spring, 0.5, 0.6),
    dolly("m1a", spring, "translateX(0)", "translateX(-50px)", "linear"),
    dolly("m1b", spring, "translateX(0)", "translateX(-130px)", "linear"),
    dolly("m1c", spring, "translateX(0)", "translateX(-280px)", "linear"),
    dolly("m1d", spring, "translate(20px,-14px)", "translate(-70px,-4px)", "linear"),
    flight("b1a", [0.7, 3.8], [[-190, 420, 2.5], [140, 330, 2.3], [380, 250, 1.9], [560, 270, 1.6], [760, 180, 1.35], [1040, 60, 1.1]]),
    flight("b1b", [0.1, 3.9], [[-90, 150, 1], [160, 130, 1.05], [330, 200, 1.1], [420, 130, 1.05], [330, 90, 1], [350, 170, 1.05], [560, 170, 1.15], [960, 90, 1.2]]),
    flight("b1d", [0.2, 3.9], [[960, 330, 0.5], [760, 250, 0.52], [640, 180, 0.5], [740, 120, 0.46], [860, 160, 0.44], [960, 60, 0.4]]),
    flight("b1e", [0, 4], [[-60, 260, 0.42], [220, 290, 0.45], [430, 330, 0.5], [640, 300, 0.48], [960, 220, 0.44]]),
    flight("b1f", [0.4, 4], [[-60, 90, 0.36], [200, 70, 0.4], [420, 60, 0.42], [620, 110, 0.4], [950, 50, 0.38]]),
    `.canh{animation:canh .28s ease-in-out infinite alternate}@keyframes canh{from{transform:scaleY(1.06)}to{transform:scaleY(.28)}}`,
    shot("s2", country, 0.6, 0.6),
    dolly("m2a", country, "translateX(0)", "translateX(-420px)"),
    dolly("m2b", country, "translateX(0)", `translateX(${W - WORLD}px)`),
    dolly("m2c", country, "translateX(0)", "translateX(-2100px)"),
    `.la{animation:la 1.6s ease-in-out infinite alternate}@keyframes la{from{transform:rotate(-4deg)}to{transform:rotate(5deg)}}`,
    `.thuyen{animation:thuyen 1.8s ease-in-out infinite alternate}@keyframes thuyen{from{transform:rotate(-1.6deg) translateY(-2px)}to{transform:rotate(1.6deg) translateY(2px)}}`,
    shot("dan", [country[0] + 0.3, hanoi[1] - 0.3], 0.4, 0.4),
    flight("b2", [country[0] + 0.3, hanoi[1] - 0.3], [[-90, 240, 1], [170, 170, 1.05], [330, 215, 1.1], [460, 130, 1], [560, 160, 1.05], [600, 110, 0.95], [420, 90, 0.85], [230, 130, 0.8], [300, 190, 0.85], [600, 150, 0.95], [980, 70, 1]]),
    shot("s3", hanoi, 0.6, 0.6),
    `.m3a,.m3b{transform-origin:444px 330px}`,
    dolly("m3a", hanoi, "scale(1)", "scale(1.04)", "linear"),
    dolly("m3b", hanoi, "scale(1)", "scale(1.13)", "linear"),
    dolly("m3c", hanoi, "translateX(60px)", "translateX(760px)", "linear"),
    `.banh{animation:banh .7s linear infinite}@keyframes banh{to{transform:rotate(360deg)}}`,
    `.den3{animation:den3 2s ease-in-out infinite alternate}@keyframes den3{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}`,
    shot("s5", [CUE.fireworks - 0.6, CUE.finale + 1.4], 0.1, 0.9),
    `.vut{animation:vut .6s ease-out backwards}@keyframes vut{0%{opacity:0;transform:translateY(270px)}15%{opacity:1}100%{opacity:.3;transform:translateY(0)}}`,
    `.no{animation:no 2.3s cubic-bezier(.08,.75,.25,1) backwards}@keyframes no{0%{opacity:0;transform:scale(.04)}6%{opacity:1}55%{opacity:.95;transform:scale(1)}100%{opacity:0;transform:scale(1.05) translateY(12px)}}`,
    `.soi{animation:soi 2.3s ease-out backwards}@keyframes soi{0%{opacity:0}12%{opacity:.9}100%{opacity:0}}`,
  ].join("");
};
