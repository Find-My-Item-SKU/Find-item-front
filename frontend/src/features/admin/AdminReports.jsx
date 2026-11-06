import { useApp } from '../../app/AppContext.jsx';
import { Empty } from '../../components/common/UI.jsx';
export default function AdminReports() {
  const { db, update } = useApp();
  return db.reports.length ? (
    db.reports.map((r) => (
      <div key={r.id} className="panel profile-bar">
        <div>
          <a href={'#/item/' + r.itemId}>{db.items.find((i) => i.id === r.itemId)?.title}</a>
          <p>
            {r.reason} · {r.done ? '검토 완료' : '접수'}
          </p>
        </div>
        {!r.done && (
          <button
            className="button secondary small"
            onClick={() =>
              update((d) => {
                d.reports.find((x) => x.id === r.id).done = true;
              })
            }
          >
            검토 완료
          </button>
        )}
      </div>
    ))
  ) : (
    <Empty>접수된 신고가 없어요.</Empty>
  );
}
