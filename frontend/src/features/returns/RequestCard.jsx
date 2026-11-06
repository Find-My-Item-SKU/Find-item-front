import { useApp } from '../../app/AppContext.jsx';
import { Notice } from '../../components/common/UI.jsx';
import { reviewRequest } from './returnRules.js';
export default function RequestCard({ request: r, admin = false }) {
  const { db, user, update } = useApp();
  const item = db.items.find((i) => i.id === r.itemId);
  const storage = db.storages.find((s) => s.id === item?.storage);
  const actions =
    r.status === '반환 승인'
      ? ['반환 완료']
      : ['반환 완료', '반환 거절'].includes(r.status)
        ? []
        : ['추가 정보 필요', '반환 승인', '반환 거절'];
  return (
    <article className="panel request-card">
      <div className="section-head">
        <h3>
          <a href={'#/item/' + r.itemId}>{item?.title || '삭제된 물품'}</a>
        </h3>
        <span className="badge teal">{r.status}</span>
      </div>
      <p>{r.description}</p>
      <Notice>AI 검증: 미연결 · 분석 결과 없음 · 관리자 수동 검토</Notice>
      {r.status === '추가 정보 필요' && !admin && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const text = new FormData(e.currentTarget).get('description');
            update((d) => {
              const req = d.requests.find((x) => x.id === r.id);
              if (req.userId !== user.id) throw Error('접근할 수 없어요.');
              req.description += '\n추가 정보: ' + text;
              req.status = '관리자 검토 중';
              req.history.push('신청자가 추가 정보를 제출했습니다.');
            });
          }}
        >
          <label>
            추가 소유 정보
            <textarea name="description" minLength={10} maxLength={1000} required />
          </label>
          <button className="button small">추가 정보 제출</button>
        </form>
      )}
      {!admin && r.userId === user?.id && ['반환 승인', '반환 완료'].includes(r.status) && (
        <div className="approved">
          <strong>
            ✓ {r.status === '반환 완료' ? '반환이 완료되었습니다.' : '수령 장소를 확인해 주세요.'}
          </strong>
          <p>
            {storage?.name} · {storage?.address}
          </p>
          <p>{storage?.hours} · 안내 데스크에서 신청 내역을 보여주세요.</p>
        </div>
      )}
      <details>
        <summary>처리 이력</summary>
        {r.history.map((h, i) => (
          <p key={i}>{h}</p>
        ))}
      </details>
      {admin && (
        <div className="actions">
          {actions.map((status) => (
            <button
              key={status}
              className={'button small ' + (status === '반환 승인' ? '' : 'secondary')}
              onClick={() =>
                update((d) => {
                  if (user?.role !== 'admin') throw Error('관리자 계정이 필요합니다.');
                  reviewRequest(d, r.id, status);
                })
              }
            >
              {status}
            </button>
          ))}
        </div>
      )}
    </article>
  );
}
