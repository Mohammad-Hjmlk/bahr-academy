
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { getStudentSchedule, getMyCourses, setStudentAttendance } from "../../api/panel.js";
import { formatDate, formatNumber, formatTime } from "../../i18n/config.js";
import DataTable from "./components/DataTable.jsx";
import { Loading } from "../../shared/components/feedback.jsx";

const toDate = (iso, time) => {
  const [year, month, day] = iso.slice(0, 10).split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  return new Date(year, month - 1, day, hour, minute);
};

const statusStyle = {
  done: "border-(color:--color-success) text-(color:--color-success)",
  live: "border-(color:--color-primary) bg-(color:--color-primary) text-(color:--color-text-inverse)",
  next: "border-(color:--color-primary) text-(color:--color-primary)",
};

const StatusBadge = ({ status }) => {
  const { t } = useTranslation("panel");

  return (
    <span className={`inline-block px-(--space-2) border rounded-(--radius-pill) text-(length:--font-size-xs) text-center ${statusStyle[status]}`}>
      {t(`classroom.status.${status}`)}
    </span>
  );
};

const SummaryCard = ({ label, value, sub }) => (
  <div className="flex-1 flex flex-col gap-(--space-2) p-(--space-4) rounded-(--radius-md) bg-(color:--color-bg-soft) shadow-(--shadow-soft)">
    <span className="text-(color:--color-text-secondary) text-(length:--font-size-xs)">{label}</span>
    <span className="text-(color:--color-primary) text-(length:--font-size-base) font-bold">{value}</span>
    {sub && <span className="text-(color:--color-text-secondary) text-(length:--font-size-xs)">{sub}</span>}
  </div>
);

const formatDay = (date) =>
  formatDate(date, { weekday: "long", year: "numeric", month: "long", day: "numeric" });

const findCourseTitle = (courses, groupId) =>
  courses.find((course) => course.courseGroupId === groupId || course.groupId === groupId)?.courseTitle ?? "";

const Classroom = () => {
  const { t } = useTranslation("panel");
  const [sessions, setSessions] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState("");

  useEffect(() => {
    Promise.all([getStudentSchedule(), getMyCourses().catch(() => null)])
      .then(([data, myCourses]) => {
        const list = Array.isArray(data) ? data : data?.body ?? [];
        const courses = myCourses?.listOfMyCourses ?? [];
        const groupIds = [...new Set(list.map((item) => item.courseGroupId))];
        const now = new Date();
        const counters = {};

        setSessions(
          list
            .map((item) => {
              const start = toDate(item.startDate, item.startTime);
              const end = toDate(item.startDate, item.endTime);
              const status = end < now ? "done" : start <= now ? "live" : "next";
              const groupIndex = groupIds.indexOf(item.courseGroupId) + 1;

              return {
                id: item.id,
                groupId: item.courseGroupId,
                courseTitle: findCourseTitle(courses, item.courseGroupId) || t("classroom.group", { value: formatNumber(groupIndex) }),
                start,
                end,
                ap: item.AP,
                status,
              };
            })
            .sort((a, b) => a.start - b.start)
            .map((item) => {
              counters[item.groupId] = (counters[item.groupId] ?? 0) + 1;
              return { ...item, number: counters[item.groupId] };
            })
        );
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handlePresent = async (row) => {
    setSaving(row.id);
    setError("");

    try {
      await setStudentAttendance(row.id);
      setSessions((list) => list.map((item) => (item.id === row.id ? { ...item, ap: true } : item)));
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving("");
    }
  };

  const upcoming = sessions.filter((item) => item.status !== "done");
  const next = upcoming[0];

  const groups = [...new Set(sessions.map((item) => item.groupId))].map((groupId) => {
    const rows = sessions.filter((item) => item.groupId === groupId);
    return { groupId, title: rows[0].courseTitle, rows };
  });

  const sessionColumns = [
    { title: t("classroom.sessionHeader"), render: (row) => t("classroom.session", { value: formatNumber(row.number) }) },
    { title: t("classroom.day"), render: (row) => formatDay(row.start) },
    { title: t("classroom.time"), render: (row) => `${formatTime(row.start, { hour: "2-digit", minute: "2-digit" })} ${t("classroom.between")} ${formatTime(row.end, { hour: "2-digit", minute: "2-digit" })}` },
    { title: t("classroom.statusTitle"), render: (row) => <StatusBadge status={row.status} /> },
    {
      title: t("classroom.attendance"),
      render: (row) => {
        if (row.ap) {
          return <span className="inline-block px-(--space-2) border rounded-(--radius-pill) text-(length:--font-size-xs) text-center border-(color:--color-success) text-(color:--color-success)">{t("classroom.present")}</span>;
        }

        if (row.status !== "live") return "-";

        return (
          <button
            type="button"
            onClick={() => handlePresent(row)}
            disabled={saving === row.id}
            className="px-4 h-8 rounded-(--radius-pill) border-2 border-(color:--color-primary) text-(color:--color-primary) text-(length:--font-size-xs) font-bold font-(family-name:--font-dana) cursor-pointer hover:bg-(color:--color-primary) hover:text-(color:--color-on-primary) disabled:opacity-50"
          >
            {saving === row.id ? t("classroom.saving") : t("classroom.register")}
          </button>
        );
      },
    },
  ];

  return (
    <div className="flex-1 flex flex-col gap-(--space-4)">
      {error && <p className="text-(color:--color-danger)">{error}</p>}

      <div className="flex gap-(--space-4) max-[700px]:flex-col">
        <SummaryCard
          label={t("classroom.nextSession")}
          value={next ? `${formatDay(next.start)} - ${formatTime(next.start, { hour: "2-digit", minute: "2-digit" })}` : "-"}
          sub={next?.courseTitle}
        />
        <SummaryCard label={t("classroom.remaining")} value={formatNumber(upcoming.length)} />
        <SummaryCard label={t("classroom.total")} value={formatNumber(sessions.length)} />
      </div>

      {loading && <Loading className="mt-[150px]" size="h-28 w-28" />}

      {groups.map((group) => (
        <div key={group.groupId} className="flex flex-col gap-(--space-2)">
          <p className="text-(color:--color-primary) text-(length:--font-size-lg) font-bold p-2">{group.title}</p>
          <DataTable columns={sessionColumns} rows={group.rows} />
        </div>
      ))}
    </div>
  );
};

export default Classroom;
