import { useApp } from '../../app/AppContext.jsx';
import { navigate } from '../../app/router.js';
import { Heading, Empty, NeedLogin } from '../../components/common/UI.jsx';
import ItemCard from '../items/ItemCard.jsx';
import RequestCard from '../returns/RequestCard.jsx';
export default function MyPage() {
  const { db, user, update } = useApp();
  if (!user) return <NeedLogin />;
  const mine = db.items.filter((i) => i.owner === user.id);
  const requests = db.requests.filter((r) => r.userId === user.id);
  return (
    <div className="container">
      <Heading title="마이페이지">{user.name}님, 내 물건의 소식을 확인하세요.</Heading>
      <div className="panel profile-bar">
        <strong>
          {user.name} · {user.role === 'admin' ? '관리자' : '일반 사용자'}
        </strong>
        <div className="actions">
          <a className="button secondary" href="#/login">
            계정 전환
          </a>
          <button
            className="text-button"
            onClick={() => {
              if (
                update((d) => {
                  d.profile = null;
                })
              )
                navigate('/');
            }}
          >
            로그아웃
          </button>
        </div>
      </div>
      <h2>반환 신청 & AI 검증 상태</h2>
      {requests.length ? (
        requests.map((r) => <RequestCard key={r.id} request={r} />)
      ) : (
        <Empty>아직 반환 신청 내역이 없어요.</Empty>
      )}
      <div className="section-head">
        <h2>내가 등록한 물품</h2>
        <a href="#/register/lost">새 물품 등록 →</a>
      </div>
      <div className="cards">
        {mine.length ? mine.map((i) => <ItemCard key={i.id} item={i} />) : <Empty />}
      </div>
      <div className="help-banner">
        <h3>궁금한 점이 있나요?</h3>
        <a className="button secondary" href="#/inquiries">
          내 문의 확인하기
        </a>
      </div>
    </div>
  );
}
