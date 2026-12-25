/**
 * Hai khung cảnh theo chế độ màu của GitHub: nền sáng là sáng mùng Một,
 * nền tối là đêm giao thừa. Tránh ghép sao vàng với nền đỏ để không gợi hình quốc kỳ.
 */
export type Theme = {
  name: "dark" | "light";
  paper: string;
  panel: string;
  ink: string;
  soft: string;
  muted: string;
  line: string;
  red: string;
  redDeep: string;
  /** Chữ và hoạ tiết đặt trên nền đỏ. */
  onRed: string;
  gold: string;
  peach: string;
  peachDeep: string;
  mai: string;
  leaf: string;
  bark: string;
  hillFar: string;
  hillNear: string;
  water: string;
  tree: string;
};

export const themes: readonly Theme[] = [
  {
    name: "dark",
    paper: "#1A1430",
    panel: "#271D42",
    ink: "#FFF0D6",
    soft: "#DDCBC4",
    muted: "#AB97A8",
    line: "#E9B872",
    red: "#C0332B",
    redDeep: "#861D20",
    onRed: "#FFE2A3",
    gold: "#EDB956",
    peach: "#F598A8",
    peachDeep: "#DB5273",
    mai: "#F8CC4A",
    leaf: "#7FAE72",
    bark: "#8D6457",
    hillFar: "#2B2150",
    hillNear: "#372A60",
    water: "#221A40",
    tree: "#241F48",
  },
  {
    name: "light",
    paper: "#FDF6E8",
    panel: "#F8E8CB",
    ink: "#40160F",
    soft: "#5F3A30",
    muted: "#876351",
    line: "#A5642B",
    red: "#B92B22",
    redDeep: "#851A17",
    onRed: "#FFE2A3",
    gold: "#9C620C",
    peach: "#F29AAA",
    peachDeep: "#CC4263",
    mai: "#F3B921",
    leaf: "#52814A",
    bark: "#6E4537",
    hillFar: "#F3DDC0",
    hillNear: "#E7C8A4",
    water: "#F6E5CC",
    tree: "#C9C79A",
  },
];
