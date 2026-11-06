import { useState } from 'react';
import { useApp } from '../../app/AppContext.jsx';
import { categories } from '../../data/seed.js';
import Icon from '../../components/common/Icon.jsx';
import { Empty } from '../../components/common/UI.jsx';
import ItemCard from '../items/ItemCard.jsx';
export default function DashboardPage() {
  const { db } = useApp();
  const [type, setType] = useState('all');
  const visible = db.items.filter((i) => !i.hidden);
  const items = visible.filter((i) => type === 'all' || i.type === type);
  const metrics = [
    [
      '등록된 분실물',
      visible.filter((i) => i.type === 'lost').length,
      'search',
      'violet',
      '주인의 소식을 기다리고 있어요',
      '/items/lost',
    ],
    [
      '등록된 습득물',
      visible.filter((i) => i.type === 'found').length,
      'box',
      'amber',
      '캠퍼스에서 발견한 물건이에요',
      '/items/found',
    ],
    [
      '보관 중인 물품',
      visible.filter((i) => i.status === '보관 중').length,
      'shield',
      'mint',
      '지정 장소에서 보관하고 있어요',
      '/storage',
    ],
    [
      '반환 완료',
      visible.filter((i) => ['반환 완료', '찾기 완료'].includes(i.status)).length,
      'clock',
      'rose',
      '소중한 일상으로 돌아갔어요',
      '/items/all',
    ],
  ];
  return (
    <div className="dashboard-home">
      <div className="dashboard-heading">
        <div>
          <h1>캠퍼스 대시보드</h1>
          <p>오늘도 소중한 물건이 주인을 만날 수 있도록.</p>
        </div>
        <a className="button" href="#/register/found">
          <Icon name="plus" size={18} />
          습득물 등록
        </a>
      </div>
      <section className="overview-cards" aria-label="물품 현황">
        {metrics.map(([label, count, name, color, note, href]) => (
          <a key={label} className="overview-card" href={'#' + href}>
            <div>
              <p>{label}</p>
              <strong>
                {count}
                <small>개</small>
              </strong>
            </div>
            <span className={'metric-icon ' + color}>
              <Icon name={name} size={29} />
            </span>
            <span className="metric-note">
              <span className={'metric-note-dot ' + color} />
              {note}
            </span>
          </a>
        ))}
      </section>
      <section className="welcome-banner">
        <div>
          <span className="welcome-kicker">CAMPUS LOST & FOUND</span>
          <h2>
            잃어버린 물건을
            <br />
            함께 찾아요.
          </h2>
          <p>분실물과 습득물을 등록하고 지도에서 확인해 보세요.</p>
          <div className="actions">
            <a className="button" href="#/register/lost">
              <Icon size={17} />
              분실물 등록하기
            </a>
            <a className="banner-map" href="#/map">
              내 주변 물건 찾기 <Icon name="arrow" size={17} />
            </a>
          </div>
        </div>
        <div className="welcome-illustration" aria-hidden="true">
          <div className="banner-circle" />
          <div className="banner-item first">
            <img className="item-art" src="/images/wallet.svg" alt="" />
          </div>
          <div className="banner-item second">
            <img className="item-art" src="/images/earbuds.svg" alt="" />
          </div>
          <span className="reunion-note">
            <Icon name="shield" size={17} />
            안전하게, 다시 주인에게
          </span>
        </div>
      </section>
      <section className="dashboard-content-grid">
        <div className="dashboard-recent panel">
          <div className="section-head">
            <div>
              <h2>최근 등록된 물품</h2>
              <p>캠퍼스의 새로운 분실·습득 소식</p>
            </div>
            <a className="more" href="#/items/all">
              전체 보기 →
            </a>
          </div>
          <div className="tabs">
            {[
              ['all', '전체'],
              ['found', '습득물'],
              ['lost', '분실물'],
            ].map(([key, label]) => (
              <button
                key={key}
                className={type === key ? 'selected' : ''}
                onClick={() => setType(key)}
              >
                {label}
              </button>
            ))}
            <span>{items.length}개의 물품</span>
          </div>
          <div className="cards">
            {items.length ? (
              items.slice(0, 6).map((i) => <ItemCard key={i.id} item={i} />)
            ) : (
              <Empty />
            )}
          </div>
        </div>
        <aside className="dashboard-widgets">
          <section className="panel category-widget">
            <div className="section-head">
              <h2>종류별 찾아보기</h2>
              <Icon name="box" />
            </div>
            <p className="widget-caption">찾고 있는 물건을 선택하세요.</p>
            {categories.map((c, n) => (
              <a key={c} href={'#/items/all?category=' + encodeURIComponent(c)}>
                <span className={'category-symbol c' + (n % 4)}>
                  <Icon name="box" size={17} />
                </span>
                <span>{c}</span>
                <strong>{visible.filter((i) => i.category === c).length}</strong>
                <Icon name="arrow" size={14} />
              </a>
            ))}
          </section>
          <section className="panel return-widget">
            <span className="metric-icon mint">
              <Icon name="shield" size={26} />
            </span>
            <h2>안심하고 맡기세요</h2>
            <p>물건을 주웠다면 가까운 보관 장소에 맡겨주세요. 반환은 관리자와 함께해요.</p>
            <a className="button secondary full" href="#/storage">
              보관 장소 확인 →
            </a>
          </section>
        </aside>
      </section>
    </div>
  );
}
