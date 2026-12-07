/** 화면에 보여 줄 오류: 사람이 읽는 문장과, 다시 시도해서 나아질 수 있는지 */
export interface LoadError {
  message: string;
  retry: boolean;
}

/** API가 돌려준 code(없으면 네트워크 오류)를 안내 문장으로 바꾼다. 서버 원문은 보여 주지 않는다 */
export function toLoadError(code: string | undefined, what: '날씨' | '장소'): LoadError {
  const object = what === '날씨' ? '날씨를' : '장소를';
  switch (code) {
    case 'config':
      return { message: `지금은 ${object} 볼 수 없어요. 잠시 뒤에 다시 들러 주세요.`, retry: false };
    case 'not_found':
      return { message: `이 지역의 위치를 찾지 못했어요. 다른 곳을 뽑아 보세요.`, retry: false };
    case 'no_forecast':
      return { message: '이 날짜의 예보는 아직 없어요. 5일 안의 날짜를 골라 주세요.', retry: false };
    default:
      return { message: `${object} 잠시 불러오지 못했어요.`, retry: true };
  }
}

/** JSON을 받아 오되, 실패하면 code를 담은 오류로 던진다 */
export async function fetchJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) {
    const err = new Error(data.error ?? res.statusText) as Error & { code?: string };
    err.code = data.code;
    throw err;
  }
  return data as T;
}
