import { categories } from '../../data/seed.js';
export const initialFilters = { q: '', category: '', date: '', status: '', sort: 'new' };
export function filterItems(items, type, f) {
  return items
    .filter(
      (i) =>
        !i.hidden &&
        (type === 'all' || i.type === type) &&
        (!f.q || `${i.title} ${i.place} ${i.color}`.toLowerCase().includes(f.q.toLowerCase())) &&
        (!f.category || i.category === f.category) &&
        (!f.date || i.date === f.date) &&
        (!f.status || i.status === f.status),
    )
    .sort((a, b) =>
      f.sort === 'old' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date),
    );
}
export default function ItemFilters({ filters, onChange }) {
  const change = (e) => onChange({ ...filters, [e.target.name]: e.target.value });
  return (
    <form className="filter-box" onSubmit={(e) => e.preventDefault()}>
      <label className="wide">
        검색어
        <input name="q" value={filters.q} onChange={change} placeholder="물품명, 색상, 장소" />
      </label>
      <label>
        종류
        <select name="category" value={filters.category} onChange={change}>
          <option value="">전체 종류</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label>
        발생 날짜
        <input type="date" name="date" value={filters.date} onChange={change} />
      </label>
      <label>
        상태
        <select name="status" value={filters.status} onChange={change}>
          <option value="">전체 상태</option>
          {['찾는 중', '보관 확인 대기', '보관 중', '반환 진행 중', '반환 완료', '찾기 완료'].map(
            (s) => (
              <option key={s}>{s}</option>
            ),
          )}
        </select>
      </label>
      <label>
        정렬
        <select name="sort" value={filters.sort} onChange={change}>
          <option value="new">최신순</option>
          <option value="old">오래된순</option>
        </select>
      </label>
      <button type="button" className="button secondary" onClick={() => onChange(initialFilters)}>
        초기화
      </button>
    </form>
  );
}
