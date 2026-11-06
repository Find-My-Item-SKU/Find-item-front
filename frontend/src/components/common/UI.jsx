import Icon from './Icon.jsx';
export function Heading({ tag, title, children }) {
  return (
    <div className="page-heading">
      <span className="eyebrow teal-text">{tag}</span>
      <h1>{title}</h1>
      <p>{children}</p>
    </div>
  );
}
export function Empty({ children = '아직 등록된 내용이 없어요.' }) {
  return (
    <div className="empty">
      <Icon name="box" size={36} />
      <h3>{children}</h3>
      <p>새로운 소식이 생기면 여기에 표시됩니다.</p>
    </div>
  );
}
export function Notice({ children }) {
  return <div className="notice">{children}</div>;
}
export function Field({ label, name, type = 'text', ...props }) {
  return (
    <label>
      {label}
      <input name={name} type={type} {...props} />
    </label>
  );
}
export function NeedLogin() {
  return (
    <div className="container narrow">
      <Heading title="로그인이 필요해요">
        등록과 신청을 계속하려면 사용자 프로필을 선택해 주세요.
      </Heading>
      <a className="button" href="#/login">
        로그인하기
      </a>
    </div>
  );
}
export function NotFound() {
  return (
    <div className="container">
      <Empty>페이지나 물품을 찾을 수 없어요.</Empty>
      <a className="button" href="#/">
        홈으로
      </a>
    </div>
  );
}
