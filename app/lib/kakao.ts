export interface ResolvedRegion {
  /** 카카오 주소 표기 그대로의 지역명 (예: 강원특별자치도 고성군, 부산) */
  prefix: string;
  lat: number;
  lon: number;
}

/** "강원도 고성군"처럼 도까지 붙은 지역명을 카카오 주소 체계의 지역 하나로 특정 */
export async function resolveRegion(query: string, key: string): Promise<ResolvedRegion | null> {
  const url = new URL('https://dapi.kakao.com/v2/local/search/address.json');
  url.searchParams.set('query', query);
  url.searchParams.set('size', '1');

  const res = await fetch(url, {
    headers: { Authorization: `KakaoAK ${key}` },
    next: { revalidate: 86400 },
  });
  if (!res.ok) return null;

  const doc = (await res.json()).documents?.[0];
  if (!doc) return null;
  return { prefix: doc.address_name, lat: parseFloat(doc.y), lon: parseFloat(doc.x) };
}

/** 주소가 해당 지역 안에 있는지 (지번·도로명 둘 중 하나라도) */
export function isInRegion(prefix: string, ...addresses: (string | undefined)[]): boolean {
  return addresses.some((a) => !!a && (a === prefix || a.startsWith(prefix + ' ')));
}
