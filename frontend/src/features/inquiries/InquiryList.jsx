import { useApp } from '../../app/AppContext.jsx';
import { Empty, Notice } from '../../components/common/UI.jsx';
export default function InquiryList({ admin = false }) {
  const { db, user, update } = useApp();
  const rows = admin ? db.inquiries : db.inquiries.filter((i) => i.owner === user?.id);
  return rows.length ? (
    rows.map((i) => (
      <article key={i.id} className="panel request-card">
        <div className="section-head">
          <h3>{i.title}</h3>
          <span className="badge teal">{i.status}</span>
        </div>
        <p>{i.content}</p>
        {i.replies.map((r, n) => (
          <Notice key={n}>
            <strong>{r.admin ? '관리자' : '추가 질문'}</strong>
            {r.text}
          </Notice>
        ))}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const text = new FormData(form).get('text');
            if (
              update((d) => {
                const row = d.inquiries.find((x) => x.id === i.id);
                if (row.owner !== user.id && user.role !== 'admin')
                  throw Error('접근할 수 없어요.');
                row.replies.push({ text, admin: user.role === 'admin' });
                row.status = user.role === 'admin' ? '답변 완료' : '답변 대기';
              })
            )
              form.reset();
          }}
        >
          <label>
            {admin ? '답변' : '추가 질문'}
            <textarea name="text" required maxLength={1000} rows={2} />
          </label>
          <div className="actions">
            <button className="button secondary small">{admin ? '답변 등록' : '질문 추가'}</button>
            {admin && (
              <button
                type="button"
                className="text-button"
                onClick={() =>
                  update((d) => {
                    if (user.role !== 'admin') throw Error('관리자 계정이 필요합니다.');
                    d.inquiries.find((x) => x.id === i.id).status = '완료';
                  })
                }
              >
                문의 완료
              </button>
            )}
          </div>
        </form>
      </article>
    ))
  ) : (
    <Empty>등록된 문의가 없어요.</Empty>
  );
}
