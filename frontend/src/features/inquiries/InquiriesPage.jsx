import { useApp } from '../../app/AppContext.jsx';
import { Heading, Field, NeedLogin } from '../../components/common/UI.jsx';
import InquiryList from './InquiryList.jsx';
export default function InquiriesPage() {
  const { user, update, notify } = useApp();
  if (!user) return <NeedLogin />;
  return (
    <div className="container narrow">
      <Heading title="관리자 문의">문의와 답변을 한곳에서 확인하세요.</Heading>
      <form
        className="panel form"
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const d = Object.fromEntries(new FormData(form));
          if (
            update((state) =>
              state.inquiries.unshift({
                ...d,
                id: crypto.randomUUID(),
                owner: user.id,
                status: '답변 대기',
                replies: [],
              }),
            )
          ) {
            form.reset();
            notify('문의가 접수됐어요.');
          }
        }}
      >
        <Field label="문의 제목" name="title" required maxLength={100} />
        <label>
          문의 내용
          <textarea name="content" required maxLength={1500} rows={4} />
        </label>
        <button className="button">문의 남기기</button>
      </form>
      <InquiryList />
    </div>
  );
}
