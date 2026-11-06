// Pixel anchors checked against the supplied 1548 × 1212 campus map.
// Independent from item markers: no shared offsets or inferred building positions.
export const storageMapAnchors = {
  s1: [1350, 705],
  s2: [1040, 560],
  s3: [210, 180],
  s4: [550, 320],
  s5: [490, 690],
  s6: [585, 865],
  s7: [1155, 1010],
  s8: [1440, 875],
  s9: [1435, 1035],
};
export function storagePosition(storage) {
  const pixel = storageMapAnchors[storage.id];
  return pixel
    ? { x: (pixel[0] / 1548) * 100, y: (pixel[1] / 1212) * 100 }
    : { x: storage.x, y: storage.y };
}

// One collection point per campus building. Existing IDs preserve item associations.
const buildings = [
  ['s1', '학생회관'],
  ['s2', '공과대학'],
  ['s3', '유비쿼터스도서관'],
  ['s4', '재림관'],
  ['s5', '신학대학'],
  ['s6', '기념관'],
  ['s7', '중생관'],
  ['s8', '인문대학'],
  ['s9', '사범대학'],
];
export function createStorageLocations() {
  return buildings.map(([id, building]) => ({
    id,
    building,
    name: `${building} 보관소`,
    address: `${building} 지정 사물함 / 학과사무실`,
    description: '건물별 지정 보관 장소 · 층과 호실은 추후 확정',
    hours: '운영 시간 추후 안내',
    available: true,
    ...storagePosition({ id }),
  }));
}
export function migrateStorageLocations(data) {
  if (data.storageVersion >= 3) return data;
  if (data.storageVersion === 2) {
    data.storages = data.storages.map((storage) => ({ ...storage, ...storagePosition(storage) }));
    data.storageVersion = 3;
    return data;
  }
  const oldById = new Map(data.storages.map((storage) => [storage.id, storage]));
  const defaults = createStorageLocations();
  data.storages = defaults.map((storage) => ({
    ...storage,
    available: oldById.get(storage.id)?.available ?? storage.available,
  }));
  // Retain any independently added locations.
  const ids = new Set(defaults.map((storage) => storage.id));
  data.storages.push(...[...oldById.values()].filter((storage) => !ids.has(storage.id)));
  data.storageVersion = 3;
  return data;
}
