import type { Feature, FeatureCollection } from 'geojson';
import municipalData from '@/app/data/korea-merged-municipalities.json';
import provinceData from '@/app/data/korea-provinces.json';
import { Region } from '@/app/data/regions';

/** 세부 지도·룰렛에서 고를 수 있는 한 칸 (도의 시군, 또는 광역시 전체) */
export interface Place {
  code: string;  // 시군: 5자리, 광역시: 2자리
  name: string;  // 표시 이름 (예: 고성군, 부산광역시)
  query: string; // 지역을 하나로 특정하는 검색어 (예: 강원도 고성군)
}

export interface City extends Place {
  feature: Feature;
}

const provinceFeatures = (provinceData as FeatureCollection).features;
const municipalFeatures = (municipalData as FeatureCollection).features;

const codeOf = (f: Feature): string => (f.properties as { code?: string })?.code ?? '';
const nameOf = (f: Feature): string => (f.properties as { name?: string })?.name ?? '';

const PROVINCE_NAMES: Record<string, string> = Object.fromEntries(
  provinceFeatures.map((f) => [codeOf(f), nameOf(f)]),
);

/** 지도에 그려지는 단위 그대로 반환: 도의 시군 + 소속 광역시(단일 폴리곤) */
export function getCities(province: Region, subRegions: Region[]): City[] {
  const metroCodes = new Set(subRegions.map((r) => r.geoCode).filter(Boolean) as string[]);
  const provinceName = PROVINCE_NAMES[province.geoCode!] ?? province.name;

  const towns = municipalFeatures
    .filter((f) => codeOf(f).startsWith(province.geoCode!) && !metroCodes.has(codeOf(f).substring(0, 2)))
    .map((f) => ({ code: codeOf(f), name: nameOf(f), query: `${provinceName} ${nameOf(f)}`, feature: f }));

  const metros = provinceFeatures
    .filter((f) => metroCodes.has(codeOf(f)))
    .map((f) => ({ code: codeOf(f), name: nameOf(f), query: nameOf(f), feature: f }));

  return [...towns, ...metros];
}
