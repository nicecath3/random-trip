const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

/** 한국 시간 기준 YYYY-MM-DD (offsetDays일 뒤). 서버·브라우저 시간대와 무관 */
export function kstDate(offsetDays = 0, from: number = Date.now()): string {
  return new Date(from + KST_OFFSET_MS + offsetDays * 86400000).toISOString().slice(0, 10);
}

/** 유닉스 초 → 한국 시간 { date: YYYY-MM-DD, hour } */
export function toKst(unixSeconds: number): { date: string; hour: number } {
  const d = new Date(unixSeconds * 1000 + KST_OFFSET_MS);
  return { date: d.toISOString().slice(0, 10), hour: d.getUTCHours() };
}
