import SocialLoginButtons from './SocialLoginButtons.jsx';
import { useApp } from '../../app/AppContext.jsx';
import { navigate } from '../../app/router.js';
import { profiles } from '../../data/seed.js';
import { Heading, Field, Notice } from '../../components/common/UI.jsx';
export default function LoginPage({ admin = false, signup = false }) {
  const { update, notify } = useApp();
  const profile = profiles.find((p) => p.role === (admin ? 'admin' : 'user'));
  return (
    <div className="container auth">
      <Heading title={admin ? '관리자 로그인' : signup ? '회원가입' : '일반 사용자 로그인'}>
        {admin
          ? '보관과 반환 업무를 관리하세요.'
          : '하나의 계정으로 분실물과 습득물을 모두 등록하세요.'}
      </Heading>
      <div className="panel form">
        <Notice>계정 인증은 준비 중입니다. 현재는 아래 프로필로 이용할 수 있습니다.</Notice>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const d = Object.fromEntries(new FormData(e.currentTarget));
            if (signup && d.password !== d.confirm)
              return notify('비밀번호 확인이 일치하지 않아요.');
            e.currentTarget.reset();
            notify('입력 형식을 확인했어요. 아래 프로필로 계속해 주세요.');
          }}
        >
          {signup && <Field label="닉네임" name="nickname" required maxLength={20} />}
          <Field label="이메일" name="email" type="email" required autoComplete="username" />
          <Field
            label="비밀번호"
            name="password"
            type="password"
            minLength={8}
            required
            autoComplete={signup ? 'new-password' : 'current-password'}
          />
          {signup && (
            <Field
              label="비밀번호 확인"
              name="confirm"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
            />
          )}
          <button className="button full">{signup ? '가입 정보 확인' : '로그인 정보 확인'}</button>
        </form>
        {!admin && <SocialLoginButtons />}
        <button
          className="button secondary full"
          onClick={() => {
            if (
              update((d) => {
                d.profile = profile.id;
              })
            )
              navigate(admin ? '/admin' : '/');
          }}
        >
          {admin ? '관리자 프로필로 계속' : '일반 사용자로 계속'}
        </button>
        {!admin && (
          <a className="center teal-text" href={signup ? '#/login' : '#/signup'}>
            {signup ? '로그인으로' : '회원가입'}
          </a>
        )}
        <a className="center teal-text" href={admin ? '#/login' : '#/admin/login'}>
          {admin ? '일반 사용자 로그인' : '관리자 로그인'}
        </a>
      </div>
    </div>
  );
}
