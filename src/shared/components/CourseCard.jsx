import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { formatNumber } from "../../i18n/config.js";
import { courseUrl } from "../../routes.js";
import { BASE_URL } from "../../api/client.js";

const CourseCard = ({ course, className }) => {
  const { t } = useTranslation();

  return (
    <Link to={courseUrl(course.courseId)} className={className}>
      <div
        className="flex h-[420px] w-full flex-col rounded-(--radius-lg) border border-[var(--color-border)] bg-[var(--color-bg-soft)] p-5 shadow-[var(--shadow-card)]
        max-[1000px]:h-[380px] max-[700px]:flex-none max-[700px]:h-[310px]"
      >
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-[var(--color-primary)] px-3 py-1 text-[length:var(--font-size-xs)] text-white max-[700px]:w-[65px] max-[700px]:text-[length:var(--font-size-xs)]">
            {t("courseCard.level")}
          </span>
          <span className="rounded-full bg-[var(--color-primary)] px-3 py-1 text-[length:var(--font-size-xs)] text-white max-[700px]:w-[85px] max-[700px]:text-[length:var(--font-size-xs)]">
            {t("courseCard.category")}
          </span>
        </div>

        <img
          src={course.imageAddress?.replace("http://87.107.5.212:3001", BASE_URL) || "/picture/react.png"}
          className="mx-auto mt-10 h-[30%] w-[40%] object-contain max-[700px]:mt-2"
        />

        <h3 className="mb-3 mt-7 flex items-center justify-between text-2xl font-bold max-[1000px]:text-xl max-[700px]:text-[length:var(--font-size-lg)] max-[700px]:font-semibold max-[700px]:mt-5">
          {course.title}
          <img src="/picture/shape_61.png" className="w-[60px] h-[35px] mt-2 max-[700px]:hidden" />
        </h3>

        <div className="h-1 w-[100px] rounded-(--radius-pill) bg-[var(--color-primary)]"></div>

        <p className="mt-3 text-[length:var(--font-size-base)] font-semibold text-[var(--color-text-secondary)] max-[700px]:text-[length:var(--font-size-sm)]">
          {course.teacherName}
        </p>

        <div className="mt-1 flex items-center justify-between gap-3 pt-4">
          <span className="w-[65%] text-[length:var(--font-size-lg)] font-bold text-[var(--color-primary)]">
            {formatNumber(course.cost)}
          </span>

          <div className="flex h-[43px] w-[43px] shrink-0 items-center justify-center rounded-(--radius-icon) border-2 border-[var(--color-primary)] max-[700px]:w-[35px] max-[700px]:h-[35px] max-[700px]:rounded-(--radius-md)">
            <img
              className="mx-auto h-[23px] w-[25px] object-contain max-[700px]:w-[22px] max-[700px]:h-[20px]"
              src="/picture/heart.png"
            />
          </div>

          <div className="flex h-[43px] w-[43px] shrink-0 items-center justify-center rounded-(--radius-icon) bg-[var(--color-primary)] max-[700px]:w-[35px] max-[700px]:h-[35px] max-[700px]:rounded-(--radius-md)">
            <img
              className="mx-auto h-[26px] w-[26px] object-contain max-[700px]:w-[23px] max-[700px]:h-[23px]"
              src="/picture/basket.png"
            />
          </div>
        </div>
      </div>
    </Link>
  );
};

export default CourseCard;