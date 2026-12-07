
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { setCourseRating, getCourseDetail } from "../../api/courses.js";
import { getToken } from "../../shared/account.js";
import { formatNumber } from "../../i18n/config.js";
import { error } from "../../shared/components/feedback.jsx";

const STEP = 0.5;

const roundTo = (value, step) => Math.round(value / step) * step;

const starFill = (value, i) => Math.min(Math.max(value - i, 0), 1);

const valueFromEvent = (e, i) => {
  const rect = e.currentTarget.getBoundingClientRect();
  const frac = Math.min(Math.max((rect.right - e.clientX) / rect.width, 0), 1);
  const steps = Math.round(1 / STEP);
  const k = Math.max(1, Math.ceil(frac * steps - 1e-9));
  return Number((i + k / steps).toFixed(1));
};

const StarShape = ({ size, className }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden="true" style={{ display: "block" }}>
    <polygon points="12 2.5 15 9 22 9.6 16.7 14.3 18.3 21.3 12 17.6 5.7 21.3 7.3 14.3 2 9.6 9 9" />
  </svg>
);

const Stars = ({ value, size = 28, onMove, onPick, onLeave }) => (
  <div dir="rtl" className="flex gap-1" onMouseLeave={onLeave}>
    {[0, 1, 2, 3, 4].map((i) => (
      <div
        key={i}
        className={`relative ${onPick ? "cursor-pointer" : ""}`}
        style={{ width: size, height: size }}
        onMouseMove={onMove ? (e) => onMove(valueFromEvent(e, i)) : undefined}
        onClick={onPick ? (e) => onPick(valueFromEvent(e, i)) : undefined}
      >
        <StarShape size={size} className="fill-[var(--color-star-empty)]" />
        <div className="absolute right-0 top-0 h-full overflow-hidden" style={{ width: `${starFill(value, i) * 100}%` }}>
          <StarShape size={size} className="fill-[var(--color-star)]" />
        </div>
      </div>
    ))}
  </div>
);

const Rating = ({ courseId, rate = 0, userSetRate = false }) => {
  const { t } = useTranslation("courseDetail");
  const [avg, setAvg] = useState(Number(rate) || 0);
  const [userRated, setUserRated] = useState(Boolean(userSetRate));
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState(0);
  const [preview, setPreview] = useState(0);
  const [sending, setSending] = useState(false);

  const shown = preview || picked;
  const formattedAvg = formatNumber(avg, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const formattedShown = formatNumber(shown, { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  const handleSubmit = async () => {
    if (!picked || sending) return;
    if (!getToken()) {
      error(t("rating.loginRequired"));
      return;
    }

    setSending(true);
    try {
      await setCourseRating(courseId, picked);
      setUserRated(true);
      setOpen(false);
      getCourseDetail(courseId)
        .then((data) => setAvg(Number(data.courseRate ?? data.currentRate) || avg))
        .catch(() => {});
    } catch (err) {
      error(err.message);
    } finally {
      setSending(false);
    }
  };

  const cancel = () => {
    setOpen(false);
    setPicked(0);
    setPreview(0);
  };

  return (
    <div>
      <div className="rounded-(--radius-lg) bg-[var(--color-bg-soft)] px-6 py-5 shadow-[var(--shadow-soft)]">
        <div className="flex items-center justify-between">
          <p className="text-[length:var(--font-size-base)] font-bold text-[var(--color-primary-dark)]">
            {t("rating.heading")}
          </p>
          {userRated ? (
            <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-secondary)]">
              {t("rating.saved")}
            </span>
          ) : (
            <button
              onClick={() => setOpen((prev) => !prev)}
              className="cursor-pointer text-[length:var(--font-size-sm)] font-medium text-[var(--color-accent)] hover:text-[var(--color-primary)]"
            >
              {t("rating.give")}
            </button>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between">
          <Stars value={roundTo(avg, STEP)} size={28} />
          <span className="text-[length:var(--font-size-base)] font-medium text-[var(--color-text-secondary)]">
            {t("rating.points", { value: formattedAvg })}
          </span>
        </div>
      </div>

      <div className={`grid transition-all duration-300 ease-out ${open && !userRated ? "mt-3 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
        <div className="overflow-hidden">
          <div className="rounded-(--radius-lg) border border-dashed border-[var(--color-accent)] bg-[var(--color-bg-muted)] px-6 py-5">
            <p className="text-center text-[length:var(--font-size-sm)] font-bold text-[var(--color-primary)]">
              {t("rating.choose")}
            </p>

            <div className="mt-4 flex justify-center">
              <Stars value={shown} size={36} onMove={setPreview} onPick={setPicked} onLeave={() => setPreview(0)} />
            </div>

            <p className="mt-3 text-center text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]">
              {shown ? t("rating.outOf", { value: formattedShown }) : t("rating.selectPrompt")}
            </p>

            <div className="mt-4 flex items-center justify-center gap-3">
              <button
                onClick={handleSubmit}
                disabled={!picked || sending}
                tabIndex={open ? 0 : -1}
                className="h-10 cursor-pointer rounded-[var(--radius-pill)] bg-[var(--color-primary)] px-6 text-[length:var(--font-size-sm)] font-semibold text-[var(--color-text-inverse)] hover:bg-[var(--color-primary-hover)] disabled:cursor-default disabled:opacity-50"
              >
                {sending ? t("rating.submitting") : t("rating.submit")}
              </button>
              <button
                onClick={cancel}
                tabIndex={open ? 0 : -1}
                className="h-10 cursor-pointer px-3 text-[length:var(--font-size-xs)] text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
              >
                {t("rating.cancel")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Rating;
