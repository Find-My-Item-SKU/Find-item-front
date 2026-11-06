import CampusMap from './CampusMap.jsx';
import { useState } from 'react';
import { useApp } from '../../app/AppContext.jsx';
import { Heading, Notice, Empty } from '../../components/common/UI.jsx';
import { ItemImage, ItemBadge } from '../items/ItemCard.jsx';
import ItemFilters, { initialFilters, filterItems } from '../items/ItemFilters.jsx';
export default function MapPage() {
  const { db } = useApp();
  const [filters, setFilters] = useState(initialFilters);
  const rows = filterItems(db.items, 'all', filters);
  return (
    <div className="container">
      <Heading title="지도에서 찾기">물품의 발생 위치를 한눈에 확인해 보세요.</Heading>
      <ItemFilters filters={filters} onChange={setFilters} />
      <Notice>성결대학교 지도에서 물품을 확인하세요. 마커를 누르면 상세 정보로 이동합니다.</Notice>
      <div className="map-layout">
        <CampusMap rows={rows} />
        <div className="map-results">
          <h3>지도 속 물품 {rows.length}</h3>
          {rows.length ? (
            rows.map((i) => (
              <a key={i.id} className="mini-item" href={'#/item/' + i.id}>
                <div>
                  <ItemImage item={i} />
                </div>
                <span>
                  <ItemBadge item={i} />
                  <strong>{i.title}</strong>
                  <small>{i.place}</small>
                </span>
              </a>
            ))
          ) : (
            <Empty>검색 결과가 없어요.</Empty>
          )}
        </div>
      </div>
    </div>
  );
}
