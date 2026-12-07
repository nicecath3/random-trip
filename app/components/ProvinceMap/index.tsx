'use client';

import { useMemo, useState } from 'react';
import { geoMercator, geoPath } from 'd3-geo';
import type { FeatureCollection } from 'geojson';
import { getCities, Place } from '@/app/data/cities';
import { Region } from '@/app/data/regions';
import { activateOnKey } from '@/app/components/KoreaMap';
import styles from './ProvinceMap.module.scss';

interface Props {
  province: Region;
  subRegions: Region[];   // 해당 도의 광역시 목록
  highlighted: string | null;
  onSelect: (place: Place) => void;
}

const WIDTH = 400;
const HEIGHT = 340;

export function ProvinceMap({ province, subRegions, highlighted, onSelect }: Props) {
  const [tooltip, setTooltip] = useState<{ name: string; x: number; y: number } | null>(null);

  const cities = useMemo(() => {
    const list = getCities(province, subRegions);
    if (list.length === 0) return [];
    const projection = geoMercator().fitSize([WIDTH, HEIGHT], {
      type: 'FeatureCollection',
      features: list.map((c) => c.feature),
    } as FeatureCollection);
    const pathGen = geoPath(projection);

    return list.map(({ feature, ...place }) => ({
      place,
      path: pathGen(feature) ?? '',
      centroid: pathGen.centroid(feature) as [number, number],
    }));
  }, [province, subRegions]);

  const getClass = (code: string) =>
    code === highlighted ? `${styles.region} ${styles.highlighted}` : styles.region;

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = WIDTH  / rect.width;
    const scaleY = HEIGHT / rect.height;
    setTooltip((prev) =>
      prev ? { ...prev, x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY } : prev
    );
  };

  return (
    <div className={styles.wrap}>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className={styles.svg}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTooltip(null)}
        role="group"
        aria-label={`${province.name} 세부 지도: 시·군을 선택하세요`}
      >
        {cities.map(({ place, path, centroid }) => {
          const showTooltip = () => setTooltip({ name: place.name, x: centroid[0], y: centroid[1] });
          return (
            <path
              key={place.code}
              d={path}
              className={getClass(place.code)}
              onClick={() => onSelect(place)}
              onKeyDown={(e) => activateOnKey(e, () => onSelect(place))}
              onMouseEnter={showTooltip}
              onFocus={showTooltip}
              onBlur={() => setTooltip(null)}
              tabIndex={0}
              role="button"
              aria-label={place.name}
            />
          );
        })}

        {tooltip && (
          <g pointerEvents="none">
            <rect
              x={tooltip.x - (tooltip.name.length * 11 + 16) / 2}
              y={tooltip.y - 26}
              width={tooltip.name.length * 11 + 16}
              height={20}
              rx={4}
              className={styles.tooltipBg}
            />
            <text x={tooltip.x} y={tooltip.y - 13} className={styles.tooltipText}>
              {tooltip.name}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
