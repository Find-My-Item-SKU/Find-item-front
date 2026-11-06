import GoogleLogo from './GoogleLogo.jsx';
import { useApp } from '../../app/AppContext.jsx';
import './social-login.css';

const providers = [
  { id: 'google', name: 'Google', mark: <GoogleLogo /> },
  { id: 'naver', name: '네이버', mark: 'N' },
  { id: 'kakao', name: '카카오', mark: null },
];

// UI only: no OAuth redirect, credential collection, or profile changes.
export default function SocialLoginButtons() {
  const { notify } = useApp();
  return (
    <section className="social-login" aria-label="소셜 로그인">
      <div className="social-login-divider">
        <span>간편하게 시작하기</span>
      </div>
      <div className="social-login-buttons">
        {providers.map(({ id, name, mark }) => (
          <button
            key={id}
            type="button"
            className={`social-login-button social-login-${id}`}
            onClick={() => notify(`${name} 로그인은 연동 준비 중입니다.`)}
          >
            <span className="social-login-mark" aria-hidden="true">
              {mark || (
                <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
                  <path d="M12 3C6.5 3 2 6.5 2 10.8c0 2.8 1.9 5.3 4.8 6.7L5.6 22l5.3-3.4H12c5.5 0 10-3.5 10-7.8S17.5 3 12 3Z" />
                </svg>
              )}
            </span>
            <span>{name}로 로그인</span>
          </button>
        ))}
      </div>
    </section>
  );
}
