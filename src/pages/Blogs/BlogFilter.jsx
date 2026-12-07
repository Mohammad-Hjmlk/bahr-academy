import { useState } from "react";
import { useTranslation } from "react-i18next";

const LIMIT = 5;

const BlogFilter = ({ categories, selected, onChange, sheet }) => {
  const { t } = useTranslation("blogs");
  const [expanded, setExpanded] = useState(false);
  const options = [{ id: "", categoryName: t("filter.all") }, ...categories];
  const list = options;

  return (
    <div className={sheet ? "w-full" : "w-[296px] shrink-0 self-start rounded-(--radius-lg) bg-[var(--color-bg)] px-[25px] pb-8 pt-[17px] shadow-[0_0_50px_rgba(0,0,0,0.05)] max-[1000px]:hidden"}>
      <div className={`${sheet ? "hidden" : "flex"} items-center gap-[6px] rounded-(--radius-md) bg-[var(--color-bg-soft)] px-3 py-2 shadow-[var(--shadow-dropdown)]`}>
        <p className="text-[length:var(--font-size-base)] font-medium text-[var(--color-primary-dark)]">
          {t("filter.title")}
        </p>
      </div>

      <div className="mt-9 flex items-center justify-between rounded-lg px-4 py-2">
        <p className="text-[length:var(--font-size-md)] font-medium leading-6 text-[var(--color-text-secondary)]">
          {t("filter.category")}
        </p>
        <span onClick={() => setExpanded(!expanded)} className={`inline-block h-2 w-2 cursor-pointer border-b-[1.5px] border-r-[1.5px] border-[var(--color-text-primary)] ${expanded ? "translate-y-[2px] -rotate-[135deg]" : "-translate-y-[2px] rotate-45"}`} />
      </div>

      <div className="mt-4 mr-4 flex max-h-[360px] flex-col gap-2 overflow-y-auto overscroll-contain">
        {options.filter((item, i) => expanded || i < LIMIT || item.id === selected).map((item) => (
          <label key={item.id} className="flex cursor-pointer items-center gap-2">
            <input
              type="radio"
              name="blogCategory"
              className="h-4 w-4 cursor-pointer accent-[var(--color-primary)]"
              checked={selected === item.id}
              onChange={() => onChange(item.id)}
            />
            <span className="text-[length:var(--font-size-sm)] font-medium text-[var(--color-text-secondary)]">
              {item.categoryName}
            </span>
          </label>
        ))}
      </div>

      {list.length > LIMIT && (
        <button type="button" onClick={() => setExpanded(!expanded)} className="mt-3 text-[length:var(--font-size-sm)] font-medium text-[var(--color-primary)]">
          {expanded ? t("filter.showLess") : t("filter.showMore", { count: list.length - LIMIT })}
        </button>
      )}

      <div className="mt-6 h-px w-full bg-[var(--color-border-soft)]" />
    </div>
  );
};

export default BlogFilter;