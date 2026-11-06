# 내 물건을 찾아줘

React + Vite 기반 캠퍼스 분실물 관리 프론트엔드입니다. 일반 사용자 계정 하나로 분실물·습득물을 모두 등록하며, 관리자 로그인과 관리 화면을 분리했습니다.

## 실행

Node.js 24에서 빌드와 테스트를 확인했습니다.

```sh
npm install
npm run dev
```

http://127.0.0.1:5173 에 접속합니다. 터미널을 열어 두세요. 종료는 Ctrl+C입니다. Vite가 소스 변경을 자동 반영합니다.

```sh
npm run build    # dist/에 배포용 파일 생성
npm run preview  # 빌드 결과 미리보기 (개발 서버 종료 후 실행)
npm run check   # 기본 문법 검사
npm test        # React 화면 렌더링 및 도메인 규칙 검증
```

## 기능별 파일 구조

```text
frontend/
  index.html
  public/images/                 물품 SVG 일러스트
  src/
    main.jsx                     React 시작점, CSS import
    app/
      App.jsx                    URL과 페이지 연결
      AppContext.jsx             공유 데이터, 저장, 알림 상태
      router.js                  해시 경로 이동
    components/
      layout/AppLayout.jsx       사이드바, 상단 검색, 전체 레이아웃
      common/Icon.jsx            공통 아이콘
      common/UI.jsx              제목, 입력 필드, 빈 상태, 안내
    features/
      dashboard/                 홈 대시보드, 이용 안내
      auth/                      일반/관리자 로그인, 회원가입, 마이페이지
      items/                     목록, 필터, 카드, 상세, 등록/수정, 사진 처리
      returns/                   반환 신청, 신청 카드, 상태 전이 규칙
      admin/                     관리자 페이지, 물품·보관 장소·신고 관리
      inquiries/                 문의 작성, 목록, 답변
      map/                       캠퍼스 예시 지도
      storage/                   보관 장소 목록
    data/seed.js                 초기 예시 데이터, 사용자, 물품 종류
    services/localRepository.js  localStorage 읽기/쓰기 및 기존 계정 데이터 호환
    styles.css                   공통 화면 스타일
    dashboard-theme.css          파란색 대시보드 테마 및 확대된 글자 크기
    store.js                     기존 도메인 테스트용 재내보내기
vite.config.js                   React 플러그인, 서버 포트, 빌드 경로
 tests/                          React 렌더링 및 반환 규칙 테스트
```

### 어디를 수정하나요?

| 변경 대상 | 파일 |
| --- | --- |
| 메뉴와 상단 검색 | `components/layout/AppLayout.jsx` |
| 메인 화면 | `features/dashboard/DashboardPage.jsx` |
| 일반 사용자 / 관리자 로그인 | `features/auth/LoginPage.jsx` |
| 물품 등록 입력 항목 | `features/items/ItemFormPage.jsx` |
| 카드 모양과 표시 정보 | `features/items/ItemCard.jsx` |
| 검색 필터 | `features/items/ItemFilters.jsx` |
| 반환 승인·완료 조건 | `features/returns/returnRules.js` |
| 관리자 탭 구성 | `features/admin/AdminPage.jsx` |
| 저장 방식을 API로 변경 | `services/localRepository.js`, `app/AppContext.jsx` |

각 화면은 실제 JSX 컴포넌트입니다. 문자열 HTML 렌더링, document 전역 이벤트 위임, innerHTML을 제거했습니다. 이벤트는 컴포넌트의 onClick/onSubmit/onChange에서 처리하고, 변경된 데이터를 React 상태로 갱신합니다.

## 현재 동작 범위

- 등록·수정·삭제, 공개 사진 미리보기, 검색·필터, 프로필별 내 물품 조회
- 반환 신청, 중복 신청 차단, 관리자 수동 검토, 추가 정보 제출, 승인, 완료
- 관리자 보관 확인, 게시글 숨김, 장소 운영 여부 변경, 문의·신고 처리
- 모바일 메뉴, 일반 사용자 및 관리자 로그인 화면 분리
- 기존 `findit-ui-v1` 브라우저 데이터를 그대로 사용하며 이전 사용자 작성 내용을 유지

## 아직 연결하지 않은 기능

사용자 요청에 따라 **백엔드는 추가하지 않았습니다.** Spring Boot, MySQL, 실제 계정 인증, 서버 권한 검사, 이메일 인증, AI 분석, 실제 지도 API, 비공개 사진 저장은 미구현입니다. 로그인 양식은 입력만 확인하고 비밀번호를 저장하지 않습니다. 화면의 프로필 버튼은 브라우저 내부 사용자 전환입니다.

공개 사진과 활동 내역은 localStorage에 저장됩니다. 브라우저 저장소는 보안 경계가 아니므로 실제 개인정보나 민감한 사진을 넣지 마세요. 다른 기기와 동기화되지 않습니다. 보관 장소는 실제 제휴 장소가 아닌 예시입니다. AI가 연결되기 전에는 수동 검토만 진행합니다.

## 기능 확인 순서

1. 일반 사용자 로그인 → ‘일반 사용자로 계속’.
2. 분실물 또는 습득물을 등록하고 마이페이지에서 확인.
3. 관리자 로그인 → 물품 관리에서 보관 확인.
4. 일반 사용자로 전환해 다른 학생의 예시 습득물에 반환 신청.
5. 관리자 계정에서 추가 정보 요청 또는 승인.
6. 신청자 마이페이지에서 수령 안내 확인 → 관리자가 반환 완료.

본인 등록 물품에는 반환 신청할 수 없습니다. 기본 예시 이어폰 케이스를 사용하면 반환 흐름을 바로 확인할 수 있습니다.

프로덕션 빌드와 React 서버 렌더링·도메인 테스트를 수행했습니다. 브라우저의 실제 클릭/시각 검수와 서버 보안 검증을 대체하지는 않습니다.

## 게시글 사진과 성결대학교 지도

- 예시 물품 24개에 서로 다른 Unsplash 사진을 저장했습니다. 파일은 `frontend/public/images/items/`, 출처 및 라이선스는 `docs/photo-sources.json`에 있습니다. 사진은 예시 물품을 표현하며 실제 습득물 사진이 아닙니다.
- `data/itemPhotos.js`가 사진과 예시 정보의 대응을 관리합니다. 직접 등록한 사진과 수정한 게시글은 유지합니다.
- 기존 임의 캠퍼스 그림을 이미지 기반 `features/map/CampusMap.jsx`로 교체했습니다. 지도 확대·축소와 마커 클릭을 지원합니다.
- 전달받은 성결대학교 지도 원본을 `frontend/public/images/sungkyul-campus.png`에 포함했습니다. 별도 업로드 없이 기본 지도로 표시됩니다.
- 원본은 1548×1212 비율을 기준으로 하며 건물 인근 마커는 예시 좌표입니다. 실제 GPS나 실제 보관 장소를 의미하지 않습니다.
