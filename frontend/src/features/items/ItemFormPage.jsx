import { useState } from 'react';
import { useApp } from '../../app/AppContext.jsx';
import { navigate } from '../../app/router.js';
import { categories } from '../../data/seed.js';
import { Field, Heading, Notice, NeedLogin, NotFound } from '../../components/common/UI.jsx';
import { readPhoto } from './photo.js';
export default function ItemFormPage({ type, id }) {
  const { db, user, update, notify } = useApp();
  const old = db.items.find((i) => i.id === id);
  const [preview, setPreview] = useState(old?.image || '');
  const [busy, setBusy] = useState(false);
  if (!user) return <NeedLogin />;
  if (id && (!old || old.owner !== user.id)) return <NotFound />;
  type = old?.type || type;
  const today = new Date().toLocaleDateString('en-CA');
  async function submit(e) {
    e.preventDefault();
    const f = e.currentTarget;
    const values = Object.fromEntries(new FormData(f));
    setBusy(true);
    try {
      if (old && db.requests.some((r) => r.itemId === id))
        throw Error('반환 신청 이력이 있는 물품은 수정할 수 없어요.');
      if (values.date > today) throw Error('미래 날짜는 입력할 수 없어요.');
      const image = values.photo.size ? await readPhoto(values.photo) : old?.image;
      if (!old && !image) throw Error('공개용 사진을 선택해 주세요.');
      const item = {
        ...old,
        id: old?.id || crypto.randomUUID(),
        type,
        title: values.title.trim(),
        category: values.category,
        date: values.date,
        time: values.time,
        place: values.place.trim(),
        color: values.color.trim(),
        description: values.description.trim(),
        storage: values.storage,
        owner: user.id,
        image,
        sample: false,
        x: old?.x || 50,
        y: old?.y || 50,
        status: old?.status || (type === 'found' ? '보관 확인 대기' : '찾는 중'),
      };
      if (!item.title || !item.place || !item.description)
        throw Error('필수 내용을 입력해 주세요.');
      if (type === 'found' && !db.storages.some((s) => s.id === item.storage && s.available))
        throw Error('보관 가능한 장소를 선택해 주세요.');
      if (
        update((d) => {
          if (old) d.items = d.items.map((i) => (i.id === id ? item : i));
          else d.items.unshift(item);
        })
      ) {
        navigate('/item/' + item.id);
        notify('물품을 저장했어요.');
      }
    } catch (error) {
      notify(error.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="container narrow">
      <Heading title={`${type === 'lost' ? '분실물' : '습득물'} ${old ? '수정' : '등록'}`}>
        작은 정보 하나가 물건을 찾는 데 큰 도움이 돼요.
      </Heading>
      <form className="panel form" onSubmit={submit}>
        <h2>물품 정보</h2>
        <div className="form-grid">
          <Field label="물품명 *" name="title" required maxLength={80} defaultValue={old?.title} />
          <label>
            종류
            <select name="category" defaultValue={old?.category}>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <Field
            label="발생 날짜 *"
            name="date"
            type="date"
            required
            max={today}
            defaultValue={old?.date || today}
          />
          <Field
            label="발생 시간 *"
            name="time"
            type="time"
            required
            defaultValue={old?.time || '12:00'}
          />
          <Field
            label="발생 장소 (건물·층·상세 위치) *"
            name="place"
            placeholder="예: 기념관 1층 로비 소파"
            required
            maxLength={120}
            defaultValue={old?.place}
          />
          <Field label="색상 *" name="color" required maxLength={30} defaultValue={old?.color} />
        </div>
        <label>
          공개용 사진
          <input
            name="photo"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            required={!old}
            onChange={async (e) => {
              const input = e.currentTarget;
              try {
                setPreview(input.files[0] ? await readPhoto(input.files[0]) : old?.image || '');
              } catch (error) {
                input.value = '';
                notify(error.message);
              }
            }}
          />
        </label>
        <small>개인정보가 없는 JPG, PNG, WebP · 최대 1MB</small>
        {preview && (
          <div id="photo-preview">
            <img src={preview} alt="등록 사진 미리보기" />
          </div>
        )}
        {type === 'found' && (
          <>
            <label>
              비공개 검증 사진
              <input type="file" disabled />
            </label>
            <small>비공개 파일 저장 기능은 준비 중입니다.</small>
            <label>
              보관 장소
              <select name="storage" required defaultValue={old?.storage}>
                {db.storages
                  .filter((s) => s.available)
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
              </select>
            </label>
            <Notice>관리자가 보관을 확인하기 전까지 ‘보관 확인 대기’로 표시됩니다.</Notice>
          </>
        )}
        <label>
          특징 및 추가 설명 *
          <textarea
            name="description"
            required
            maxLength={1500}
            rows={5}
            defaultValue={old?.description}
          />
        </label>
        <div className="actions">
          <a className="button secondary" href="#/">
            취소
          </a>
          <button disabled={busy} className="button">
            {busy ? '저장 중…' : '저장하기'}
          </button>
        </div>
      </form>
    </div>
  );
}
