
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { formatDate, formatNumber, formatTime } from "../../i18n/config.js";
import { Loading } from "../../shared/components/feedback.jsx";
import { getUnseenNotifications, seeNotification } from "../../api/panel.js";

const dayLabel = (iso, t) => {
  const date = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return t("notifications.today");
  if (date.toDateString() === yesterday.toDateString()) return t("notifications.yesterday");

  return formatDate(date, { dateStyle: "long" });
};

const groupByDay = (items, t) => {
  const groups = [];

  items.forEach((item) => {
    const key = new Date(item.insertDate).toDateString();
    const last = groups[groups.length - 1];

    if (last?.key === key) last.items.push(item);
    else groups.push({ key, label: dayLabel(item.insertDate, t), items: [item] });
  });

  return groups;
};

export const NotificationBell = ({ count, onClick }) => {
  const { t } = useTranslation("panel");

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={t("notifications.label")}
      className="relative size-[clamp(44px,6vh,56px)] flex justify-center items-center border border-(color:--color-border) rounded-(--radius-lg) bg-(color:--color-bg) shadow-(--shadow-soft) cursor-pointer"
    >
      🔔
      {count > 0 && (
        <span className="absolute -top-2 -left-2 min-w-5 h-5 px-1 flex items-center justify-center rounded-full bg-(color:--color-danger) text-(color:--color-on-primary) text-[10px] font-bold">
          {count > 99 ? `${formatNumber(99)}+` : formatNumber(count)}
        </span>
      )}
    </button>
  );
};

const Notifications = ({ onCountChange }) => {
  const { t } = useTranslation("panel");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [markingAll, setMarkingAll] = useState(false);

  useEffect(() => {
    getUnseenNotifications()
      .then((data) => {
        const list = Array.isArray(data) ? data : [];
        const sorted = [...list].sort((a, b) => new Date(b.insertDate) - new Date(a.insertDate));

        setItems(sorted);
        onCountChange(sorted.length);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const markOne = async (id) => {
    setBusyId(id);
    setError("");

    try {
      await seeNotification(id);
      setItems((prev) => {
        const updated = prev.filter((item) => item.id !== id);
        onCountChange(updated.length);
        return updated;
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const markAll = async () => {
    setMarkingAll(true);
    setError("");

    const results = await Promise.allSettled(items.map((item) => seeNotification(item.id)));
    const doneIds = items
      .filter((_, index) => results[index].status === "fulfilled")
      .map((item) => item.id);

    setItems((prev) => {
      const updated = prev.filter((item) => !doneIds.includes(item.id));
      onCountChange(updated.length);
      return updated;
    });

    if (doneIds.length < items.length) {
      setError(t("notifications.failed", { value: formatNumber(items.length - doneIds.length) }));
    }

    setMarkingAll(false);
  };

  const groups = groupByDay(items, t);

  return (
    <div className="flex-1 flex flex-col gap-(--space-4) p-(--space-4) rounded-(--radius-md) bg-(color:--color-bg-soft) shadow-(--shadow-soft) w-full">
      <div className="flex items-center justify-between gap-(--space-3) border-b pb-2 max-[700px]:flex-col max-[700px]:items-start">
        <div>
          <h2 className="text-(length:--font-size-lg) font-bold text-(color:--color-text-primary)">{t("notifications.title")}</h2>
          {!loading && (
            <p className="text-(length:--font-size-xs) text-(color:--color-text-secondary)">
              {t("notifications.unread", { value: formatNumber(items.length) })}
            </p>
          )}
        </div>

        <button
          type="button"
          disabled={markingAll || busyId !== null || items.length === 0}
          onClick={markAll}
          className="px-4 h-8 rounded-(--radius-pill) border-2 border-(color:--color-primary) text-(color:--color-primary) text-(length:--font-size-xs) font-bold font-(family-name:--font-dana) cursor-pointer hover:bg-(color:--color-bg-muted) disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {markingAll ? t("notifications.marking") : t("notifications.markAll")}
        </button>
      </div>

      {error && <p className="text-(color:--color-danger) text-(length:--font-size-sm)">{error}</p>}
      {loading && <Loading />}
      {!loading && !error && items.length === 0 && (
        <p className="text-(color:--color-text-secondary) text-(length:--font-size-sm)">{t("notifications.empty")}</p>
      )}

      {groups.map((group) => (
        <div key={group.key} className="flex flex-col gap-(--space-2)">
          <p className="text-(length:--font-size-xs) font-bold text-(color:--color-text-secondary)">{group.label}</p>

          {group.items.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-(--space-3) p-(--space-3) rounded-(--radius-md) bg-(color:--color-bg) shadow-(--shadow-soft)"
            >
              <div className="flex flex-col gap-1">
                <p className="text-(length:--font-size-sm) text-(color:--color-text-primary)">{item.message}</p>
                <p className="text-(length:--font-size-xs) text-(color:--color-text-secondary)">
                  {formatTime(item.insertDate, { hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>

              <button
                type="button"
                disabled={busyId !== null || markingAll}
                onClick={() => markOne(item.id)}
                className="shrink-0 px-3 h-8 rounded-(--radius-pill) border border-(color:--color-primary) text-(color:--color-primary) text-(length:--font-size-xs) font-medium cursor-pointer hover:bg-(color:--color-bg-muted) disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {t("notifications.seen")}
              </button>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
};

export default Notifications;
