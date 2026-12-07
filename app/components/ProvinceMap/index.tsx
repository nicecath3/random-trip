'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { geoMercator, geoPath } from 'd3-geo';
import type { Feature, FeatureCollection } from 'geojson';
import type { Place } from '@/app/data/places';
import { labelFits, visualCenter } from '@/app/lib/visualCenter';
import styles from './ProvinceMap.module.scss';

interface Props {
  places: Place[];
  highlighted: string | null; // 룰렛이 지나가는 칸
  previewed: string | null;   // 목록이나 지도에서 가리키고 있는 칸
  onPreview: (code: string | null) => void;
  onSelect: (place: Place) => void;
}

const WIDTH = 400;
const HEIGHT = 340;
const LABEL_SIZE = 10;

type Shapes = { place: Place; feature: Feature }[];

export function ProvinceMap({ places, highlighted, previewed, onPreview, onSelect }: Props) {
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
  const [spots, setSpots] = useState<Record<string, { x: number; y: number; labelled: boolean }>>({});
  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const next: typeof spots = {};
    svg.querySelectorAll<SVGPathElement>('path[data-code]').forEach((el) => {
      const code = el.dataset.code!;
      const name = cities.find((c) => c.place.code === code)?.place.name ?? '';
      const { x, y } = visualCenter(el, 30);
      next[code] = { x, y, labelled: labelFits(el, x, y, name.length * LABEL_SIZE + 4, LABEL_SIZE * 1.3) };
    });
    setSpots(next);
  }, [cities]);

  // 터치는 첫 탭에 이름을 보여 주고, 같은 칸을 한 번 더 누르면 고른다
  const pointerType = useRef<string>('mouse');
  const handleTap = (place: Place) => {
    if (pointerType.current === 'touch' && previewed !== place.code) {
      onPreview(place.code);
      return;
    }
    onSelect(place);
  };

  const getClass = (code: string) => {
    if (code === highlighted) return `${styles.region} ${styles.highlighted}`;
    if (code === previewed) return `${styles.region} ${styles.previewed}`;
    return styles.region;
  };

  const tipPlace = cities.find((c) => c.place.code === previewed)?.place;
  const tipSpot = tipPlace ? spots[tipPlace.code] : undefined;
  const tip = tipPlace && tipSpot && !tipSpot.labelled ? { place: tipPlace, centroid: [tipSpot.x, tipSpot.y] as const } : null;

  if (!shapes) {
    return <div className={styles.loading} aria-hidden="true" />;
  }

  return (
    <div className={styles.wrap}>
      <svg
        ref={svgRef}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className={styles.svg}
        onMouseLeave={() => onPreview(null)}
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
            onClick={() => handleTap(place)}
            onMouseEnter={() => onPreview(place.code)}
          />
        ))}

        <g pointerEvents="none">
          {cities.filter((c) => spots[c.place.code]?.labelled).map(({ place }) => (
            <text
              key={place.code}
              x={spots[place.code].x}
              y={spots[place.code].y}
              className={`${styles.label} ${place.code === highlighted ? styles.labelOn : ''}`}
            >
              {place.name}
            </text>
          ))}
        </g>

        {tip && (
          <g pointerEvents="none">
            <rect
              x={tip.centroid[0] - (tip.place.name.length * 13 + 16) / 2}
              y={tip.centroid[1] - 26}
              width={tip.place.name.length * 13 + 16}
              height={20}
              rx={4}
              className={styles.tooltipBg}
            />
            <text x={tip.centroid[0]} y={tip.centroid[1] - 16} className={styles.tooltipText}>
              {tip.place.name}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
