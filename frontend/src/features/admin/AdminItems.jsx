import { useApp } from '../../app/AppContext.jsx';
export default function AdminItems() {
  const { db, update } = useApp();
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>물품</th>
            <th>상태</th>
            <th>보관 및 게시 관리</th>
          </tr>
        </thead>
        <tbody>
          {db.items.map((i) => (
            <tr key={i.id}>
              <td>
                <a href={'#/item/' + i.id}>{i.title}</a>
              </td>
              <td>{i.status}</td>
              <td>
                {i.status === '보관 확인 대기' && (
                  <button
                    className="button small"
                    onClick={() =>
                      update((d) => {
                        d.items.find((x) => x.id === i.id).status = '보관 중';
                      })
                    }
                  >
                    보관 확인
                  </button>
                )}
                <button
                  className="button secondary small"
                  onClick={() =>
                    update((d) => {
                      const row = d.items.find((x) => x.id === i.id);
                      row.hidden = !row.hidden;
                    })
                  }
                >
                  {i.hidden ? '공개' : '숨김'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
