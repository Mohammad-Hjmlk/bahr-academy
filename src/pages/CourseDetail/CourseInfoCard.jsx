
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { courseReserve } from "../../api/courses.js";
import { formatDate, formatNumber } from "../../i18n/config.js";
import { authButton } from "../../styles/buttons.js";
import { error } from "../../shared/components/feedback.jsx";

const rowClass = "flex items-center justify-between gap-3";

const labelClass =
  "text-[length:var(--font-size-sm)] font-medium text-[var(--color-primary-dark)] max-[700px]:text-[length:var(--font-size-xs)]";

const dateClass =
  "text-[length:var(--font-size-xs)] font-medium text-[var(--color-primary-dark)] max-[700px]:text-[length:var(--font-size-2xs)]";

const CourseInfoCard = ({ course, courseId }) => {
  const { t } = useTranslation("courseDetail");
  const [reserving, setReserving] = useState(false);
  const [reserved, setReserved] = useState(false);

  const handleReserve = async () => {
    setReserving(true);

    courseReserve(courseId)
      .then(() => setReserved(true))
      .catch((err) => error(err.message))
      .finally(() => setReserving(false));
  };

  return (
    <div
      className="flex w-full flex-col rounded-[32px] bg-[var(--color-bg-soft)] px-[35px] pb-8 pt-9 
      shadow-[0_0_36.7px_-12px_var(--color-accent)] max-[700px]:rounded-(--radius-lg) max-[700px]:px-5 max-[700px]:pt-6 max-[700px]:pb-6"
    >
      <p className="text-[length:var(--font-size-md)] font-bold text-[var(--color-primary-dark)]">
        {t("info.title")}
      </p>

      <div className="mt-8 flex flex-col gap-7 max-[700px]:mt-5 max-[700px]:gap-5">
        <div className={rowClass}>
          <div className="flex shrink-0 items-center gap-[6px]">
            <img src="/picture/Group 1.svg" className="h-6 w-6" />
            <span className={labelClass}>{t("info.students")}</span>
          </div>
          <span className="text-[length:var(--font-size-sm)] font-medium text-[var(--color-text-strong)]">
            {formatNumber(course.studentCount)}
          </span>
        </div>

        <div className={rowClass}>
          <div className="flex shrink-0 items-center gap-[6px]">
            <img src="/picture/calendar-02-stroke-rounded 2.svg" className="h-6 w-6" />
            <span className={labelClass}>{t("info.dates")}</span>
          </div>
          <div className="flex flex-col items-end gap-1 max-[700px]:gap-0">
            <span className={dateClass}>
              {formatDate(course.startTime)}
            </span>
            <span className={dateClass}>
              {formatDate(course.endTime)}
            </span>
          </div>
        </div>

        <div className={rowClass}>
          <div className="flex shrink-0 items-center gap-[5px]">
            <img src="/picture/Report.svg" className="h-6 w-6" />
            <span className={labelClass}>{t("info.status")}</span>
          </div>
          <div className="flex h-6 w-20 items-center justify-center rounded-(--radius-md) border-2 border-[var(--color-primary)] bg-[var(--color-bg-soft)]">
            <span className="text-[length:var(--font-size-2xs)] font-bold text-[var(--color-primary)]">
              {course.statusName}
            </span>
          </div>
        </div>

        <div className={rowClass}>
          <div className="flex shrink-0 items-center gap-[6px]">
            <img src="/picture/Dollar Circle.svg" className="h-6 w-6" />
            <span className={labelClass}>{t("info.price")}</span>
          </div>
          <span className="text-[15px] font-medium text-[var(--color-primary-dark)] max-[700px]:text-[13px]">
            {formatNumber(course.cost)}
          </span>
        </div>

        <button
          onClick={handleReserve}
          disabled={reserving || reserved}
          className={`${authButton} w-full`}
        >
          {reserving ? t("info.reserving") : reserved ? t("info.reserved") : t("info.reserve")}
        </button>

        <div className="flex h-[60px] w-full items-center gap-3 rounded-(--radius-lg) bg-[var(--color-bg-soft)] px-3 shadow-[var(--shadow-dropdown)]">
          <img
            src="/picture/bahr.jpg"
            className="h-[42px] w-[42px] rounded-full object-cover shadow-[var(--shadow-raised)]"
          />
          <div className="flex flex-col">
            <span className="text-[length:var(--font-size-xs)] font-bold text-[var(--color-primary-dark)]">
              {course.teacherName}
            </span>
            <p className="text-[length:var(--font-size-2xs)] font-medium text-[var(--color-text-strong)]">
              {course.teacherRole}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseInfoCard;
