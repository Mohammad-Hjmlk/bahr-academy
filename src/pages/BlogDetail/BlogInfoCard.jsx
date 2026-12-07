
import { useTranslation } from "react-i18next";
import { BASE_URL } from "../../api/client.js";
import { formatDate, formatNumber } from "../../i18n/config.js";

const rowClass = "flex items-center justify-between gap-3";

const labelClass =
  "text-[length:var(--font-size-sm)] font-medium text-[var(--color-primary-dark)] max-[700px]:text-[length:var(--font-size-xs)]";

const dateClass =
  "text-[length:var(--font-size-xs)] font-medium text-[var(--color-primary-dark)] max-[700px]:text-[length:var(--font-size-2xs)]";

const BlogInfoCard = ({ blog }) => {
  const { t } = useTranslation("blogDetail");

  return (
    <div
      className="flex w-[400px] flex-col self-start rounded-[32px] bg-[var(--color-bg-soft)] px-[35px] pb-8 pt-9 shadow-[0_0_36.7px_-12px_var(--color-accent)]
      max-[1000px]:w-full max-[1000px]:self-stretch max-[700px]:rounded-(--radius-lg) max-[700px]:px-5 max-[700px]:pt-6 max-[700px]:pb-6"
    >
      <p className="text-[length:var(--font-size-md)] font-bold text-[var(--color-primary-dark)]">
        {t("info.title")}
      </p>

      <div className="mt-8 flex flex-col gap-7 max-[700px]:mt-5 max-[700px]:gap-5">
        <div className={rowClass}>
          <div className="flex shrink-0 items-center gap-[6px]">
            <img src="/picture/Group 1.svg" className="h-6 w-6" />
            <span className={labelClass}>{t("info.views")}</span>
          </div>
          <span className="text-[length:var(--font-size-sm)] font-medium text-[var(--color-text-strong)]">
            {formatNumber(blog.currentView)}
          </span>
        </div>

        <div className={rowClass}>
          <div className="flex shrink-0 items-center gap-[6px]">
            <img src="/picture/calendar-02-stroke-rounded 2.svg" className="h-6 w-6" />
            <span className={labelClass}>{t("info.dates")}</span>
          </div>
          <div className="flex flex-col items-end gap-1 max-[700px]:gap-0">
            <span className={dateClass}>
              {formatDate(blog.insertDate)}
            </span>
            <span className={dateClass}>
              {formatDate(blog.updateDate)}
            </span>
          </div>
        </div>

        <div className={rowClass}>
          <div className="flex shrink-0 items-center gap-[5px]">
            <img src="/picture/Report.svg" className="h-6 w-6" />
            <span className={labelClass}>{t("info.category")}</span>
          </div>
          <div className="flex h-6 w-20 items-center justify-center rounded-(--radius-md) border-2 border-[var(--color-primary)] bg-[var(--color-bg-soft)]">
            <span className="text-[length:var(--font-size-2xs)] font-bold text-[var(--color-primary)]">
              {blog.newsCatregoryName}
            </span>
          </div>
        </div>

        <div className={rowClass}>
          <div className="flex shrink-0 items-center gap-[6px]">
            <img src="/picture/Dollar Circle.svg" className="h-6 w-6" />
            <span className={labelClass}>{t("info.likes")}</span>
          </div>
          <span className="text-[15px] font-medium text-[var(--color-primary-dark)] max-[700px]:text-[13px]">
            {formatNumber(blog.currentLikeCount)}
          </span>
        </div>

        <div className="h-[40px] w-full cursor-pointer leading-[38px] text-center rounded-(--radius-lg) bg-[var(--color-primary)] text-[length:var(--font-size-base)] font-bold text-[var(--color-text-inverse)] max-[700px]:text-[length:var(--font-size-sm)]">
          {t("info.action")}
        </div>

        <div className="flex h-[60px] w-full items-center gap-3 rounded-(--radius-lg) bg-[var(--color-bg-soft)] px-3 shadow-[var(--shadow-dropdown)]">
          <img
            src={blog.addUserProfileImage?.replace("http://87.107.5.212:3001", BASE_URL)}
            className="h-[42px] w-[42px] rounded-full object-cover shadow-[var(--shadow-raised)]"
          />
          <div className="flex flex-col">
            <span className="text-[length:var(--font-size-xs)] font-bold text-[var(--color-primary-dark)]">
              {blog.addUserFullName}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BlogInfoCard;
