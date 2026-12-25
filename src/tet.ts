const DAY = 86_400_000;

/**
 * Mùng 1 Tết theo giờ Việt Nam (UTC+7), tính bằng thuật toán âm lịch của Hồ Ngọc Đức:
 * https://www.informatik.uni-leipzig.de/~duc/amlich/
 * TODO: bổ sung trước khi hết năm 2036.
 */
const NEW_YEARS = [
  "2027-02-06",
  "2028-01-26",
  "2029-02-13",
  "2030-02-02",
  "2031-01-23",
  "2032-02-11",
  "2033-01-31",
  "2034-02-19",
  "2035-02-08",
  "2036-01-28",
] as const;

const CAN = ["Giáp", "Ất", "Bính", "Đinh", "Mậu", "Kỷ", "Canh", "Tân", "Nhâm", "Quý"];
const CHI = ["Tý", "Sửu", "Dần", "Mão", "Thìn", "Tỵ", "Ngọ", "Mùi", "Thân", "Dậu", "Tuất", "Hợi"];

/** Mốc can chi: năm 4 sau Công nguyên là Giáp Tý. */
const yearName = (year: number): string => `${CAN[(year - 4) % 10]} ${CHI[(year - 4) % 12]}`;

type Tet = { left: number; name: string; year: number };

/** Tết sắp tới, hoặc Tết đang diễn ra trong ba ngày đầu năm (`left` từ 0 về -2). */
export function upcomingTet(now = new Date()): Tet | null {
  const today = Math.floor((now.getTime() + 7 * 3_600_000) / DAY);
  for (const date of NEW_YEARS) {
    const left = Date.parse(date) / DAY - today;
    const year = Number(date.slice(0, 4));
    if (left > -3) return { left, name: yearName(year), year };
  }
  return null;
}

export function tetLine(tet = upcomingTet()): string {
  // Hết bảng thì vẫn vẽ được ảnh thay vì làm hỏng workflow hằng ngày.
  if (!tet) return "An khang thịnh vượng";
  return tet.left > 0 ? `Còn ${tet.left} ngày nữa là Tết ${tet.name}` : `Mùng ${1 - tet.left} Tết ${tet.name}`;
}
