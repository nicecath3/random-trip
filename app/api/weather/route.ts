import { kstDate, toKst } from '@/app/lib/date';
import { resolveRegion } from '@/app/lib/kakao';

const WEATHER_KO: Record<number, string> = {
  200: '가벼운 비 동반 뇌우', 201: '비 동반 뇌우', 202: '폭우 동반 뇌우',
  210: '약한 뇌우', 211: '뇌우', 212: '강한 뇌우', 221: '불규칙적인 뇌우',
  230: '가는 비 동반 뇌우', 231: '비 동반 뇌우', 232: '폭우 동반 뇌우',
  300: '가는 이슬비', 301: '이슬비', 302: '강한 이슬비',
  310: '가는 이슬비', 311: '이슬비', 312: '강한 이슬비',
  313: '소나기 동반 이슬비', 314: '강한 소나기 동반 이슬비', 321: '이슬비 소나기',
  500: '가는 비', 501: '보통 비', 502: '강한 비', 503: '매우 강한 비', 504: '극심한 비',
  511: '진눈깨비', 520: '약한 소나기', 521: '소나기', 522: '강한 소나기', 531: '불규칙적인 소나기',
  600: '가는 눈', 601: '눈', 602: '강한 눈',
  611: '진눈깨비', 612: '약한 진눈깨비 소나기', 613: '진눈깨비 소나기',
  615: '약한 비와 눈', 616: '비와 눈', 620: '약한 눈 소나기', 621: '눈 소나기', 622: '강한 눈 소나기',
  701: '안개', 711: '연기', 721: '실안개', 731: '먼지 소용돌이',
  741: '안개', 751: '모래', 761: '먼지', 762: '화산재', 771: '돌풍', 781: '토네이도',
  800: '맑음',
  801: '약간 흐림', 802: '구름 조금', 803: '구름 많음', 804: '흐림',
};

function toKo(id: number, fallback: string): string {
  return WEATHER_KO[id] ?? fallback;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ForecastItem = any;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const city = searchParams.get('city');   // 도까지 붙은 지역명 (예: 강원도 고성군)
  const today = kstDate();
  const date = searchParams.get('date') ?? today;

  // code: 화면이 알맞은 안내를 고르는 데 쓴다 (config·not_found는 다시 시도해도 같은 결과)
  if (!city) return Response.json({ error: 'city가 필요합니다', code: 'bad_request' }, { status: 400 });

  const key = process.env.OPENWEATHER_API_KEY;
  const kakaoKey = process.env.KAKAO_REST_API_KEY;
  if (!key || !kakaoKey) {
    return Response.json({ error: 'API 키가 설정되지 않았습니다', code: 'config' }, { status: 500 });
  }
  const upstream = () => Response.json({ error: '날씨 정보를 가져올 수 없습니다', code: 'upstream' }, { status: 502 });

  try {
    const region = await resolveRegion(city, kakaoKey);
    if (!region) return Response.json({ error: `"${city}" 위치를 찾을 수 없습니다`, code: 'not_found' }, { status: 404 });

    const { lat, lon } = region;

    // 5일 예보 (3시간 간격, 시각은 UTC → 한국 시간으로 바꿔 날짜를 맞춤). 오늘의 최고·최저도 여기서 구한다
    const forecastRes = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${key}&units=metric&cnt=40`,
      { next: { revalidate: 1800 } }
    );
    if (!forecastRes.ok) return upstream();
    const forecast = await forecastRes.json();
    const dayItems: ForecastItem[] = forecast.list.filter((item: ForecastItem) => toKst(item.dt).date === date);

    if (date === today) {
      const res = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${key}&units=metric`,
        { next: { revalidate: 1800 } }
      );
      if (!res.ok) return upstream();
      const data = await res.json();
      const w = data.weather[0];
      // 지금 기온 하나만으로는 최고·최저가 현재 기온과 같게 나오므로 오늘 남은 예보와 합친다
      const temps = [data.main.temp, ...dayItems.map((i) => i.main.temp)];
      return Response.json({
        date: today,
        temp: Math.round(data.main.temp),
        feels_like: Math.round(data.main.feels_like),
        temp_min: Math.round(Math.min(data.main.temp_min, ...temps)),
        temp_max: Math.round(Math.max(data.main.temp_max, ...temps)),
        humidity: data.main.humidity,
        description: toKo(w.id, w.description),
        icon: w.icon,
      });
    }

    if (dayItems.length === 0) {
      return Response.json({ error: '해당 날짜의 예보가 없습니다 (최대 5일)', code: 'no_forecast' }, { status: 404 });
    }

    // 대표값은 한국 시간 정오에 가장 가까운 예보, 최고·최저는 그날 전체 예보에서
    const target = dayItems.reduce((best, item) =>
      Math.abs(toKst(item.dt).hour - 12) < Math.abs(toKst(best.dt).hour - 12) ? item : best
    );

    const w = target.weather[0];
    return Response.json({
      date,
      temp: Math.round(target.main.temp),
      feels_like: Math.round(target.main.feels_like),
      temp_min: Math.round(Math.min(...dayItems.map((i) => i.main.temp_min))),
      temp_max: Math.round(Math.max(...dayItems.map((i) => i.main.temp_max))),
      humidity: target.main.humidity,
      description: toKo(w.id, w.description),
      icon: w.icon,
    });
  } catch {
    return upstream();
  }
}
