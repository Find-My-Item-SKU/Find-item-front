import test from 'node:test';
import assert from 'node:assert/strict';
import { seed, profiles, requestReturn, reviewRequest, load, save } from '../frontend/src/store.js';
const details = {
  date: '2026-11-04',
  place: '도서관',
  description: '케이스 안쪽에 작은 흠집이 있습니다.',
};
test('반환 신청 → 수동 승인 → 완료 시 물품과 신청 상태 동기화', () => {
  const d = seed();
  const r = requestReturn(d, '1', profiles[0], details);
  assert.equal(r.ai, '미연결');
  assert.equal(r.status, '관리자 검토 중');
  assert.equal(d.items[0].status, '보관 중');
  reviewRequest(d, r.id, '반환 승인');
  assert.equal(d.items[0].status, '반환 진행 중');
  reviewRequest(d, r.id, '반환 완료');
  assert.equal(d.items[0].status, '반환 완료');
  assert.equal(r.status, '반환 완료');
});
test('중복 신청, 본인 물품, 분실물, 비로그인 신청 제한', () => {
  const d = seed();
  requestReturn(d, '1', profiles[0], details);
  assert.throws(() => requestReturn(d, '1', profiles[0], details), /이미/);
  assert.throws(() => requestReturn(d, '1', { id: 'finder' }, details), /본인/);
  assert.throws(() => requestReturn(d, '2', profiles[0], details), /없는 물품/);
  assert.throws(() => requestReturn(d, '1', null, details), /프로필/);
});
test('보관 확인 전 승인 금지 및 승인 전 완료 금지', () => {
  const d = seed();
  const r = requestReturn(d, '4', profiles[0], details);
  assert.throws(() => reviewRequest(d, r.id, '반환 승인'), /보관 중/);
  assert.throws(() => reviewRequest(d, r.id, '반환 완료'), /승인 후/);
});
test('추가 정보 요청과 거절 처리', () => {
  const d = seed();
  const r = requestReturn(d, '1', profiles[0], details);
  reviewRequest(d, r.id, '추가 정보 필요');
  assert.equal(r.status, '추가 정보 필요');
  reviewRequest(d, r.id, '반환 거절');
  assert.throws(() => reviewRequest(d, r.id, '반환 승인'), /이미 처리/);
  assert.equal(d.items[0].status, '보관 중');
});
test('동일 물품 복수 승인 차단 및 다른 신청 완료 시 거절', () => {
  const d = seed();
  const a = requestReturn(d, '1', profiles[0], details);
  const b = requestReturn(d, '1', { id: 'other' }, details);
  reviewRequest(d, a.id, '반환 승인');
  assert.throws(() => reviewRequest(d, b.id, '반환 승인'));
  reviewRequest(d, a.id, '반환 완료');
  assert.equal(b.status, '반환 거절');
  assert.throws(() => requestReturn(d, '1', { id: 'third' }, details), /없는 물품/);
});
test('브라우저 저장 및 손상된 데이터 복구', () => {
  const mem = new Map();
  global.localStorage = { getItem: (k) => mem.get(k), setItem: (k, v) => mem.set(k, v) };
  const d = seed();
  d.profile = 'owner';
  save(d);
  assert.equal(load().profile, 'owner');
  mem.set('findit-ui-v1', 'invalid');
  assert.equal(load().items.length, 24);
});

test('일반 계정 통합 및 기존 사용자 작성 데이터 유지', () => {
  const d = seed();
  d.profile = 'finder';
  d.items.push({ id: 'custom', owner: 'finder', sample: false, type: 'found' });
  d.inquiries.push({ owner: 'finder' });
  d.requests.push({ userId: 'finder' });
  global.localStorage = { getItem: () => JSON.stringify(d) };
  const restored = load();
  assert.equal(profiles.filter((p) => p.role === 'user').length, 1);
  assert.equal(restored.profile, 'owner');
  assert.equal(restored.items.find((i) => i.id === 'custom').owner, 'owner');
  assert.equal(restored.items.find((i) => i.id === '1').owner, 'finder');
  assert.equal(restored.inquiries[0].owner, 'owner');
  assert.equal(restored.requests[0].userId, 'owner');
});

test('예시 물품 확장은 기존 수정 내용과 삭제 상태를 보존하고 한 번만 적용', () => {
  const data = seed();
  data.items = data.items.slice(0, 6);
  delete data.sampleVersion;
  data.items[0].title = '사용자가 수정한 제목';
  data.items.push({ id: 'my-item', title: '직접 등록', owner: 'owner' });
  let stored = JSON.stringify(data);
  global.localStorage = {
    getItem: () => stored,
    setItem: (_, value) => {
      stored = value;
    },
  };
  const expanded = load();
  assert.equal(expanded.items.length, 25);
  assert.equal(expanded.items[0].title, '사용자가 수정한 제목');
  assert.ok(expanded.items.some((i) => i.id === 'my-item'));
  assert.equal(load().items.length, 25);
  expanded.items = expanded.items.filter((i) => i.id !== 'campus-extra-01');
  save(expanded);
  assert.equal(load().items.length, 24);
  assert.ok(!load().items.some((i) => i.id === 'campus-extra-01'));
  assert.equal(seed().items.filter((i) => i.type === 'found').length, 12);
  assert.equal(seed().items.filter((i) => i.type === 'lost').length, 12);
});
