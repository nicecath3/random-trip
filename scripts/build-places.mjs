// 시·군 목록(이름·코드·검색어)만 뽑아 app/data/places.json으로 저장한다.
// 첫 화면은 이 작은 목록만 받고, 무거운 지도 모양(GeoJSON)은 세부 지도를 열 때 따로 받는다.
// 지도 데이터를 바꾸면 `npm run build:places`로 다시 만든다.
import fs from 'node:fs';

const read = (p) => JSON.parse(fs.readFileSync(new URL(`../app/data/${p}`, import.meta.url), 'utf8'));
const municipal = read('korea-merged-municipalities.json').features;
const provinces = read('korea-provinces.json').features;

// app/data/regions.ts와 같은 묶음 (도 id → 도 코드, 함께 묶는 광역시 코드)
const PROVINCES = {
  gyeonggi: ['31', ['11', '23']],
  gangwon: ['32', []],
  'north-chungcheong': ['33', []],
  'south-chungcheong': ['34', ['25', '29']],
  'north-jeolla': ['35', []],
  'south-jeolla': ['36', ['24']],
  'north-gyeongsang': ['37', ['22']],
  'south-gyeongsang': ['38', ['21', '26']],
  jeju: ['39', []],
};

const provinceName = Object.fromEntries(provinces.map((f) => [f.properties.code, f.properties.name]));
const ORDER = { metro: 0, si: 1, gun: 2 };
const byName = (a, b) => ORDER[a.kind] - ORDER[b.kind] || a.name.localeCompare(b.name, 'ko');

const out = {};
for (const [id, [code, metros]] of Object.entries(PROVINCES)) {
  const towns = municipal
    .filter((f) => f.properties.code.startsWith(code) && !metros.includes(f.properties.code.slice(0, 2)))
    .map(({ properties: { code: c, name } }) => ({
      code: c,
      name,
      query: `${provinceName[code]} ${name}`,
      kind: name.endsWith('군') ? 'gun' : 'si',
    }));
  const metroPlaces = provinces
    .filter((f) => metros.includes(f.properties.code))
    .map(({ properties: { code: c, name } }) => ({ code: c, name, query: name, kind: 'metro' }));
  out[id] = [...metroPlaces, ...towns].sort(byName);
}

fs.writeFileSync(new URL('../app/data/places.json', import.meta.url), JSON.stringify(out) + '\n');
console.log(Object.entries(out).map(([k, v]) => `${k}:${v.length}`).join(' '));
