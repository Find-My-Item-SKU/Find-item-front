import { useState } from 'react';
import { useApp } from '../../app/AppContext.jsx';
import { Heading, Empty } from '../../components/common/UI.jsx';
import ItemCard from './ItemCard.jsx';
import ItemFilters, { initialFilters, filterItems } from './ItemFilters.jsx';
export default function ItemListPage({ type, params }) {
  const { db } = useApp();
  const [filters, setFilters] = useState({
    ...initialFilters,
    q: params.get('q') || '',
    category: params.get('category') || '',
  });
  const rows = filterItems(db.items, type, filters);
  return (
    <div className="container">
      <Heading
        tag="CAMPUS COMMUNITY"
        title={
          type === 'lost' ? '분실물 찾기' : type === 'found' ? '습득물 찾기' : '모든 물품 찾기'
        }
      >
        작은 단서로 소중한 물건을 찾아보세요.
      </Heading>
      <ItemFilters filters={filters} onChange={setFilters} />
      <div className="section-head">
        <p>
          검색 결과 <strong>{rows.length}</strong>개
        </p>
        <a href="#/map">지도에서 보기 →</a>
      </div>
      <div className="cards">
        {rows.length ? (
          rows.map((i) => <ItemCard key={i.id} item={i} />)
        ) : (
          <Empty>검색 결과가 없어요.</Empty>
        )}
      </div>
    </div>
  );
}
