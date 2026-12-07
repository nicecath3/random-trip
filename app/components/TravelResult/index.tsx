'use client';

import { useEffect, useState } from 'react';
import { Place } from '@/app/data/cities';
import { WeatherCard } from '@/app/components/WeatherCard';
import { Icon, IconName } from '@/app/components/Icon';
import styles from './TravelResult.module.scss';

interface Spot {
  id: string;
  title: string;
  address: string;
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

interface TravelResultProps {
  place: Place;
  onReset: () => void;
}

export function TravelResult({ place, onReset }: TravelResultProps) {
  const [spots, setSpots] = useState<Spot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState<CategoryType>('AT4');
  const [copied, setCopied] = useState(false);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('아래 링크를 복사하세요', window.location.href);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setSpots([]);

    const fetchAll = async () => {
      try {
        const pages = await Promise.all(
          [1, 2, 3].map((page) =>
            fetch(`/api/travel?region=${encodeURIComponent(place.query)}&category=${category}&page=${page}`, {
              signal: controller.signal,
            }).then((res) => res.json())
          )
        );
        for (const data of pages) {
          if (data.error) throw new Error(data.error);
        }
        // 페이지 경계에서 같은 장소가 반복될 수 있어 id로 중복 제거
        const seen = new Set<string>();
        setSpots(
          pages
            .flatMap((data) => (data.spots ?? []) as Spot[])
            .filter((s) => !seen.has(s.id) && seen.add(s.id))
        );
        setLoading(false);
      } catch (e) {
        if (controller.signal.aborted) return; // 지역·탭이 바뀌어 취소된 요청은 무시
        setError(e instanceof Error ? e.message : '알 수 없는 오류');
        setLoading(false);
      }
    };

    fetchAll();
    return () => controller.abort();
  }, [place.query, category]);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>
            {place.name}{' '}
            {place.query !== place.name && (
              <span className={styles.titleProvince}>{place.query.replace(` ${place.name}`, '')}</span>
            )}
          </h2>
        </div>
        <div className={styles.actions}>
          <button className={styles.resetBtn} onClick={copyLink} aria-live="polite">
            <Icon name={copied ? 'check' : 'link'} />
            {copied ? '복사됨' : '링크 복사'}
          </button>
          <button className={styles.resetBtn} onClick={onReset}>
            <Icon name="dice" />
            다시 뽑기
          </button>
        </div>
      </div>

      <WeatherCard city={place.query} />

      <div className={styles.tabs}>
        {CATEGORIES.map((c) => (
          <button
            key={c.key}
            className={`${styles.tab} ${category === c.key ? styles.active : ''}`}
            onClick={() => setCategory(c.key)}
            aria-pressed={category === c.key}
          >
            <Icon name={c.icon} />
            {c.label}
          </button>
        ))}
      </div>

      {loading && <p className={styles.status}>불러오는 중...</p>}
      {error && <p className={styles.status}>불러오기 실패: {error}</p>}
      {!loading && !error && spots.length === 0 && (
        <p className={styles.status}>검색 결과가 없습니다</p>
      )}

      {!loading && !error && spots.length > 0 && (
        <ul className={styles.grid}>
          {spots.map((spot) => (
            <li key={spot.id} className={styles.card}>
              <div className={styles.info}>
                <p className={styles.spotTitle}>{spot.title}</p>
                <p className={styles.address}>{spot.address}</p>
                {spot.phone && <p className={styles.phone}>{spot.phone}</p>}
              </div>
              {spot.url && (
                <a href={spot.url} target="_blank" rel="noopener noreferrer" className={styles.link}>
                  지도 보기
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
