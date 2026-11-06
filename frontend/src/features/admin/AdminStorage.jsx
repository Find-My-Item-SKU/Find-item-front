import { useApp } from '../../app/AppContext.jsx';
export default function AdminStorage() {
  const { db, update } = useApp();
  return db.storages.map((s) => (
    <div key={s.id} className="panel profile-bar">
      <div>
        <strong>{s.name}</strong>
        <span>{s.hours}</span>
      </div>
      <button
        className="button secondary small"
        onClick={() =>
          update((d) => {
            const row = d.storages.find((x) => x.id === s.id);
            row.available = !row.available;
          })
        }
      >
        {s.available ? '보관 중지하기' : '보관 재개하기'}
      </button>
    </div>
  ));
}
