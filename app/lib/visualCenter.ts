/**
 * 지도 칸 안에서 이름을 놓을 자리: 가장자리로부터 가장 먼 점.
 * 상자 가운데나 무게중심은 휘거나 들쭉날쭉한 칸, 섬이 많은 칸에서 칸 밖이나 가장자리에 걸린다.
 * room은 그 점에서 가장 가까운 가장자리까지의 거리 (지도 좌표).
 */
export function visualCenter(el: SVGGeometryElement, cells = 40): { x: number; y: number; room: number } {
  const box = el.getBBox();
  const step = Math.max(0.5, Math.min(box.width, box.height) / cells);
  const inside: [number, number][] = [];
  const outside: [number, number][] = [];
  for (let x = box.x - step; x <= box.x + box.width + step; x += step) {
    for (let y = box.y - step; y <= box.y + box.height + step; y += step) {
      (el.isPointInFill(new DOMPoint(x, y)) ? inside : outside).push([x, y]);
    }
  }
  let best = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  let bestRoom = -1;
  for (const [x, y] of inside) {
    let room = Infinity;
    for (const [ox, oy] of outside) {
      const d = (x - ox) ** 2 + (y - oy) ** 2;
      if (d < room) { room = d; if (room <= bestRoom) break; }
    }
    if (room > bestRoom) { bestRoom = room; best = { x, y }; }
  }
  return { ...best, room: Math.sqrt(Math.max(bestRoom, 0)) };
}

/** 가운데를 둔 가로 w, 세로 h 글자 상자가 칸 안에 들어가는지 (네 귀퉁이와 좌우 끝) */
export function labelFits(el: SVGGeometryElement, x: number, y: number, w: number, h: number): boolean {
  const pts = [
    [x - w / 2, y], [x + w / 2, y],
    [x - w / 2, y - h / 2], [x + w / 2, y - h / 2],
    [x - w / 2, y + h / 2], [x + w / 2, y + h / 2],
  ];
  return pts.every(([px, py]) => el.isPointInFill(new DOMPoint(px, py)));
}
