import { itemPhotos } from '../../data/itemPhotos.js';
import Icon from '../../components/common/Icon.jsx';
export function ItemImage({ item }) {
  return (
    <img
      src={item.image || itemPhotos[item.id]?.image || `/images/${item.art || 'bag'}.svg`}
      loading="lazy"
      onError={(e) => {
        if (e.currentTarget.dataset.fallback) return;
        e.currentTarget.dataset.fallback = 'true';
        e.currentTarget.src = `/images/${item.art || 'bag'}.svg`;
      }}
      alt={item.title}
    />
  );
}
export function ItemBadge({ item }) {
  return (
    <span className={'badge ' + (item.type === 'lost' ? 'red' : 'teal')}>
      {item.type === 'lost' ? '분실물' : '습득물'}
    </span>
  );
}
export default function ItemCard({ item }) {
  return (
    <a className="item-card" href={'#/item/' + item.id}>
      <div className={'card-image ' + (item.art || '')}>
        <ItemImage item={item} />
        <ItemBadge item={item} />
      </div>
      <div className="card-body">
        <div className="eyebrow">{item.category}</div>
        <h3>{item.title}</h3>
        <p>
          <Icon name="pin" size={14} />
          {item.place}
        </p>
        <div className="card-foot">
          <span>{item.date.replaceAll('-', '.')}</span>
          <span className="status">{item.status}</span>
        </div>
      </div>
    </a>
  );
}
