'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import SouthKorea from '@svg-maps/south-korea';
import { REGIONS, Region } from '@/app/data/regions';
import { visualCenter } from '@/app/lib/visualCenter';
import styles from './KoreaMap.module.scss';

interface KoreaMapProps {
  highlighted: string | null;
  selected: string | null;
  onSelect: (region: Region) => void;
  isSpinning: boolean;
  keyboard?: boolean; // 같은 선택을 하는 도 목록이 보일 때는 탭 순서에서 빼서 중복을 없앤다
}


function toAbsoluteStart(path: string): string {
  return path.replace(/^m\s*([-\d.]+\s*,\s*[-\d.]+)/, 'M $1 l');
}

function buildMergedPaths(): Record<string, string> {
  const raw: Record<string, string> = {};
  (SouthKorea.locations as any[]).forEach((loc) => { raw[loc.id] = loc.path; });

  const merged: Record<string, string> = {};
  REGIONS.filter((r) => !r.parentId).forEach((province) => {
    const parts = [raw[province.id]];
    REGIONS.filter((r) => r.parentId === province.id).forEach((city) => {
      if (raw[city.id]) parts.push(toAbsoluteStart(raw[city.id]));
    });
    merged[province.id] = parts.join(' ');
  });
  return merged;
}

const MERGED_PATHS = buildMergedPaths();
const PROVINCES = REGIONS.filter((r) => !r.parentId);

// 지도 위에 쓰는 짧은 이름
const SHORT: Record<string, string> = {
  gyeonggi: '경기', gangwon: '강원', 'north-chungcheong': '충북', 'south-chungcheong': '충남',
  'north-jeolla': '전북', 'south-jeolla': '전남', 'north-gyeongsang': '경북', 'south-gyeongsang': '경남', jeju: '제주',
};
/** Enter·Space로 지도 칸을 버튼처럼 누를 수 있게 */
export function activateOnKey(e: React.KeyboardEvent, action: () => void) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    action();
  }
}

export function KoreaMap({ highlighted, selected, onSelect, isSpinning, keyboard = true }: KoreaMapProps) {
  // 이름 자리는 그려진 칸의 가운데에서 잡는다
  const svgRef = useRef<SVGSVGElement>(null);
  const [labels, setLabels] = useState<{ id: string; x: number; y: number }[]>([]);
  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    setLabels(
      PROVINCES.map((r) => {
        const el = svg.querySelector<SVGPathElement>(`[data-id="${r.id}"]`);
        const { x, y } = el ? visualCenter(el) : { x: 0, y: 0 };
        return { id: r.id, x, y };
      }),
    );
  }, []);

  const getClass = (id: string) => {
    if (id === selected) return `${styles.region} ${styles.selected}`;
    if (id === highlighted) return `${styles.region} ${styles.highlighted}`;
    return styles.region;
  };

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 460 631"
      className={styles.svg}
      xmlns="http://www.w3.org/2000/svg"
      role="group"
      aria-label="전국 지도: 지역을 선택하세요"
    >
      {PROVINCES.map((region) => (
        <path
          key={region.id}
          data-id={region.id}
          d={MERGED_PATHS[region.id]}
          className={getClass(region.id)}
          fillRule="evenodd"
          onClick={() => !isSpinning && onSelect(region)}
          onKeyDown={(e) => activateOnKey(e, () => !isSpinning && onSelect(region))}
          tabIndex={keyboard ? 0 : -1}
          role="button"
          aria-label={region.name}
          aria-pressed={region.id === selected}
          aria-disabled={isSpinning}
          style={{ cursor: isSpinning ? 'progress' : 'pointer' }}
        />
      ))}
      <g pointerEvents="none" aria-hidden="true">
        {labels.map(({ id, x, y }) => (
          <text
            key={id}
            x={x}
            y={y}
            className={`${styles.label} ${id === selected ? styles.labelSelected : ''} ${id === highlighted ? styles.labelOn : ''}`}
          >
            {SHORT[id]}
          </text>
        ))}
      </g>
    </svg>
  );
}
