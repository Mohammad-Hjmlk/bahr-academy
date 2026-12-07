
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { formatNumber } from "../../i18n/config.js";
import { courseUrl } from "../../routes.js";
import { BASE_URL } from "../../api/client.js";

const CourseItem = ({ course }) => {
  const { t } = useTranslation("courses");

  return (
    <Link to={courseUrl(course.courseId ?? course.id)}>
      <div className="h-[290px] w-full pt-8 px-6 rounded-[48px] bg-[var(--color-bg-soft)] shadow-[var(--shadow-hover)]">
        <img
          src={course.imageAddress?.replace("http://87.107.5.212:3001", BASE_URL) || "/picture/react.png"}
          className="h-[60px] w-auto mx-auto"
        />
        <p className="mt-4 text-[length:var(--font-size-md)] font-bold text-[var(--color-text-strong)] truncate whitespace-nowrap overflow-hidden">{course.title}</p>
        <div className="mt-2 h-[4px] w-[90px] rounded-full bg-[var(--color-primary)] shadow-[0_3px_4px_rgba(0,0,0,0.25)]" />
        <p className="mt-2 text-[length:var(--font-size-xs)] font-bold text-[var(--color-text-secondary)]">{course.teacherName}</p>

        <div className="inset-x-[9.5%] flex h-[32px] mt-4 items-center justify-between px-4 rounded-2xl bg-[var(--color-bg-track)] shadow-[0_0_8px_rgba(145,125,233,0.33)] max-[700px]:gap-4">
          <div className="flex items-center gap-1">
            <img src="/picture/file-check-02 (1).svg" className="h-[14px] w-[14px] opacity-60" />
            <span className="text-[length:var(--font-size-2xs)] font-medium text-[var(--color-text-dark)]">
              {t("item.capacity", { value: formatNumber(course.capacity) })}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <img src="/picture/users-profiles-02.svg" className="h-[14px] w-[14px] opacity-60" />
            <span className="text-[length:var(--font-size-2xs)] font-medium text-[var(--color-text-dark)]">
              {t("item.registrants", { value: formatNumber(course.currentRegistrants) })}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <img src="/picture/Vector (2).svg" className="h-[12px] w-[12px]" />
            <span className="text-[length:var(--font-size-2xs)] font-medium text-[var(--color-text-dark)]">
              {formatNumber(Number((course.courseRate?.avg ?? 0).toFixed(1)))}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 px-3">
          <span className="w-[67%] text-[length:var(--font-size-base)] font-bold text-[var(--color-primary)]">
            {formatNumber(course.cost)}
          </span>
          <div className="flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-(--radius-control) border-2 border-[var(--color-primary)] max-[700px]:w-[35px] max-[700px]:h-[35px] max-[700px]:rounded-(--radius-md)">
            <img className="mx-auto h-[18px] w-[20px] object-contain max-[700px]:w-[22px] max-[700px]:h-[20px]" src="/picture/heart.png" />
          </div>
          <div className="flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-(--radius-control) bg-[var(--color-primary)] max-[700px]:w-[35px] max-[700px]:h-[35px] max-[700px]:rounded-(--radius-md)">
            <img className="mx-auto h-[21px] w-[21px] object-contain max-[700px]:w-[23px] max-[700px]:h-[23px]" src="/picture/basket.png" />
          </div>
        </div>
      </div>
    </Link>
  );
};

export default CourseItem;
