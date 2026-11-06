import { migrateStorageLocations } from '../data/storageLocations.js';
import { refineExampleLocation } from '../data/campusLocations.js';
import { refreshExample } from '../data/itemPhotos.js';
import { additionalItems } from '../data/additionalItems.js';
import { seed } from '../data/seed.js';
const key = 'findit-ui-v1';
export function migrateProfiles(data) {
  if (data.profile === 'finder') data.profile = 'owner';
  // Preserve user-created content; seeded items remain another student's examples.
  data.items.forEach((i) => {
    if (i.owner === 'finder' && i.sample === false) i.owner = 'owner';
  });
  data.requests.forEach((r) => {
    if (r.userId === 'finder') r.userId = 'owner';
  });
  [...data.inquiries, ...data.reports].forEach((i) => {
    if (i.owner === 'finder') i.owner = 'owner';
  });
  return data;
}
export function expandExamples(data) {
  if ((data.sampleVersion || 1) >= 2) return data;
  const existing = new Set(data.items.map((item) => item.id));
  data.items.push(
    ...additionalItems.filter((item) => !existing.has(item.id)).map((item) => ({ ...item })),
  );
  data.sampleVersion = 2;
  // Save the version so deleted examples are not restored on every reload.
  try {
    save(data);
  } catch {
    /* Keep readable data if browser storage is full. */
  }
  return data;
}
function refreshExamples(data) {
  data.items = data.items.map(refreshExample).map(refineExampleLocation);
  return migrateStorageLocations(data);
}
export function load() {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value &&
      Array.isArray(value.items) &&
      Array.isArray(value.storages) &&
      Array.isArray(value.requests) &&
      Array.isArray(value.inquiries) &&
      Array.isArray(value.reports)
      ? refreshExamples(expandExamples(migrateProfiles(value)))
      : seed();
  } catch {
    return seed();
  }
}
export function save(data) {
  localStorage.setItem(key, JSON.stringify(data));
}
