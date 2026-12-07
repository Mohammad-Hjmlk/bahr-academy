import { useState } from "react";
import Slider from "rc-slider";
import { useTranslation } from "react-i18next";
import { formatNumber } from "../../i18n/config.js";
import "rc-slider/assets/index.css";

export const MAX_PRICE = 200000000;
const LIMIT = 5;

const CourseFilter = ({ techs, selected, price, onTechChange, onPriceChange, sheet }) => {
  const { t } = useTranslation("courses");
  const [expanded, setExpanded] = useState(false);
  const [min, max] = price;
  const list = techs;

  return (
    <div className={sheet ? "w-full" : "w-[296px] shrink-0 self-start rounded-(--radius-lg) bg-[var(--color-bg)] px-[25px] pb-8 pt-[17px] shadow-[0_0_50px_rgba(0,0,0,0.05)] max-[1000px]:hidden"}>
      <div className={`${sheet ? "hidden" : "flex"} items-center gap-[6px] rounded-(--radius-md) bg-[var(--color-bg-soft)] px-3 py-2 shadow-[var(--shadow-dropdown)]`}>
        <p className="text-[length:var(--font-size-base)] font-medium text-[var(--color-primary-dark)]">{t("filter.title")}</p>
      </div>

      <div className="mt-9 flex items-center justify-between rounded-lg px-4 py-2">
        <p className="text-[length:var(--font-size-md)] font-medium leading-6 text-[var(--color-text-secondary)]">{t("filter.projectType")}</p>
        <span onClick={() => setExpanded(!expanded)} className={`inline-block h-2 w-2 cursor-pointer border-b-[1.5px] border-r-[1.5px] border-[var(--color-text-primary)] ${expanded ? "translate-y-[2px] -rotate-[135deg]" : "-translate-y-[2px] rotate-45"}`} />
      </div>

      <div className="mt-4 mr-4 flex flex-col gap-2">
        {techs.filter((tech, i) => expanded || i < LIMIT || selected.includes(tech.id)).map((tech) => (
          <label key={tech.id} className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              className="h-4 w-4 cursor-pointer accent-[var(--color-primary)]"
              checked={selected.includes(tech.id)}
              onChange={(e) =>
                onTechChange(
                  e.target.checked ? [...selected, tech.id] : selected.filter((id) => id !== tech.id)
                )
              }
            />
            <span className="text-[length:var(--font-size-sm)] font-medium text-[var(--color-text-secondary)]">{tech.techName}</span>
          </label>
        ))}
      </div>

      {list.length > LIMIT && (
        <button type="button" onClick={() => setExpanded(!expanded)} className="mt-3 text-[length:var(--font-size-sm)] font-medium text-[var(--color-primary)]">
          {expanded ? t("filter.showLess") : t("filter.showMore", { count: list.length - LIMIT })}
        </button>
      )}

      <div className="mt-8 flex items-center justify-between rounded-lg px-4 py-2">
        <p className="text-[length:var(--font-size-base)] font-medium leading-6 text-[var(--color-text-secondary)]">{t("filter.price")}</p>
      </div>

      <div className="w-full space-y-3">
        <div className="flex justify-between text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]">
          <span>{t("filter.from", { value: formatNumber(min) })}</span>
          <span>{t("filter.to", { value: formatNumber(max) })}</span>
        </div>

        <div dir="ltr" className="px-2 py-2">
            <Slider
              range
              min={0}
              max={MAX_PRICE}
              step={500000}
              value={price}
              onChange={onPriceChange}
              styles={{
                rail: {
                  backgroundColor: "var(--color-range-track)",
                  height: 6,
                },
                track: {
                  backgroundColor: "var(--color-range-fill)",
                  height: 6,
                },
                handle: {
                  backgroundColor: "var(--color-range-fill)",
                  border: "2px solid var(--color-bg)",
                  width: 20,
                  height: 20,
                  opacity: 1,
                  boxShadow: "none",
                },
              }}
            />
        </div>

      </div>

      <div className="mt-6 h-px w-full bg-[var(--color-border-soft)]" />
    </div>
  );
};

export default CourseFilter;