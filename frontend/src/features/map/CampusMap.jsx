import { storagePosition } from '../../data/storageLocations.js';
import { campusPosition } from '../../data/campusLocations.js';
import { useEffect, useRef, useState } from 'react';
import { useApp } from '../../app/AppContext.jsx';
import Icon from '../../components/common/Icon.jsx';
import MapItemPopup from './MapItemPopup.jsx';
import './campus-map.css';

const MAP_REVISION = '2026-11-06-campus';
export default function CampusMap({ rows }) {
  const { db, update, notify } = useApp();
  const [zoom, setZoom] = useState(1);
  const [selected, setSelected] = useState(null);
  const groups = Object.values(
    rows.reduce((result, item) => {
      const point = campusPosition(item);
      const key = point.building || item.id;
      if (!result[key]) result[key] = { key, point, items: [] };
      result[key].items.push(item);
      return result;
    }, {}),
  );
  const [status, setStatus] = useState('loading');
  const fileInput = useRef(null);
  const source =
    db.campusMapRevision === MAP_REVISION && db.campusMapImage
      ? db.campusMapImage
      : '/images/sungkyul-campus.png';
  useEffect(() => {
    let active = true;
    setStatus('loading');
    const image = new Image();
    image.onload = () => {
      if (active) setStatus('ready');
    };
    image.onerror = () => {
      if (active) setStatus('missing');
    };
    image.src = source;
    return () => {
      active = false;
    };
  }, [source]);
  async function upload(event) {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    if (
      !['image/png', 'image/jpeg', 'image/webp'].includes(file.type) ||
      file.size > 3 * 1024 * 1024
    ) {
      notify('3MB 이하의 PNG, JPG, WebP 지도 파일을 선택해 주세요.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const ratio = image.naturalWidth / image.naturalHeight;
        if (Math.abs(ratio - 1548 / 1212) > 0.04) {
          notify('마커 위치를 맞추려면 보내주신 지도와 같은 비율의 원본 파일을 선택해 주세요.');
          return;
        }
        if (
          update((d) => {
            d.campusMapImage = reader.result;
            d.campusMapRevision = MAP_REVISION;
          })
        ) {
          setStatus('ready');
          notify('학교 지도를 적용했어요.');
        }
      };
      image.onerror = () => notify('이미지를 열 수 없습니다. 다른 지도 파일을 선택해 주세요.');
      image.src = reader.result;
    };
    reader.onerror = () => notify('지도 파일을 읽을 수 없어요.');
    reader.readAsDataURL(file);
  }
  const hasMap = status === 'ready';
  return (
    <section className="school-map-panel" aria-label="성결대학교 지도">
      <div className="school-map-toolbar">
        <strong>성결대학교</strong>
        <div className="actions">
          <button
            type="button"
            className="button secondary small"
            onClick={() => setZoom(Math.max(1, zoom - 0.25))}
            disabled={!hasMap || zoom === 1}
            aria-label="지도 축소"
          >
            −
          </button>
          <span>{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            className="button secondary small"
            onClick={() => setZoom(Math.min(2, zoom + 0.25))}
            disabled={!hasMap || zoom === 2}
            aria-label="지도 확대"
          >
            ＋
          </button>
        </div>
      </div>
      <div className="school-map-scroll">
        {hasMap ? (
          <div className="school-map-canvas" style={{ width: `${zoom * 100}%` }}>
            <img
              className="school-map-image"
              src={source}
              alt="성결대학교 캠퍼스 지도"
              onError={() => setStatus('missing')}
            />
            {db.storages.map((storage) => {
              const position = storagePosition(storage);
              if (!Number.isFinite(position.x) || !Number.isFinite(position.y)) return null;
              const point = [position.x, position.y];
              return (
                <a
                  key={storage.id}
                  className="school-marker storage"
                  style={{ left: point[0] + '%', top: point[1] + '%' }}
                  href="#/storage"
                  aria-label={storage.name + ' · 가상 보관 장소'}
                >
                  <Icon name="box" size={18} />
                  <span>
                    {storage.name}
                    <small>지정 사물함 / 학과사무실</small>
                  </span>
                </a>
              );
            })}
            {groups.map(({ key, point, items }) => {
              const mixed = items.some((i) => i.type !== items[0].type);
              const storage = db.storages.find((entry) => entry.building === point.building);
              const anchor = storage ? storagePosition(storage) : point;
              return (
                <div
                  key={key}
                  className={`school-marker-group${storage ? ' beside-storage' : ''}`}
                  style={{
                    left: anchor.x + '%',
                    top: anchor.y + '%',
                    zIndex: selected === key ? 20 : 3,
                  }}
                >
                  <button
                    type="button"
                    className={`school-marker ${mixed ? 'mixed' : items[0].type}`}
                    aria-label={`${point.building || point.name} 물품 ${items.length}개`}
                    aria-expanded={selected === key}
                    onClick={() => setSelected(selected === key ? null : key)}
                  >
                    <Icon name="pin" size={18} />
                    {items.length > 1 && <b>{items.length}</b>}
                  </button>
                  {selected === key && (
                    <MapItemPopup>
                      <div className="building-items-heading">
                        <strong>{point.building || '등록 위치'}</strong>
                        <button
                          type="button"
                          onClick={() => setSelected(null)}
                          aria-label="물품 목록 닫기"
                        >
                          ×
                        </button>
                      </div>
                      {items.map((item) => (
                        <a key={item.id} href={'#/item/' + item.id}>
                          <span className={`badge ${item.type === 'lost' ? 'red' : 'teal'}`}>
                            {item.type === 'lost' ? '분실물' : '습득물'}
                          </span>
                          <strong>{item.title}</strong>
                          <small>{item.place}</small>
                        </a>
                      ))}
                    </MapItemPopup>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="school-map-empty">
            <Icon name="pin" size={40} />
            <h3>
              {status === 'loading'
                ? '지도를 확인하고 있어요…'
                : '학교 지도 파일이 아직 등록되지 않았어요'}
            </h3>
            <p>
              채팅에 올린 성결대학교 지도 PNG 또는 JPG 파일을 선택해 주세요.
              <br />
              선택하면 이 지도 위에 물품 마커가 표시되고, 새로고침 후에도 유지됩니다.
            </p>
            <button className="button" type="button" onClick={() => fileInput.current?.click()}>
              학교 지도 파일 선택
            </button>
          </div>
        )}
      </div>
      <div className="school-map-bottom">
        <div className="map-legend">
          <span>🔴 분실물</span>
          <span>🔵 습득물</span>
          <span>🟢 보관 장소</span>
          <span>🟣 분실·습득 함께</span>
        </div>
        <label className="map-upload">
          지도 이미지 {hasMap ? '변경' : '추가'}
          <input
            ref={fileInput}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={upload}
          />
        </label>
      </div>
      <p className="map-caption">
        마커는 건물 위치를 표시합니다. 클릭하면 층과 상세 장소를 확인할 수 있습니다. 예시 게시글의
        실내 위치는 가상 정보입니다.
      </p>
    </section>
  );
}
