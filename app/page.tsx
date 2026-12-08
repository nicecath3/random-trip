'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import { REGIONS, Region } from '@/app/data/regions';
import { KoreaMap } from '@/app/components/KoreaMap';
import { ProvinceMap } from '@/app/components/ProvinceMap';
import { TravelResult } from '@/app/components/TravelResult';
import { getPlaces, KIND_LABEL, Place, PlaceKind } from '@/app/data/places';
import { Icon } from '@/app/components/Icon';
import { RoadSign } from '@/app/components/RoadSign';
import styles from './page.module.scss';

const SPIN_MS = 3600; // 칸 수와 상관없이 한 번 뽑는 데 걸리는 시간

interface Spin {
  cancel: () => void; // 결과 없이 멈춤 (뒤로가기 등)
}

/**
 * 칸을 차례로 밝히다 점점 느려지며 목표 칸에서 멈춘다.
 * 전체 시간은 SPIN_MS로 고정하고, 칸이 많으면 한 바퀴만 돈다.
 */
function runRoulette(
  items: string[],
  onTick: (id: string) => void,
  onDone: (id: string) => void,
): Spin {
  const target = items[Math.floor(Math.random() * items.length)];
  let timer: ReturnType<typeof setTimeout> | undefined;
  let over = false;
  const finish = () => {
    if (over) return;
    over = true;
    clearTimeout(timer);
    onTick(target);
    onDone(target);
  };
  const cancel = () => { over = true; clearTimeout(timer); };

  // 움직임 줄이기 설정: 칸이 빠르게 깜빡이지 않도록 바로 결과 칸에 불을 켜고 잠시 뒤 확정
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    onTick(target);
    timer = setTimeout(finish, 700);
    return { cancel };
  }

  const len = items.length;
  const start = Math.floor(Math.random() * len);
  const gap = (items.indexOf(target) - start + len) % len;
  const laps = len > 12 ? 1 : 2;
  const total = laps * len + gap + 1; // 마지막(total-1번째) 칸이 목표 칸
  // i번째 칸이 켜지는 시각: 처음엔 빠르고 끝으로 갈수록 느려지는 곡선
  const at = (i: number) => SPIN_MS * (1 - Math.sqrt(1 - i / total));
  const began = performance.now();

  const tick = (i: number) => {
    if (over) return;
    if (i >= total) { finish(); return; }
    onTick(items[(start + i) % len]);
    timer = setTimeout(() => tick(i + 1), Math.max(0, at(i + 1) - (performance.now() - began)));
  };
  tick(0);
  return { cancel };
}

/** 받침 있으면 '이', 없으면 '가' */
const subjectOf = (word: string) => {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  return word + (code >= 0 && code % 28 !== 0 ? '이' : '가');
};

const PROVINCES = REGIONS.filter((r) => !r.parentId);

/** 도 보드에 보여 줄 실제 수치: 뽑을 수 있는 시·군 수와 함께 묶인 광역시 */
const PROVINCE_BOARD = PROVINCES.map((province) => ({
  province,
  count: getPlaces(province.id).length,
  metros: REGIONS.filter((r) => r.parentId === province.id).map((m) => m.name),
}));

const STEPS = ['도 고르기', '시·군 고르기', '둘러보기'];

/** 공유 링크(?p=도&c=지역코드)에서 선택 상태 복원 */
function readShareParams(): { province: Region | null; place: Place | null } {
  const params = new URLSearchParams(window.location.search);
  const province = PROVINCES.find((r) => r.id === params.get('p')) ?? null;
  if (!province) return { province: null, place: null };
  const code = params.get('c');
  const place = code ? getPlaces(province.id).find((c) => c.code === code) ?? null : null;
  return { province, place };
}

function searchFor(province: Region | null, place: Place | null) {
  const params = new URLSearchParams();
  if (province) params.set('p', province.id);
  if (province && place) params.set('c', place.code);
  const query = params.toString();
  return query ? `?${query}` : '';
}

