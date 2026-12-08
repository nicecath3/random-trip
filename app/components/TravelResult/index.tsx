'use client';

import { useEffect, useState } from 'react';
import type { Place } from '@/app/data/places';
import { WeatherCard } from '@/app/components/WeatherCard';
import { Icon, IconName } from '@/app/components/Icon';
import { fetchJson, LoadError, toLoadError } from '@/app/lib/loadError';
import styles from './TravelResult.module.scss';

interface Spot {
  id: string;
  title: string;
  address: string; // 지역 이름을 뺀 뒷부분 (예: 서면 한치골길 262)
  category: string;
  phone: string;
  url: string;
}

type CategoryType = 'AT4' | 'FD6' | 'CE7';

const CATEGORIES: { key: CategoryType; label: string; icon: IconName }[] = [
  { key: 'AT4', label: '관광지', icon: 'pin' },
  { key: 'FD6', label: '맛집', icon: 'utensils' },
  { key: 'CE7', label: '카페', icon: 'coffee' },
];

// 스켈레톤 줄마다 길이를 달리해서 실제 목록처럼 보이게
const SKELETON_WIDTHS = [42, 30, 50, 36, 46, 28];

// 한 번 받은 목록은 탭을 오가도 다시 받지 않는다 (지역·종류별)
const cache = new Map<string, Spot[]>();
const cacheKey = (query: string, category: CategoryType) => `${query}|${category}`;

interface TravelResultProps {
  place: Place;
  locator?: React.ReactNode; // 날씨 옆에 둘, 도 안에서 이 시·군의 위치를 보여 주는 지도
}

export function TravelResult({ place, locator }: TravelResultProps) {
  const [spots, setSpots] = useState<Spot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<LoadError | null>(null);
  const [attempt, setAttempt] = useState(0); // 다시 시도 버튼이 올려서 같은 조회를 다시 실행
  const [category, setCategory] = useState<CategoryType>('AT4');

  useEffect(() => {
    const key = cacheKey(place.query, category);
    const cached = cache.get(key);
    if (cached) {
      setSpots(cached);
      setError(null);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setSpots([]);

    const fetchAll = async () => {
      try {
        const pages = await Promise.all(
          [1, 2, 3].map((page) =>
            fetchJson<{ spots?: Spot[] }>(
              `/api/travel?region=${encodeURIComponent(place.query)}&category=${category}&page=${page}`,
              controller.signal,
            )
          )
        );
        // 페이지 경계에서 같은 장소가 반복될 수 있어 id로 중복 제거
        const seen = new Set<string>();
        const list = pages
          .flatMap((data) => data.spots ?? [])
          .filter((s) => !seen.has(s.id) && seen.add(s.id));
        cache.set(key, list);
        setSpots(list);
        setLoading(false);
      } catch (e) {
        if (controller.signal.aborted) return; // 지역·탭이 바뀌어 취소된 요청은 무시
        setError(toLoadError((e as { code?: string }).code, '장소'));
        setLoading(false);
      }
    };

    fetchAll();
    return () => controller.abort();
  }, [place.query, category, attempt]);

  const current = CATEGORIES.find((c) => c.key === category)!;

  return (
    <div className={styles.container}>
      <div className={locator ? styles.top : undefined}>
        <WeatherCard city={place.query} name={place.name} />
        {locator}
      </div>

      <div className={styles.tabs} role="group" aria-label="장소 종류">
        {CATEGORIES.map((c) => {
          const count = cache.get(cacheKey(place.query, c.key))?.length;
          return (
            <button
              key={c.key}
              className={`${styles.tab} ${category === c.key ? styles.active : ''}`}
              onClick={() => setCategory(c.key)}
              aria-pressed={category === c.key}
            >
              <span className={styles.tabIcon}><Icon name={c.icon} /></span>
              {c.label}
              {count !== undefined && <span className={styles.tabCount}>{count}</span>}
            </button>
          );
        })}
      </div>

      {loading && (
        <div aria-busy="true">
          <span className="sr-only">장소 불러오는 중</span>
          <ul className={styles.list} aria-hidden="true">
            {SKELETON_WIDTHS.map((w, i) => (
              <li key={i} className={styles.row}>
                <div className={styles.info}>
                  <span className={styles.skel} style={{ width: `${w}%`, height: 18 }} />
                  <span className={styles.skel} style={{ width: `${w + 22}%`, height: 14 }} />
                </div>
                <span className={styles.skel} style={{ width: 64, height: 18 }} />
              </li>
            ))}
          </ul>
        </div>
      )}
      {error && (
        <div className={styles.status} role="alert">
          <p>{error.message}</p>
          {error.retry && (
            <button className={styles.retry} onClick={() => setAttempt((n) => n + 1)}>
              다시 시도
            </button>
          )}
        </div>
      )}
      {!loading && !error && spots.length === 0 && (
        <p className={styles.status}>이 지역에서 찾은 {current.label} 장소가 없어요. 다른 탭을 보거나 다시 뽑아 보세요.</p>
      )}

      {!loading && !error && spots.length > 0 && (
        <>
          <p className={styles.count}>
            {place.name} {current.label} {spots.length}곳
          </p>
          <ul className={styles.list}>
            {spots.map((spot) => (
              <li key={spot.id} className={styles.row}>
                <div className={styles.info}>
                  <p className={styles.spotTitle}>{spot.title}</p>
                  <p className={styles.address}>{spot.address}</p>
                  {spot.phone && (
                    <a className={styles.phone} href={`tel:${spot.phone.replace(/[^0-9+]/g, '')}`}>
                      {spot.phone}
                    </a>
                  )}
                </div>
                {spot.url && (
                  <a href={spot.url} target="_blank" rel="noopener noreferrer" className={styles.link}>
                    지도 보기
                    <Icon name="external" />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
