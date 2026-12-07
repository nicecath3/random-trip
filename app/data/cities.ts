// 세부 지도에서만 쓰는 지도 모양. 무거워서 지도를 열 때 import()로 따로 받는다.
import type { Feature, Geometry, MultiPolygon, Polygon, Position } from 'geojson';
import { geoArea, geoBounds, geoCentroid } from 'd3-geo';
import municipalData from '@/app/data/korea-merged-municipalities.json';
import provinceData from '@/app/data/korea-provinces.json';
import type { Place } from '@/app/data/places';

type Collection = { features: Feature[] };
const provinceFeatures = (provinceData as unknown as Collection).features;
const municipalFeatures = (municipalData as unknown as Collection).features;
const codeOf = (f: Feature): string => (f.properties as { code?: string })?.code ?? '';

const polygonsOf = (g: Geometry): Position[][][] =>
  g.type === 'Polygon' ? [(g as Polygon).coordinates] : g.type === 'MultiPolygon' ? (g as MultiPolygon).coordinates : [];

/**
 * 고른 도의 시·군 모양. 본토에서 멀리 떨어진 작은 섬(백령도, 가거도 같은)은 빼서
 * 지도가 본토에 맞춰 크게 그려지게 한다. 시·군이 통째로 빠지는 경우는 없다.
 */
export function getShapes(places: Place[]): { place: Place; feature: Feature }[] {
  const byCode = new Map<string, Feature>();
  for (const f of municipalFeatures) byCode.set(codeOf(f), f);
  for (const f of provinceFeatures) byCode.set(codeOf(f), f);

  const shapes = places
    .map((place) => ({ place, feature: byCode.get(place.code) }))
    .filter((s): s is { place: Place; feature: Feature } => !!s.feature);

  // 큰 땅덩이(전체 면적의 1% 이상)가 차지하는 범위를 본토로 본다
  const all = shapes.flatMap((s) => polygonsOf(s.feature.geometry).map((c) => ({ type: 'Polygon', coordinates: c }) as Polygon));
  const total = all.reduce((sum, p) => sum + geoArea(p), 0);
  let [x0, y0, x1, y1] = [180, 90, -180, -90];
  for (const p of all) {
    if (geoArea(p) < total * 0.01) continue;
    const [[a, b], [c, d]] = geoBounds(p);
    x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, c); y1 = Math.max(y1, d);
  }
  const mx = (x1 - x0) * 0.12;
  const my = (y1 - y0) * 0.12;
  const nearMainland = (c: Position[][]) => {
    const [cx, cy] = geoCentroid({ type: 'Polygon', coordinates: c });
    return cx >= x0 - mx && cx <= x1 + mx && cy >= y0 - my && cy <= y1 + my;
  };

  return shapes.map(({ place, feature }) => {
    const kept = polygonsOf(feature.geometry).filter(nearMainland);
    if (kept.length === polygonsOf(feature.geometry).length || kept.length === 0) return { place, feature };
    return { place, feature: { ...feature, geometry: { type: 'MultiPolygon', coordinates: kept } } };
  });
}
