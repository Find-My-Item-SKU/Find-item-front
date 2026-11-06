import { useState } from 'react';
import { useApp } from '../../app/AppContext.jsx';
import { navigate } from '../../app/router.js';
import { seed } from '../../data/seed.js';
import Icon from '../common/Icon.jsx';
const community = [
  ['/', '대시보드', 'box'],
  ['/items/lost', '분실물 찾기', 'search'],
  ['/items/found', '습득물 찾기', 'box'],
  ['/map', '지도에서 찾기', 'pin'],
  ['/storage', '보관 장소', 'shield'],
];
export default function AppLayout({ path, children }) {
  const { user, update } = useApp();
  const [open, setOpen] = useState(false);
  const personal = [
    ['/my', '마이페이지', 'user'],
    ['/inquiries', '관리자 문의', 'clock'],
    ['/guide', '이용 안내', 'shield'],
    [
      user?.role === 'admin' ? '/admin' : '/admin/login',
      user?.role === 'admin' ? '관리자 대시보드' : '관리자 로그인',
      'box',
    ],
  ];
  const links = (rows) =>
    rows.map(([href, label, name]) => (
      <a
        key={href}
        className={path === href ? 'active' : ''}
        aria-current={path === href ? 'page' : undefined}
        href={'#' + href}
        onClick={() => setOpen(false)}
      >
        <Icon name={name} size={19} />
        <span>{label}</span>
      </a>
    ));
  return (
    <div className="dashboard-app">
      <aside id="sidebar" className={'sidebar ' + (open ? 'is-open' : '')}>
        <a className="brand" href="#/">
          <Icon size={25} />
          <span>
            내 물건을 찾아줘<small>CAMPUS LOST & FOUND</small>
          </span>
        </a>
        <span className="nav-label">캠퍼스 커뮤니티</span>
        <nav aria-label="주 메뉴">{links(community)}</nav>
        <div className="nav-divider" />
        <span className="nav-label">나의 활동</span>
        <nav aria-label="내 활동 메뉴">{links(personal)}</nav>
        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <Icon name="shield" size={25} />
            <strong>작은 관심, 반가운 재회</strong>
            <p>
              안전한 반환을 위한
              <br />
              이용 방법을 알아보세요.
            </p>
            <a href="#/guide">
              이용 가이드 <Icon name="arrow" size={15} />
            </a>
          </div>
          <button
            className="text-button"
            onClick={() => {
              if (confirm('직접 등록한 내용과 활동 내역을 초기화할까요?'))
                update((d) => Object.assign(d, seed()));
            }}
          >
            ↻ 저장 데이터 초기화
          </button>
        </div>
      </aside>
      <div className="dashboard-workspace">
        <header className="dashboard-topbar">
          <button
            className="menu-toggle"
            aria-label="메뉴 열기/닫기"
            aria-expanded={open}
            aria-controls="sidebar"
            onClick={() => setOpen(!open)}
          >
            ☰
          </button>
          <form
            className="topbar-search"
            onSubmit={(e) => {
              e.preventDefault();
              navigate(
                '/items/all?q=' + encodeURIComponent(new FormData(e.currentTarget).get('q')),
              );
            }}
          >
            <Icon size={18} />
            <input name="q" aria-label="전체 물품 검색" placeholder="어떤 물건을 찾고 있나요?" />
            <button aria-label="검색">
              <Icon name="arrow" size={17} />
            </button>
          </form>
          <span className="environment-tag">
            <span className="dot" /> 캠퍼스 커뮤니티
          </span>
          <a className="topbar-help" href="#/guide" aria-label="이용 안내">
            ?
          </a>
          <a className="account" href={user ? '#/my' : '#/login'}>
            <span className="avatar">{user?.name.slice(0, 1) || 'G'}</span>
            <span>
              {user?.name || '게스트'}
              <small>{user?.role === 'admin' ? '관리자' : user ? '일반 사용자' : '로그인'}</small>
            </span>
          </a>
        </header>
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <footer>
          <div className="footer-inner">
            <span>© 2026 내 물건을 찾아줘</span>
            <a href="#/inquiries">
              도움이 필요하신가요? <Icon name="arrow" size={14} />
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}
