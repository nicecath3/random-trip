'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { REGIONS, Region } from '@/app/data/regions';
import { KoreaMap } from '@/app/components/KoreaMap';
import { ProvinceMap } from '@/app/components/ProvinceMap';
import { TravelResult } from '@/app/components/TravelResult';
import { getCities, Place } from '@/app/data/cities';
import { Icon } from '@/app/components/Icon';
import styles from './page.module.scss';

function runRoulette(
  items: string[],
  onTick: (id: string) => void,
  onDone: (id: string) => void,
  speed: { base: number; range: number },
) {
  const target = items[Math.floor(Math.random() * items.length)];
  const start = Math.floor(Math.random() * items.length);
  const gap = (items.indexOf(target) - start + items.length) % items.length;
  const total = 3 * items.length + gap;
  let step = start;
  const tick = () => {
    onTick(items[step % items.length]);
    step++;
    if (step < start + total) {
      const progress = (step - start) / total;
      setTimeout(tick, speed.base + speed.range * Math.pow(progress, 2.5));
    } else {
      onDone(target);
    }
  };
  setTimeout(tick, 0);
}

const PROVINCES = REGIONS.filter((r) => !r.parentId);

/** 공유 링크(?p=도&c=지역코드)에서 선택 상태 복원 */
function readShareParams(): { province: Region; place: Place | null } | null {
  const params = new URLSearchParams(window.location.search);
  const province = PROVINCES.find((r) => r.id === params.get('p'));
  if (!province) return null;
  const code = params.get('c');
  const subRegions = REGIONS.filter((r) => r.parentId === province.id);
  const place = code
    ? getCities(province, subRegions).map(({ feature, ...rest }) => rest).find((c) => c.code === code) ?? null
    : null;
  return { province, place };
}

export default function Home() {
  const [highlighted, setHighlighted]   = useState<string | null>(null);
  const [province, setProvince]         = useState<Region | null>(null);
  const [subHighlight, setSubHighlight] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState<Place | null>(null);
  const [isSpinning, setIsSpinning]     = useState(false);

  // 첫 렌더 뒤 URL에서 상태를 읽고, 이후 선택이 바뀔 때마다 URL에 반영
  const restored = useRef(false);
  useEffect(() => {
    const shared = readShareParams();
    if (shared) {
      setProvince(shared.province);
      setSelectedCity(shared.place);
    }
    restored.current = true;
  }, []);

  useEffect(() => {
    if (!restored.current) return;
    const params = new URLSearchParams();
    if (province) params.set('p', province.id);
    if (province && selectedCity) params.set('c', selectedCity.code);
    const query = params.toString();
    window.history.replaceState(null, '', query ? `?${query}` : window.location.pathname);
  }, [province, selectedCity]);

  // 모바일(지도 아래에 패널이 쌓이는 레이아웃)에서는 선택이 바뀌면 패널로 스크롤
  const panelRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!restored.current || !province) return;
    if (!window.matchMedia('(max-width: 768px)').matches) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    panelRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }, [province, selectedCity]);

  const subRegions = province ? REGIONS.filter((r) => r.parentId === province.id) : [];

  const pickProvince = (region: Region) => {
    setProvince(region);
    setSelectedCity(null);
    setSubHighlight(null);
  };

  const spinMap = useCallback(() => {
    if (isSpinning) return;
    setProvince(null);
    setSelectedCity(null);
    setIsSpinning(true);
    const ids = PROVINCES.map((r) => r.id);
    runRoulette(
      ids,
      (id) => setHighlighted(id),
      (targetId) => {
        setHighlighted(targetId);
        setIsSpinning(false);
        setTimeout(() => {
          pickProvince(PROVINCES.find((r) => r.id === targetId)!);
          setHighlighted(null);
        }, 400);
      },
      { base: 60, range: 520 },
    );
  }, [isSpinning]);

  const spinProvince = useCallback(() => {
    if (!province || isSpinning) return;
    setSelectedCity(null);
    setIsSpinning(true);
    const places = getCities(province, subRegions).map(({ feature, ...place }) => place);
    if (places.length === 0) { setIsSpinning(false); return; }
    runRoulette(
      places.map((p) => p.code),
      (code) => setSubHighlight(code),
      (targetCode) => {
        setSubHighlight(targetCode);
        setIsSpinning(false);
        setTimeout(() => {
          setSelectedCity(places.find((p) => p.code === targetCode)!);
          setSubHighlight(null);
        }, 400);
      },
      { base: 40, range: 300 },
    );
  }, [province, subRegions, isSpinning]);

  const handleCitySelect = (place: Place) => {
    if (isSpinning) return;
    setSelectedCity(place);
    setSubHighlight(null);
  };

  const resetToProvince = () => {
    setSelectedCity(null);
    setSubHighlight(null);
    setTimeout(() => spinProvince(), 0);
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <span className={styles.logo}>RandomTrip</span>
        <span className={styles.logoSub}>랜덤 여행지 추천</span>
      </header>

      <div className={styles.body}>
        <aside className={styles.sidebar}>
          <KoreaMap
            highlighted={highlighted}
            selected={province?.id ?? null}
            onSelect={(r) => !isSpinning && pickProvince(r)}
            isSpinning={isSpinning}
          />
          <button
            className={`${styles.spinBtn} ${isSpinning ? styles.spinning : ''}`}
            onClick={spinMap}
            disabled={isSpinning}
          >
            <Icon name="dice" />
            {isSpinning && !province ? '돌아가는 중...' : '지역 룰렛'}
          </button>
        </aside>

        <main className={styles.panel} ref={panelRef}>
          {!province && (
            <div className={styles.placeholder}>
              <Icon name="plane" className={styles.placeholderIcon} />
              <p className={styles.placeholderText}>
                지도를 클릭하거나<br />룰렛을 돌려 지역을 선택하세요
              </p>
            </div>
          )}

          {province && !selectedCity && (
            <div className={styles.subPanel}>
              <div className={styles.subTop}>
                <div>
                  <h2 className={styles.subTitle}>{province.name}</h2>
                  <p className={styles.subHint}>지도에서 고르거나 룰렛을 돌려 보세요</p>
                </div>
                <button
                  className={`${styles.subSpinBtn} ${isSpinning ? styles.spinning : ''}`}
                  onClick={spinProvince}
                  disabled={isSpinning}
                >
                  <Icon name="dice" />
                  {isSpinning ? '돌아가는 중...' : '세부 룰렛'}
                </button>
              </div>
              <div className={styles.subMapWrap}>
                <ProvinceMap
                  province={province}
                  subRegions={subRegions}
                  highlighted={subHighlight}
                  onSelect={handleCitySelect}
                />
              </div>
            </div>
          )}

          {province && selectedCity && (
            <TravelResult place={selectedCity} onReset={resetToProvince} />
          )}
        </main>
      </div>
    </div>
  );
}
