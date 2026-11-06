import test from 'node:test';
import assert from 'node:assert/strict';
import { seed } from '../frontend/src/data/seed.js';
import {
  refineExampleLocation,
  campusPosition,
  campusBuildings,
} from '../frontend/src/data/campusLocations.js';
test('예시 위치는 층과 상세 장소를 포함하고 같은 건물의 마커는 같은 좌표를 사용', () => {
  for (const item of seed().items) {
    assert.ok(!item.place.includes('인근'));
    if (!item.place.includes('운동장')) assert.match(item.place, /[123]층/);
    const point = campusPosition(item);
    assert.deepEqual({ x: point.x, y: point.y }, campusBuildings[point.building]);
  }
});
test('이전 예시 위치만 갱신하고 사용자 입력 위치와 좌표는 유지', () => {
  const old = {
    id: '6',
    place: '성결대학교 기념관 인근',
    description: '기념관 인근에서 발견한 물건입니다.',
  };
  const updated = refineExampleLocation(old);
  assert.equal(updated.place, '기념관 1층 로비 소파');
  assert.ok(!updated.description.includes('인근'));
  assert.deepEqual(refineExampleLocation(updated), updated);
  const custom = { ...old, sample: false, x: 20, y: 30 };
  assert.deepEqual(refineExampleLocation(custom), custom);
});
