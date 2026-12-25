/**
 * Everything a visitor reads. Edit here, then run `bun run build`.
 * README.md and assets/ are generated from this file.
 */

export const profile = {
  login: "Anonymus2921",
  /** Tài khoản GitHub thứ hai: các project public nằm ở đây, nên số liệu repo được gộp từ cả hai. */
  projectsLogin: "nguyenquangtung004",
  name: "Tùng",
  greeting: "Xin chào, mình là",
  /** Cycled under the name, one at a time, in the same order as `roles`. */
  titles: ["Mobile developer", "Web developer", "Backend developer", "AR & Beauty SDK integrator", "UI/UX craftsman"],
  /** Hero lines, broken by hand for a good rag. Mỗi dòng phải vừa khoảng giữa hai câu đối. */
  intro: ["Nguyễn Quang Tùng, full-stack & mobile developer.", "Ship fast. Build clean. Think product."],
  location: "Hà Nội",
  stack: "Flutter · React Native · Kotlin",
  lately:
    "Lately: production Flutter apps with BLoC and Clean Architecture, AR and beauty filter SDKs in React Native " +
    "livestream apps, and design systems for scalable UI component libraries.",
  facebook: "https://www.facebook.com/nguyen.quang.tung.772528/",
  // TODO: bổ sung LinkedIn và website khi có, rồi thêm vào chân trang trong readme.ts.
  email: "nguyenquangtung04.cv@gmail.com",
} as const;

/** Câu đối treo hai bên, mỗi vế bảy chữ: vế đầu kết thanh trắc, vế sau kết thanh bằng theo luật đối. */
export const couplet = ["Xuân sang phím gõ nghìn trang mới", "Tết đến app chạy vạn nẻo xa"] as const;

export type Role = {
  /** Octicon name. */
  icon: string;
  title: string;
  /** Two short lines. */
  stack: readonly [string, string];
};

/** Năm chiếc đèn lồng, từ trái sang phải. */
export const roles: readonly Role[] = [
  { icon: "device-mobile", title: "Mobile", stack: ["Flutter · React Native", "Kotlin · Java"] },
  { icon: "browser", title: "Web", stack: ["React · Next.js", "Angular · TypeScript"] },
  { icon: "database", title: "Backend", stack: ["Node.js · NestJS", "Firebase · PostgreSQL"] },
  { icon: "device-camera-video", title: "AR & Beauty", stack: ["Beauty filter SDKs", "Livestream apps"] },
  { icon: "paintbrush", title: "UI/UX", stack: ["Figma to code", "Design systems"] },
];

export const languages = {
  /** Left out of the byte count: decompiled, generated or markup-only code. */
  ignore: ["Smali", "HTML", "CSS", "MDX"],
  /** Named in the legend; the rest is summed as "Other". */
  top: 5,
} as const;

/** Repos are read from `profile.projectsLogin`. */
export type Project = {
  repo: string;
  title: string;
  story: string;
  stack: string;
  /** Cây trong bộ tranh tứ quý vẽ trên thẻ. */
  plant: "tung" | "cuc" | "truc" | "mai";
};

/** Rendered as a 2 x 2 grid, in this order. */
export const featured: readonly Project[] = [
  {
    repo: "Flutter-AppToDo",
    title: "App To-Do",
    story: "Offline-first task manager for Android and iOS, with local Hive storage, progress stats and Lottie animations.",
    stack: "Flutter · Hive",
    plant: "tung",
  },
  {
    repo: "ReactNative-KeyDownUp-ModuleAndroid",
    title: "Volume Key Brightness",
    story: "Custom Android native module that turns the volume keys into a brightness control, with an animated on-screen bar.",
    stack: "React Native · Kotlin",
    plant: "cuc",
  },
  {
    repo: "Java-BookMarket",
    title: "Book Market",
    story: "Android bookstore app with cart, invoices and revenue reports. A team project I led.",
    stack: "Java · Android",
    plant: "truc",
  },
  {
    repo: "VS_CODE_SETTINGS",
    title: "VS Code Profiles",
    story: "My ready-to-import VS Code profiles for Flutter, React Native, Angular, Next.js, Node.js, Kotlin and more.",
    stack: "VS Code",
    plant: "mai",
  },
];

export const support = {
  title: "Lì xì đầu xuân",
  message:
    "Everything here is free and open source. If something saved you an afternoon, a little lì xì keeps the next experiment going.",
  messageVi: "Quét mã bằng app ngân hàng, MoMo hoặc ZaloPay. Cảm ơn!",
  bank: { name: "MoMo", bin: "971025", holder: "NGUYEN QUANG TUNG" },
  /**
   * VietQR card cropped from the MoMo app export (images/image.png). Its
   * checksum and bank BIN are verified at build time.
   */
  qrImage: "images/vietqr.png",
} as const;
