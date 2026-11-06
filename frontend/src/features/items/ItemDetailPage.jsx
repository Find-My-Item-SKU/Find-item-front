import { itemPhotos } from '../../data/itemPhotos.js';
import { useApp } from '../../app/AppContext.jsx';
import { navigate } from '../../app/router.js';
import { profiles } from '../../data/seed.js';
import { NotFound, Notice } from '../../components/common/UI.jsx';
import { ItemImage, ItemBadge } from './ItemCard.jsx';
export default function ItemDetailPage({ id }) {
  const { db, user, update, notify } = useApp();
  const item = db.items.find((i) => i.id === id);
  if (!item || (item.hidden && user?.role !== 'admin')) return <NotFound />;
  const own = item.owner === user?.id;
  function remove() {
    if (db.requests.some((r) => r.itemId === id))
      return notify('반환 신청 이력이 있는 물품은 삭제할 수 없어요.');
    if (
      confirm('게시글을 삭제할까요?') &&
      update((d) => {
        d.items = d.items.filter((i) => i.id !== id);
      })
    )
      navigate('/my');
  }
  function report() {
    if (!user) return navigate('/login');
    const reason = prompt('신고 사유: 개인정보 노출 / 허위 게시글 / 부적절한 내용 / 기타');
    if (
      reason?.trim() &&
      update((d) =>
        d.reports.push({
          id: crypto.randomUUID(),
          itemId: id,
          owner: user.id,
          reason: reason.slice(0, 300),
        }),
      )
    )
      notify('신고가 접수됐어요.');
  }
  return (
    <div className="container">
      <a className="back" href={'#/items/' + item.type}>
        ← 목록으로
      </a>
      <div className="detail-grid">
        <div className="detail-image">
          <ItemImage item={item} />
        </div>
        <div>
          <ItemBadge item={item} />
          <span className="status">{item.status}</span>
          <h1>{item.title}</h1>
          <p className="muted">
            {item.category} · {item.color}
          </p>
          <dl>
            <dt>발생 일시</dt>
            <dd>
              {item.date} {item.time}
            </dd>
            <dt>발생 장소</dt>
            <dd>{item.place}</dd>
            <dt>등록자</dt>
            <dd>{profiles.find((p) => p.id === item.owner)?.name || '다른 학생'}</dd>
          </dl>
          <p className="description">{item.description}</p>
          {!item.image && itemPhotos[item.id] && (
            <p className="muted">
              예시 사진 ·{' '}
              <a href={itemPhotos[item.id].source} target="_blank" rel="noreferrer">
                {itemPhotos[item.id].author} / Unsplash
              </a>
            </p>
          )}
          {item.type === 'found' && (
            <>
              <Notice>정확한 보관 위치는 반환 승인 후 신청 내역에서 안내해요.</Notice>
              {!own && !['반환 완료', '기관 인계'].includes(item.status) && (
                <a className="button full" href={'#/request/' + id}>
                  내 물건인 것 같아요 · 반환 신청
                </a>
              )}
            </>
          )}
          <div className="actions">
            {own ? (
              <>
                <a className="button secondary" href={'#/edit/' + id}>
                  게시글 수정
                </a>
                <button className="text-button danger" onClick={remove}>
                  삭제
                </button>
                {item.type === 'lost' && item.status === '찾는 중' && (
                  <button
                    className="button secondary"
                    onClick={() =>
                      update((d) => {
                        d.items.find((i) => i.id === id).status = '찾기 완료';
                      })
                    }
                  >
                    찾기 완료
                  </button>
                )}
              </>
            ) : (
              <button className="text-button" onClick={report}>
                게시글 신고
              </button>
            )}
            <a href="#/inquiries">관리자 문의</a>
          </div>
        </div>
      </div>
    </div>
  );
}
