'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { geoMercator, geoPath } from 'd3-geo';
import type { Feature, FeatureCollection } from 'geojson';
import type { Place } from '@/app/data/places';
import { labelFits, visualCenter } from '@/app/lib/visualCenter';
import styles from './ProvinceMap.module.scss';

interface Props {
  places: Place[];
  highlighted?: string | null; // 룰렛이 지나가는 칸
  previewed?: string | null;   // 목록이나 지도에서 가리키고 있는 칸
  selected?: string | null;    // 결과 화면: 뽑힌 시·군 (파랑, 이름만 표시)
  onPreview?: (code: string | null) => void;
  onSelect?: (place: Place) => void; // 없으면 보기 전용 지도
}

const WIDTH = 400;
const HEIGHT = 340;
const MIN_LABEL_PX = 11; // 화면에서 이름이 이보다 작아지지 않게 지도 좌표 단위 글자 크기를 키운다

type Shapes = { place: Place; feature: Feature }[];

export function ProvinceMap({ places, highlighted = null, previewed = null, selected = null, onPreview, onSelect }: Props) {
  const interactive = !!onSelect;
  // 지도 모양(GeoJSON)은 무거워서 세부 지도를 처음 열 때 받는다
  const [shapes, setShapes] = useState<Shapes | null>(null);
  useEffect(() => {
    let alive = true;
    setShapes(null);
    import('@/app/data/cities').then(({ getShapes }) => alive && setShapes(getShapes(places)));
    return () => { alive = false; };
  }, [places]);

  const cities = useMemo(() => {
    if (!shapes || shapes.length === 0) return [];
    const projection = geoMercator().fitSize([WIDTH, HEIGHT], {
      type: 'FeatureCollection',
      features: shapes.map((s) => s.feature),
    } as FeatureCollection);
    const pathGen = geoPath(projection);

    return shapes.map(({ place, feature }) => ({ place, path: pathGen(feature) ?? '' }));
  }, [shapes]);

  // 이름 자리는 그려진 칸 안에서 가장자리로부터 가장 먼 점. 이름이 칸 안에 다 들어갈 때만 써 둔다
  const svgRef = useRef<SVGSVGElement>(null);
  // 지도가 화면에서 줄어들면(휴대폰) 지도 좌표 단위 글자를 그만큼 키운다
  const [labelSize, setLabelSize] = useState(10);
  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const measure = () => {
      const w = svg.getBoundingClientRect().width;
      if (w > 0) setLabelSize(Math.max(10, Math.round((MIN_LABEL_PX * WIDTH) / w)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(svg);
    return () => ro.disconnect();
  }, [cities]);

  const [spots, setSpots] = useState<Record<string, { x: number; y: number; labelled: boolean }>>({});
  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const next: typeof spots = {};
    svg.querySelectorAll<SVGPathElement>('path[data-code]').forEach((el) => {
      const code = el.dataset.code!;
      const name = cities.find((c) => c.place.code === code)?.place.name ?? '';
      const { x, y } = visualCenter(el, 30);
      next[code] = { x, y, labelled: labelFits(el, x, y, name.length * labelSize + 4, labelSize * 1.3) };
    });
    setSpots(next);
  }, [cities, labelSize]);

  // 터치는 첫 탭에 이름을 보여 주고, 같은 칸을 한 번 더 누르면 고른다
  const pointerType = useRef<string>('mouse');
  const handleTap = (place: Place) => {
    if (pointerType.current === 'touch' && previewed !== place.code) {
      onPreview?.(place.code);
      return;
    }
    onSelect?.(place);
  };

  const getClass = (code: string) => {
    if (code === selected) return `${styles.region} ${styles.selected}`;
    if (code === highlighted) return `${styles.region} ${styles.highlighted}`;
    if (code === previewed) return `${styles.region} ${styles.previewed}`;
    return styles.region;
  };

  const tipPlace = cities.find((c) => c.place.code === previewed)?.place;
  const tipSpot = tipPlace ? spots[tipPlace.code] : undefined;
  const tip = tipPlace && tipSpot && !tipSpot.labelled ? { place: tipPlace, centroid: [tipSpot.x, tipSpot.y] as const } : null;
  const tipSize = labelSize * 1.2;
  const tipW = (name: string) => name.length * tipSize * 1.08 + 16;
  // 보기 전용 지도는 뽑힌 시·군 이름 하나만 단다 (칸이 작으면 칸 위에 말풍선처럼)
  const selectedPlace = selected ? cities.find((c) => c.place.code === selected)?.place : undefined;

  if (!shapes) {
    return <div className={`${styles.loading} ${interactive ? '' : styles.loadingSmall}`} aria-hidden="true" />;
  }

  return (
    <div className={styles.wrap}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className={`${styles.svg} ${interactive ? '' : styles.svgStatic}`}
        style={{ fontSize: labelSize }}
        onMouseLeave={() => onPreview?.(null)}
        onPointerDown={(e) => { pointerType.current = e.pointerType; }}
        // 키보드·스크린리더는 지도 옆 시·군 목록을 쓴다 (지도는 마우스·터치용)
        aria-hidden="true"
      >
        {cities.map(({ place, path }) => (
          <path
            key={place.code}
            data-code={place.code}
            d={path}
            className={getClass(place.code)}
            onClick={interactive ? () => handleTap(place) : undefined}
            onMouseEnter={interactive ? () => onPreview?.(place.code) : undefined}
          />
        ))}

        <g pointerEvents="none">
          {cities.filter((c) => spots[c.place.code]?.labelled && (interactive || c.place.code === selected)).map(({ place }) => (
            <text
              key={place.code}
              x={spots[place.code].x}
              y={spots[place.code].y}
              className={`${styles.label} ${place.code === highlighted ? styles.labelOn : ''} ${place.code === selected ? styles.labelSelected : ''}`}
            >
              {place.name}
            </text>
          ))}
        </g>

        {[tip, selectedPlace && spots[selectedPlace.code] && !spots[selectedPlace.code].labelled
          ? { place: selectedPlace, centroid: [spots[selectedPlace.code].x, spots[selectedPlace.code].y] as const }
          : null,
        ].map((t) => t && (
          <g key={t.place.code} pointerEvents="none">
            <rect
              x={t.centroid[0] - tipW(t.place.name) / 2}
              y={t.centroid[1] - tipSize * 2.2}
              width={tipW(t.place.name)}
              height={tipSize * 1.7}
              rx={4}
              className={styles.tooltipBg}
            />
            <text x={t.centroid[0]} y={t.centroid[1] - tipSize * 1.35} className={styles.tooltipText} style={{ fontSize: tipSize }}>
              {t.place.name}
            </text>
          </g>
        ))}
      </svg>
      {interactive && <p className={styles.touchHint}>지도는 한 번 누르면 이름이 보이고, 한 번 더 누르면 골라요</p>}
    </div>
  );
}
