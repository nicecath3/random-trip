'use client';

import { useEffect, useState } from 'react';
import { kstDate } from '@/app/lib/date';
import { fetchJson, LoadError, toLoadError } from '@/app/lib/loadError';
import { Icon, IconName } from '@/app/components/Icon';
import styles from './WeatherCard.module.scss';

interface WeatherData {
  date: string;
  temp: number;
  feels_like: number;
  temp_min: number;
  temp_max: number;
  humidity: number;
  description: string;
  icon: string;
}

interface WeatherCardProps {
  city: string; // 도까지 붙은 지역명 (예: 강원도 고성군)
  name: string; // 표시 이름 (예: 고성군)
}

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

/** 오늘부터 5일: 오늘, 내일, 그다음은 요일과 날 (예: 목 10일) */
function dayOptions(): { date: string; label: string }[] {
  return [0, 1, 2, 3, 4].map((offset) => {
    const date = kstDate(offset);
    if (offset === 0) return { date, label: '오늘' };
    if (offset === 1) return { date, label: '내일' };
    const d = Number(date.slice(8, 10));
    return { date, label: `${WEEKDAYS[new Date(`${date}T00:00:00Z`).getUTCDay()]} ${d}일` };
  });
}

/** OpenWeather 아이콘 코드(예: 10d) → 이 앱의 선 아이콘 */
function weatherIcon(code: string): IconName {
  const night = code.endsWith('n');
  switch (code.slice(0, 2)) {
    case '01': return night ? 'moon' : 'sun';
    case '02': return night ? 'cloudMoon' : 'cloudSun';
    case '09':
    case '10': return 'rain';
    case '11': return 'storm';
    case '13': return 'snow';
    case '50': return 'fog';
    default: return 'cloud';
  }
}

export function WeatherCard({ city, name }: WeatherCardProps) {
  // 페이지를 오래 열어 둬도 날짜가 넘어가도록 렌더마다 계산 (한국 시간 기준)
  const days = dayOptions();
  const [picked, setPicked] = useState(days[0].date);
  const date = days.some((d) => d.date === picked) ? picked : days[0].date;
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<LoadError | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    fetchJson<WeatherData>(`/api/weather?city=${encodeURIComponent(city)}&date=${date}`, controller.signal)
      .then((data) => {
        setWeather(data);
        setLoading(false);
      })
      .catch((e) => {
        if (controller.signal.aborted) return;
        setError(toLoadError(e.code, '날씨'));
        setLoading(false);
      });
    return () => controller.abort();
  }, [city, date, attempt]);

  return (
    <section className={styles.card} aria-labelledby="weather-title">
      <div className={styles.header}>
        <h3 id="weather-title" className={styles.label}>{name} 날씨</h3>
        <div className={styles.days} role="group" aria-label="날짜">
          {days.map((d) => (
            <button
              key={d.date}
              className={`${styles.day} ${d.date === date ? styles.dayOn : ''}`}
              aria-pressed={d.date === date}
              onClick={() => setPicked(d.date)}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className={styles.body} aria-busy="true">
          <span className="sr-only">날씨 불러오는 중</span>
          <div className={styles.main} aria-hidden="true">
            <span className={`${styles.icon} ${styles.skel}`} />
            <div className={styles.skelTemp}>
              <span className={styles.skel} style={{ width: 64, height: 36 }} />
              <span className={styles.skel} style={{ width: 44, height: 14 }} />
            </div>
          </div>
          <div className={styles.details} aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <div key={i}>
                <span className={styles.skel} style={{ width: 28, height: 12 }} />
                <span className={styles.skel} style={{ width: 36, height: 18 }} />
              </div>
            ))}
          </div>
        </div>
      )}
      {error && (
        <div className={styles.errorRow} role="alert">
          <p className={styles.statusError}>{error.message}</p>
          {error.retry && (
            <button className={styles.retry} onClick={() => setAttempt((n) => n + 1)}>
              다시 시도
            </button>
          )}
        </div>
      )}

      {!loading && !error && weather && (
        <div className={styles.body}>
          <div className={styles.main}>
            <span className={styles.icon}>
              <Icon name={weatherIcon(weather.icon)} />
            </span>
            <div>
              <p className={styles.temp}>{weather.temp}°</p>
              <p className={styles.desc}>{weather.description}</p>
            </div>
          </div>
          <dl className={styles.details}>
            <div><dt>최고</dt><dd>{weather.temp_max}°</dd></div>
            <div><dt>최저</dt><dd>{weather.temp_min}°</dd></div>
            <div><dt>습도</dt><dd>{weather.humidity}%</dd></div>
            <div><dt>체감</dt><dd>{weather.feels_like}°</dd></div>
          </dl>
        </div>
      )}
    </section>
  );
}
