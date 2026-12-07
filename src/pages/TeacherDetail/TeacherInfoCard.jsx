import { BASE_URL } from "../../api/client";

const TeacherInfoCard = ({ teacher, course }) => {
  
  const rows = [
    { label: "دپارتمان", value: typeof teacher.departaman === "string" ? teacher.departaman : "" },
  
  ].filter((row) => row.value);

  return (
    <aside className="w-[296px] shrink-0 self-start rounded-(--radius-lg) bg-[var(--color-bg)] px-[25px] pb-8 pt-[17px] shadow-[0_0_50px_rgba(0,0,0,0.05)] max-[1000px]:w-full">
      <div className="flex items-center gap-[6px] rounded-(--radius-md) bg-[var(--color-bg-soft)] px-3 py-2 shadow-[var(--shadow-dropdown)]">
        <p className="text-[length:var(--font-size-base)] font-medium text-[var(--color-primary-dark)]">مشخصات استاد</p>
      </div>

      <div className="mt-8 flex flex-col items-center">
        <img src={teacher.pictureAddress ?.replace("http://87.107.5.212:3001" ,BASE_URL) || "/picture/bahr.jpg" }  className="h-[120px] w-[120px]  rounded-full shadow-[var(--shadow-core)]"/>

        <h1 className="mt-5 text-center text-[length:var(--font-size-md)] font-bold text-[var(--color-text-strong)]">
          {teacher.fullName}
        </h1>
        <div className="mt-2 h-[4px] w-[90px] rounded-full bg-[var(--color-primary)] shadow-[0_3px_4px_rgba(0,0,0,0.25)]" />
      </div>

      <div className="mt-8 flex flex-col gap-5">
        {rows.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-3">
            <span className="text-[length:var(--font-size-sm)] font-medium text-[var(--color-primary-dark)]">{row.label}</span>
            <span className="text-[length:var(--font-size-sm)] font-medium text-[var(--color-text-strong)]">{row.value}</span>
          </div>
        ))}
      </div>

      <div className="mt-6 h-px w-full bg-[var(--color-border-soft)]" />
    </aside>
  );
};

export default TeacherInfoCard;