import { Heading, Notice } from '../../components/common/UI.jsx';
export default function GuidePage() {
  return (
    <div className="container narrow">
      <Heading title="소중한 물건을 다시 만나는 방법">
        습득자와 분실자가 직접 연락하지 않아도 괜찮아요.
      </Heading>
      <div className="panel form">
        {[
          [
            '1. 물건을 발견했나요?',
            '습득물 등록 화면에서 공개 사진과 발견 장소를 입력하고 보관 장소를 선택하세요.',
          ],
          ['2. 관리자가 보관을 확인해요', '물품을 전달하면 관리자가 보관 여부를 확인합니다.'],
          [
            '3. 내 물건을 찾아보세요',
            '같은 사용자 계정으로 물품을 검색하고 고유한 특징을 작성해 반환을 신청하세요.',
          ],
          ['4. 확인 후 돌려받아요', '관리자가 승인하면 마이페이지에 수령 안내가 표시됩니다.'],
        ].map(([title, text]) => (
          <section key={title}>
            <h2>{title}</h2>
            <p>{text}</p>
          </section>
        ))}
        <Notice>
          현재 계정 인증, AI 분석, 실제 지도 및 비공개 파일 저장 기능은 준비 중입니다.
        </Notice>
        <a className="button" href="#/login">
          시작하기
        </a>
      </div>
    </div>
  );
}
