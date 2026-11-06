export function requestReturn(data, itemId, user, details) {
  const item = data.items.find((i) => i.id === itemId);
  if (!user) throw Error('사용자 프로필을 먼저 선택해 주세요.');
  if (!item || item.type !== 'found' || ['반환 완료', '기관 인계'].includes(item.status))
    throw Error('반환을 신청할 수 없는 물품입니다.');
  if (item.owner === user.id) throw Error('본인이 등록한 물품에는 신청할 수 없습니다.');
  if (data.requests.some((r) => r.itemId === itemId && r.userId === user.id))
    throw Error('이미 반환 신청을 접수한 물품입니다.');
  const request = {
    ...details,
    id: crypto.randomUUID(),
    itemId,
    userId: user.id,
    status: '관리자 검토 중',
    ai: '미연결',
    history: ['반환 신청 접수 · AI 미연결로 수동 검토'],
  };
  data.requests.push(request);
  return request;
}
export function reviewRequest(data, id, status) {
  const r = data.requests.find((r) => r.id === id);
  if (!r) throw Error('신청을 찾을 수 없습니다.');
  const i = data.items.find((i) => i.id === r.itemId);
  if (['반환 완료', '반환 거절'].includes(r.status)) throw Error('이미 처리된 신청입니다.');
  if (status === '반환 승인') {
    if (i.status !== '보관 중') throw Error('보관 중인 물품만 승인할 수 있습니다.');
    if (
      data.requests.some(
        (o) => o.itemId === i.id && o.id !== id && ['반환 승인', '반환 완료'].includes(o.status),
      )
    )
      throw Error('이미 승인된 신청이 있습니다.');
    i.status = '반환 진행 중';
  } else if (status === '반환 완료') {
    if (r.status !== '반환 승인') throw Error('승인 후에 반환을 완료해 주세요.');
    i.status = '반환 완료';
    data.requests
      .filter(
        (o) => o.itemId === i.id && o.id !== id && !['반환 완료', '반환 거절'].includes(o.status),
      )
      .forEach((o) => {
        o.status = '반환 거절';
        o.history.push('다른 신청자에게 반환 완료');
      });
  } else if (r.status === '반환 승인') {
    throw Error('승인된 신청은 반환 완료로 처리해 주세요.');
  }
  r.status = status;
  r.history.push(`${new Date().toLocaleString('ko-KR')} · ${status}`);
}
