import { useApp } from '../../app/AppContext.jsx';
import { navigate } from '../../app/router.js';
import { requestReturn } from './returnRules.js';
import { Heading, Field, Notice, NeedLogin, NotFound } from '../../components/common/UI.jsx';
export default function ReturnRequestPage({ id }) {
  const { db, user, update, notify } = useApp();
  if (!user) return <NeedLogin />;
  const item = db.items.find((i) => i.id === id);
  if (!item) return <NotFound />;
  return (
    <div className="container narrow">
      <Heading title="반환 신청">나만 알 수 있는 물건의 특징을 알려주세요.</Heading>
      <Notice>AI 분석은 아직 연결되지 않았습니다. 관리자 수동 검토로 접수됩니다.</Notice>
      <form
        className="panel form"
        onSubmit={(e) => {
          e.preventDefault();
          const data = Object.fromEntries(new FormData(e.currentTarget));
          if (data.description.trim().length < 10)
            return notify('고유한 특징을 10자 이상 입력해 주세요.');
          if (update((d) => requestReturn(d, id, user, data))) {
            navigate('/my');
            notify('반환 신청이 접수됐어요.');
          }
        }}
      >
        <h2>{item.title}</h2>
        <Field
          label="분실 날짜 *"
          name="date"
          type="date"
          max={new Date().toLocaleDateString('en-CA')}
          required
        />
        <Field label="분실 장소 *" name="place" required maxLength={120} />
        <label>
          물품의 고유한 특징 *
          <textarea name="description" required minLength={10} maxLength={1500} rows={5} />
        </label>
        <label>
          추가 설명
          <textarea name="extra" maxLength={1000} rows={3} />
        </label>
        <button className="button">반환 신청 접수하기</button>
      </form>
    </div>
  );
}
