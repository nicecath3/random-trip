import { isInRegion, resolveRegion } from '@/app/lib/kakao';

const stripPrefix = (prefix: string, address: string) =>
  address.startsWith(prefix + ' ') ? address.slice(prefix.length + 1) : address;

const CATEGORY_KEYWORD: Record<string, string> = { AT4: '관광지', FD6: '맛집', CE7: '카페' };

// 카카오 로컬 API — 지역명 기반 관광지/음식점/카페 검색
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const region = searchParams.get('region');        // 도까지 붙은 지역명 (예: 강원도 고성군, 부산광역시)
  const category = searchParams.get('category') ?? 'AT4'; // AT4=관광명소, FD6=음식점, CE7=카페
  const page = searchParams.get('page') ?? '1';

  if (!region) {
    return Response.json({ error: 'region이 필요합니다', code: 'bad_request' }, { status: 400 });
  }
  if (!CATEGORY_KEYWORD[category]) {
    return Response.json({ error: '알 수 없는 category입니다', code: 'bad_request' }, { status: 400 });
  }

  const key = process.env.KAKAO_REST_API_KEY;
  if (!key) {
    return Response.json({ error: 'API 키가 설정되지 않았습니다', code: 'config' }, { status: 500 });
  }

  try {
    const resolved = await resolveRegion(region, key);
    if (!resolved) {
      return Response.json({ error: `"${region}" 지역을 찾을 수 없습니다`, code: 'not_found' }, { status: 404 });
    }

    const keywordUrl = new URL('https://dapi.kakao.com/v2/local/search/keyword.json');
    keywordUrl.searchParams.set('query', `${resolved.prefix} ${CATEGORY_KEYWORD[category]}`);
    keywordUrl.searchParams.set('category_group_code', category);
    keywordUrl.searchParams.set('size', '15');
    keywordUrl.searchParams.set('page', page);

    const res = await fetch(keywordUrl, {
      headers: { Authorization: `KakaoAK ${key}` },
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      return Response.json({ error: '장소 정보 로딩 실패', code: 'upstream' }, { status: 502 });
    }

    const data = await res.json();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const documents: any[] = data.documents ?? [];

    // 키워드 검색은 이웃 지역 장소도 섞여 나오므로 주소로 한 번 더 거름
    const spots = documents
      .filter((d) => isInRegion(resolved.prefix, d.address_name, d.road_address_name))
      .map((d) => ({
        id: d.id,
        title: d.place_name,
        // 지역 이름은 화면 표지판에 이미 있으니 그 뒤 주소만 (예: "서면 한치골길 262")
        address: stripPrefix(resolved.prefix, d.road_address_name || d.address_name),
        category: d.category_name,
        phone: d.phone,
        url: d.place_url,
      }));

    return Response.json({ spots, isEnd: data.meta?.is_end ?? true });
  } catch {
    return Response.json({ error: '장소 정보 로딩 실패', code: 'upstream' }, { status: 502 });
  }
}
