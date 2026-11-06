import { useApp } from '../../app/AppContext.jsx';
import Icon from '../../components/common/Icon.jsx';
import { Heading, Notice } from '../../components/common/UI.jsx';
export default function StoragePage() {
  const { db } = useApp();
  return (
    <div className="container">
      <Heading title="가까운 보관 장소">건물마다 하나의 지정 보관소를 운영하는 구성입니다.</Heading>
      <Notice>
        각 건물의 지정 사물함 또는 학과사무실을 이용하는 구성입니다. 실제 층·호실과 운영 시간은 추후
        확정됩니다.
      </Notice>
      <div className="storage-grid">
        {db.storages.map((s) => (
          <article key={s.id} className="panel storage-card">
            <div className="storage-icon">
              <Icon name="box" size={30} />
            </div>
            <span className={'badge ' + (s.available ? 'teal' : 'gray')}>
              {s.available ? '보관 가능' : '보관 일시 중지'}
            </span>
            <h2>{s.name}</h2>
            <p>
              <Icon name="pin" size={16} />
              {s.address}
            </p>
            <p>
              <Icon name="clock" size={16} />
              {s.hours}
            </p>
            <small>{s.description}</small>
            {s.available && (
              <a className="button secondary full" href="#/register/found">
                습득물 등록하기
              </a>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
