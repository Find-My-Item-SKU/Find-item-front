import { useState } from 'react';
import { useApp } from '../../app/AppContext.jsx';
import { Heading, Empty } from '../../components/common/UI.jsx';
import RequestCard from '../returns/RequestCard.jsx';
import InquiryList from '../inquiries/InquiryList.jsx';
import AdminItems from './AdminItems.jsx';
import AdminStorage from './AdminStorage.jsx';
import AdminReports from './AdminReports.jsx';
export default function AdminPage() {
  const { db, user } = useApp();
  const [tab, setTab] = useState('requests');
  if (user?.role !== 'admin')
    return (
      <div className="container narrow">
        <Heading title="관리자 로그인이 필요합니다">
          별도의 관리자 계정으로 보관과 반환 업무를 관리해 주세요.
        </Heading>
        <a className="button" href="#/admin/login">
          관리자 로그인
        </a>
      </div>
    );
  const stats = [
    ['분실물', db.items.filter((i) => i.type === 'lost').length],
    ['습득물', db.items.filter((i) => i.type === 'found').length],
    ['보관 중', db.items.filter((i) => i.status === '보관 중').length],
    ['반환 신청', db.requests.length],
    ['검토 대기', db.requests.filter((r) => r.status === '관리자 검토 중').length],
    ['반환 완료', db.requests.filter((r) => r.status === '반환 완료').length],
  ];
  return (
    <div className="container">
      <Heading title="관리자 대시보드">물품 보관과 반환 진행 상황을 확인하세요.</Heading>
      <div className="stats">
        {stats.map(([label, count]) => (
          <div className="panel" key={label}>
            <span>{label}</span>
            <strong>
              {count}
              <small>건</small>
            </strong>
          </div>
        ))}
      </div>
      <div className="tabs">
        {[
          ['requests', '반환 신청'],
          ['items', '물품 관리'],
          ['storage', '보관 장소'],
          ['inquiries', '문의'],
          ['reports', '신고'],
        ].map(([key, label]) => (
          <button key={key} className={tab === key ? 'selected' : ''} onClick={() => setTab(key)}>
            {label}
          </button>
        ))}
      </div>
      {tab === 'requests' ? (
        db.requests.length ? (
          db.requests.map((r) => <RequestCard key={r.id} request={r} admin />)
        ) : (
          <Empty>검토할 반환 신청이 없어요.</Empty>
        )
      ) : tab === 'items' ? (
        <AdminItems />
      ) : tab === 'storage' ? (
        <AdminStorage />
      ) : tab === 'inquiries' ? (
        <InquiryList admin />
      ) : (
        <AdminReports />
      )}
    </div>
  );
}
