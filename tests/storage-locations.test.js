import test from 'node:test';
import assert from 'node:assert/strict';
import { seed } from '../frontend/src/data/seed.js';
import { migrateStorageLocations } from '../frontend/src/data/storageLocations.js';
test('건물별 보관소 하나씩 제공하고 운동장은 제외', () => {
  const { storages, items } = seed();
  assert.equal(storages.length, 9);
  assert.equal(new Set(storages.map((s) => s.building)).size, 9);
  assert.ok(!storages.some((s) => s.building === '운동장'));
  for (const item of items.filter((i) => i.storage))
    assert.ok(storages.some((s) => s.id === item.storage));
});
test('보관소 확장 후 기존 물품 연결과 운영 중지 상태 유지', () => {
  const data = {
    storages: [
      { id: 's1', available: false },
      { id: 's2', available: true },
      { id: 's3', available: false },
    ],
    items: [{ storage: 's1' }],
  };
  migrateStorageLocations(data);
  assert.equal(data.storages.length, 9);
  assert.equal(data.storages.find((s) => s.id === 's1').available, false);
  assert.equal(data.items[0].storage, 's1');
  data.storages.find((s) => s.id === 's4').available = false;
  migrateStorageLocations(data);
  assert.equal(data.storages.find((s) => s.id === 's4').available, false);
  assert.equal(data.storages.length, 9);
});

test('이전 보관소 좌표를 보정해도 운영 상태와 이름은 유지', async () => {
  const { storagePosition } = await import('../frontend/src/data/storageLocations.js');
  const data = {
    storageVersion: 2,
    storages: [{ id: 's8', name: '내 보관소', available: false, x: 93, y: 71.5 }],
  };
  migrateStorageLocations(data);
  assert.equal(data.storageVersion, 3);
  assert.equal(data.storages[0].name, '내 보관소');
  assert.equal(data.storages[0].available, false);
  assert.deepEqual({ x: data.storages[0].x, y: data.storages[0].y }, storagePosition({ id: 's8' }));
  assert.notEqual(data.storages[0].y, 71.5);
});
