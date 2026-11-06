// Anchors are building centers on the supplied 1548 × 1212 campus image.
// Indoor descriptions below are example data, not verified room assignments.
export const campusBuildings = {
  사범대학: { x: 91.8, y: 85 },
  재림관: { x: 35.5, y: 25.5 },
  공과대학: { x: 67, y: 42 },
  운동장: { x: 48.5, y: 49.5 },
  학생회관: { x: 87.3, y: 57.5 },
  신학대학: { x: 32.8, y: 57.5 },
  기념관: { x: 38, y: 70 },
  중생관: { x: 76, y: 85 },
  인문대학: { x: 93, y: 69 },
  유비쿼터스도서관: { x: 15, y: 17 },
};
const details = {
  재림관: ['1층 로비 안내판 앞', '2층 복도 창가', '1층 출입구 안쪽'],
  공과대학: ['2층 복도 벤치', '1층 로비 소파', '3층 계단 옆 휴게공간'],
  운동장: ['관람석 앞쪽 벤치', '트랙 안쪽 쉼터', '관람석 중앙 좌석'],
  학생회관: ['1층 로비 벤치', '2층 휴게공간 테이블', '1층 계단 옆 의자'],
  신학대학: ['1층 로비', '2층 복도 벤치', '1층 출입구 안쪽'],
  기념관: ['1층 로비 소파', '2층 계단 앞', '1층 복도 벤치'],
  중생관: ['1층 로비', '2층 휴게공간', '1층 계단 앞'],
  인문대학: ['2층 복도 창가', '1층 로비 벤치', '3층 계단 앞'],
};
export function refineExampleLocation(item) {
  if (item.sample === false) return item;
  const match = /^성결대학교 (.+) 인근$/.exec(item.place || '');
  if (!match || !details[match[1]]) return item;
  const name = match[1];
  const index = item.id.startsWith('campus-extra-')
    ? Number(item.id.slice(-2)) + 5
    : Number(item.id) - 1;
  const place = `${name} ${details[name][Math.floor(index / 8) % 3]}`;
  const description = item.description?.replace(`${name} 인근에서`, `${place}에서`);
  return { ...item, place, description, ...campusBuildings[name] };
}
export function campusPosition(item) {
  const building = Object.keys(campusBuildings).find((name) => item.place?.includes(name));
  return {
    name: item.place,
    building,
    ...(building ? campusBuildings[building] : { x: item.x ?? 50, y: item.y ?? 50 }),
  };
}
