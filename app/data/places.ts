import placesData from '@/app/data/places.json';

export type PlaceKind = 'metro' | 'si' | 'gun';

/** 세부 지도·룰렛에서 고를 수 있는 한 칸 (도의 시군, 또는 광역시 전체) */
export interface Place {
  code: string;  // 시군: 5자리, 광역시: 2자리
  name: string;  // 표시 이름 (예: 고성군, 부산광역시)
  query: string; // 지역을 하나로 특정하는 검색어 (예: 강원도 고성군)
  kind: PlaceKind;
}

// scripts/build-places.mjs가 GeoJSON에서 만든 목록 (광역시 → 시 → 군, 가나다순)
const PLACES = placesData as Record<string, Place[]>;

export function getPlaces(provinceId: string): Place[] {
  return PLACES[provinceId] ?? [];
}

export const KIND_LABEL: Record<PlaceKind, string> = { metro: '광역시', si: '시', gun: '군' };
