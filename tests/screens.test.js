import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { seed } from '../frontend/src/data/seed.js';
test('React 페이지 렌더링, 계정 분리, 승인 전 수령 정보 숨김', async () => {
  const server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false },
    appType: 'custom',
  });
  try {
    const { renderApp } = await server.ssrLoadModule('../tests/render-app.jsx');
    const data = seed();
    data.profile = 'owner';
    global.localStorage = { getItem: () => JSON.stringify(data) };
    for (const route of [
      '/',
      '/items/lost',
      '/items/found',
      '/items/all?q=이어폰',
      '/item/1',
      '/register/found',
      '/register/lost',
      '/edit/2',
      '/request/1',
      '/login',
      '/signup',
      '/admin/login',
      '/map',
      '/storage',
      '/my',
      '/admin',
      '/inquiries',
      '/guide',
      '/missing',
    ]) {
      global.location = { hash: '#' + route };
      const html = renderApp();
      assert.ok(html.includes('<main'), route);
      assert.ok(!html.includes('시연'), route);
    }
    global.location.hash = '#/login';
    assert.ok(renderApp().includes('일반 사용자로 계속'));
    assert.ok(!renderApp().includes('관리자 프로필로 계속'));
    global.location.hash = '#/admin/login';
    assert.ok(renderApp().includes('관리자 프로필로 계속'));
    global.location.hash = '#/item/1';
    assert.ok(!renderApp().includes('학생회관 지정 사물함 / 학과사무실'));
    global.location.hash = '#/admin';
    assert.ok(renderApp().includes('관리자 로그인이 필요합니다'));
    data.profile = 'admin';
    assert.ok(renderApp().includes('관리자 대시보드'));
    data.profile = 'owner';
    data.requests.push({
      id: 'r1',
      itemId: '1',
      userId: 'owner',
      status: '반환 승인',
      description: '특징 설명',
      history: [],
    });
    global.location.hash = '#/my';
    assert.ok(renderApp().includes('학생회관 지정 사물함 / 학과사무실'));
  } finally {
    await server.close();
  }
});