export default function Home() {
  const [highlighted, setHighlighted]   = useState<string | null>(null);
  const [province, setProvince]         = useState<Region | null>(null);
  const [subHighlight, setSubHighlight] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState<Place | null>(null);
  const [isSpinning, setIsSpinning]     = useState(false);
  const [previewed, setPreviewed]       = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const spin = useRef<Spin | null>(null);

  // 표지판 안의 버튼을 눌러 그 버튼이 사라질 때는 포커스를 표지판 제목으로 옮긴다
  const headingRef = useRef<HTMLHeadingElement>(null);
  const focusSign = useRef(false);
  const moveFocusToSign = () => { focusSign.current = true; };
  useEffect(() => {
    if (!focusSign.current) return;
    focusSign.current = false;
    headingRef.current?.focus({ preventScroll: true });
  });

  const restoreFromUrl = () => {
    spin.current?.cancel();
    const shared = readShareParams();
    setProvince(shared.province);
    setSelectedCity(shared.place);
    setHighlighted(null);
    setSubHighlight(null);
    setIsSpinning(false);
  };

  // 로고를 누르면 도는 룰렛도 멈추고 처음 화면으로 (방문 기록에는 "/"가 남는다)
  const goHome = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // 새 탭 열기는 브라우저에 맡김
    e.preventDefault();
    spin.current?.cancel();
    setProvince(null);
    setSelectedCity(null);
    setHighlighted(null);
    setSubHighlight(null);
    setPreviewed(null);
    setIsSpinning(false);
    setAnnouncement('처음 화면으로 돌아왔어요.');
    moveFocusToSign();
  };

  // 첫 렌더 뒤 URL에서 상태를 읽고, 뒤로가기·앞으로가기 때도 다시 읽는다
  const restored = useRef(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    restoreFromUrl();
    restored.current = true;
    setReady(true);
    window.addEventListener('popstate', restoreFromUrl);
    return () => window.removeEventListener('popstate', restoreFromUrl);
  }, []);

  // 도나 시·군이 정해질 때마다 방문 기록을 하나씩 남겨 뒤로가기로 이전 선택에 돌아갈 수 있게
  useEffect(() => {
    if (!ready || isSpinning) return;
    const search = searchFor(province, selectedCity);
    if (search === window.location.search) return;
    window.history.pushState(null, '', search || window.location.pathname);
  }, [ready, province, selectedCity, isSpinning]);

  // 모바일(지도 아래에 패널이 쌓이는 레이아웃)에서는 선택이 바뀌면 패널로 스크롤
  const panelRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!restored.current || !province) return;
    if (!window.matchMedia('(max-width: 768px)').matches) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    panelRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }, [province, selectedCity]);

  const places = useMemo(() => (province ? getPlaces(province.id) : []), [province]);
  const placeGroups = useMemo(() => {
    const groups: { kind: PlaceKind; items: Place[] }[] = [];
    for (const p of places) {
      const last = groups[groups.length - 1];
      if (last?.kind === p.kind) last.items.push(p);
      else groups.push({ kind: p.kind, items: [p] });
    }
    return groups;
  }, [places]);

  const [copied, setCopied] = useState(false);
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setAnnouncement('링크를 복사했어요');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('아래 링크를 복사하세요', window.location.href);
    }
  };

  const pickProvince = (region: Region) => {
    setProvince(region);
    setSelectedCity(null);
    setSubHighlight(null);
    setPreviewed(null);
  };

  const spinMap = () => {
    if (isSpinning) return;
    setProvince(null);
    setSelectedCity(null);
    setSubHighlight(null);
    setAnnouncement('');
    setIsSpinning(true);
    spin.current = runRoulette(
      PROVINCES.map((r) => r.id),
      (id) => setHighlighted(id),
      (targetId) => {
        const region = PROVINCES.find((r) => r.id === targetId)!;
        pickProvince(region);
        setHighlighted(null);
        setIsSpinning(false);
        setAnnouncement(`${subjectOf(region.name)} 뽑혔어요. 시·군을 고르거나 시·군 뽑기를 눌러 보세요.`);
      },
    );
  };

  const spinProvince = () => {
    if (!province || isSpinning || places.length === 0) return;
    setSelectedCity(null);
    setPreviewed(null);
    setAnnouncement('');
    setIsSpinning(true);
    spin.current = runRoulette(
      places.map((p) => p.code),
      (code) => setSubHighlight(code),
      (targetCode) => {
        const place = places.find((p) => p.code === targetCode)!;
        setSelectedCity(place);
        setSubHighlight(null);
        setIsSpinning(false);
        setAnnouncement(`${subjectOf(place.query === place.name ? place.name : `${province.name} ${place.name}`)} 뽑혔어요.`);
      },
    );
  };

  const handleCitySelect = (place: Place) => {
    if (isSpinning) return;
    setSelectedCity(place);
    setSubHighlight(null);
    setPreviewed(null);
    moveFocusToSign();
  };

  const respinProvince = () => { moveFocusToSign(); spinProvince(); };
  const chooseManually = () => { setSelectedCity(null); moveFocusToSign(); };
  // 단계 표시의 지난 단계: 1이면 도부터 다시, 2면 같은 도에서 시·군 다시 고르기
  const backToStep = (i: number) => {
    if (isSpinning) return;
    if (i === 0) { setProvince(null); setPreviewed(null); }
    setSelectedCity(null);
    moveFocusToSign();
  };
  const chooseProvince = (region: Region) => {
    if (isSpinning) return;
    pickProvince(region);
    moveFocusToSign();
  };

  // 표지판에 걸 내용: 출발 전(흰 판) → 도를 뽑는 중·고른 도(흰 판) → 뽑힌 목적지(파란 판)
  const regionName = (id: string | null) => REGIONS.find((r) => r.id === id)?.name ?? '';
  const placeName = (code: string | null) => places.find((p) => p.code === code)?.name ?? '';
  const provinceOf = (place: Place) => (place.query !== place.name ? province?.name : undefined);

  // 안내 문구와 시·군 뽑기 버튼은 룰렛이 도는 동안에도 자리를 지킨다 (버튼은 도는 동안 누를 수 없음)
  const startHint = <p className={styles.hint}>'전국에서 뽑기'로 도를 먼저 뽑고, 그 도 안에서 시·군을 한 번 더 뽑아요. 아래 목록에서 직접 골라도 돼요.</p>;
  const provinceFoot = (
    <>
      <p className={styles.hint}>지도나 목록에서 시·군을 고르거나 한 번 더 뽑아 보세요</p>
      <div className={styles.actions}>
        <button className={styles.primaryBtn} onClick={spinProvince} aria-disabled={isSpinning}>
          <Icon name="dice" />
          {isSpinning ? '돌아가는 중' : '시·군 뽑기'}
        </button>
      </div>
    </>
  );

  let sign: React.ReactNode;
  if (!province) {
    sign = highlighted ? (
      <RoadSign tone="route" name={regionName(highlighted)} flipping={isSpinning} headingRef={headingRef}>
        {startHint}
      </RoadSign>
    ) : (
      <RoadSign tone="blank" name="어디로 떠날까요?" headingRef={headingRef}>
        {startHint}
      </RoadSign>
    );
  } else if (selectedCity) {
    sign = (
      <RoadSign tone="tour" name={selectedCity.name} sub={provinceOf(selectedCity)} headingRef={headingRef}>
        <div className={styles.actions}>
          <button className={styles.secondaryBtn} onClick={respinProvince}>
            <Icon name="dice" />
            {province.name} 안에서 다시 뽑기
          </button>
          <button className={styles.secondaryBtn} onClick={chooseManually}>
            시·군 직접 고르기
          </button>
          <button className={styles.secondaryBtn} onClick={copyLink}>
            <Icon name={copied ? 'check' : 'link'} />
            {copied ? '복사됨' : '링크 복사'}
          </button>
        </div>
      </RoadSign>
    );
  } else if (subHighlight) {
    sign = (
      <RoadSign tone="route" name={placeName(subHighlight)} sub={province.name} flipping={isSpinning} headingRef={headingRef}>
        {provinceFoot}
      </RoadSign>
    );
  } else {
    sign = (
      <RoadSign tone="route" name={province.name} headingRef={headingRef}>
        {provinceFoot}
      </RoadSign>
    );
  }

  const step = !province ? 0 : !selectedCity ? 1 : 2;

  return (
    <div className={styles.page}>
      <aside className={styles.rail}>
        <h1 className={styles.brandHeading}>
          <a href="/" className={styles.brand} onClick={goHome} aria-label="RandomTrip 랜덤 여행지 추천, 처음 화면으로">
            <span className={styles.logo} translate="no">RandomTrip</span>
            <span className={styles.logoSub}>랜덤 여행지 추천</span>
          </a>
        </h1>

        <div className={styles.mapFrame}>
          <KoreaMap
            highlighted={highlighted}
            selected={province?.id ?? null}
            onSelect={chooseProvince}
            isSpinning={isSpinning}
            keyboard={!!province}
          />
        </div>

        <button
          className={`${styles.spinBtn} ${isSpinning && !province ? styles.spinning : ''} ${province ? styles.spinQuiet : ''}`}
          onClick={spinMap}
          aria-disabled={isSpinning}
        >
          <Icon name="dice" />
          {isSpinning && !province ? '돌아가는 중' : province ? '전국에서 다시 뽑기' : '전국에서 뽑기'}
        </button>
      </aside>

      <main className={styles.panel} ref={panelRef}>
        <ol className={styles.steps} aria-label="진행 단계">
          {STEPS.map((label, i) => (
            <li key={label} className={i === step ? styles.stepOn : ''} aria-current={i === step ? 'step' : undefined}>
              {i < step ? (
                <button className={styles.stepBack} onClick={() => backToStep(i)} aria-disabled={isSpinning}>
                  <span className={styles.stepNo}>{i + 1}</span>
                  {label}
                </button>
              ) : (
                <>
                  <span className={styles.stepNo}>{i + 1}</span>
                  {label}
                </>
              )}
            </li>
          ))}
        </ol>

        {sign}

        {/* 룰렛 결과·복사 완료를 화면낭독기에 알린다 */}
        <p className="sr-only" role="status">{announcement}</p>

        {!province && (
          <ul className={`${styles.board} ${isSpinning ? styles.busy : ''}`} aria-label="도 목록">
            {PROVINCE_BOARD.map(({ province: p, count, metros }) => (
              <li key={p.id}>
                <button
                  className={`${styles.tile} ${highlighted === p.id ? styles.tileOn : ''}`}
                  onClick={() => chooseProvince(p)}
                  aria-disabled={isSpinning}
                >
                  <span className={styles.tileName}>{p.name}</span>
                  <span className={styles.tileMeta}>
                    시·군 {count}곳
                    {metros.length > 0 && <><br />{metros.join(', ')} 포함</>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {province && !selectedCity && (
          <div className={styles.pickArea}>
            <div className={styles.subMapWrap}>
              <ProvinceMap
                places={places}
                highlighted={subHighlight}
                previewed={previewed}
                onPreview={(code) => !isSpinning && setPreviewed(code)}
                onSelect={handleCitySelect}
              />
            </div>

            {/* 지도의 작은 시·군은 휴대폰에서 누르기 어려워 같은 선택을 목록으로도 제공 */}
            <div className={`${styles.chipGroups} ${isSpinning ? styles.busy : ''}`}>
              {placeGroups.map(({ kind, items }) => (
                <div key={kind} className={styles.chipGroup}>
                  {placeGroups.length > 1 && <p className={styles.chipLabel}>{KIND_LABEL[kind]}</p>}
                  <ul className={styles.chips} aria-label={`${province.name} ${KIND_LABEL[kind]} 목록`}>
                    {items.map((p) => (
                      <li key={p.code}>
                        <button
                          className={`${styles.chip} ${subHighlight === p.code ? styles.chipOn : ''} ${
                            previewed === p.code && subHighlight !== p.code ? styles.chipPreview : ''
                          }`}
                          onClick={() => handleCitySelect(p)}
                          onMouseEnter={() => !isSpinning && setPreviewed(p.code)}
                          onMouseLeave={() => setPreviewed(null)}
                          onFocus={() => !isSpinning && setPreviewed(p.code)}
                          onBlur={() => setPreviewed(null)}
                          aria-disabled={isSpinning}
                        >
                          {p.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}

        {province && selectedCity && (
          <TravelResult
            place={selectedCity}
            locator={
              places.length > 1 && (
                <section className={styles.locator} aria-label={`${province.name} 안 ${selectedCity.name} 위치`}>
                  <h3 className={styles.locatorTitle}>{province.name} 안 위치</h3>
                  <div aria-hidden="true">
                    <ProvinceMap places={places} selected={selectedCity.code} />
                  </div>
                </section>
              )
            }
          />
        )}
      </main>
    </div>
  );
}
