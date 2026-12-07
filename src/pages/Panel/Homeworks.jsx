
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { getStudentHomeworks, getMyCourses, addUserHomework, addExerciseFile } from "../../api/panel.js";
import { formatDate } from "../../i18n/config.js";
import { solidButton } from "../../styles/buttons.js";
import { fieldInput } from "../../styles/inputs.js";
import DataTable from "./components/DataTable.jsx";

const labelClass = "text-(length:--font-size-sm) text-(color:--color-text-secondary)";

const Info = ({ label, value }) => (
  <div className="flex flex-col gap-1">
    <span className={labelClass}>{label}</span>
    <span className="text-(length:--font-size-sm) font-medium text-(color:--color-text-primary) leading-7">{value || "-"}</span>
  </div>
);

const HomeworkSubmit = ({ homework, onBack, onSent }) => {
  const { t } = useTranslation("panel");
  const [file, setFile] = useState(null);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    if (!file) return setMessage({ type: "error", text: t("homeworks.chooseFile") });

    setSending(true);

    try {
      await addUserHomework(homework.id, homework.courseStudentId);
      await addExerciseFile(file, homework.id, homework.courseStudentId);
      onSent();
    } catch (err) {
      setMessage({ type: "error", text: err.message });
      setSending(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex-1 flex flex-col gap-(--space-4) p-(--space-4) rounded-(--radius-md) bg-(color:--color-bg-soft) shadow-(--shadow-soft) w-full"
    >
      <div className="flex items-center justify-between border-b pb-2">
        <h2 className="text-(length:--font-size-lg) font-bold text-(color:--color-text-primary)">{t("homeworks.submitTitle")}</h2>
        <button
          type="button"
          onClick={onBack}
          disabled={sending}
          className="px-4 h-8 rounded-(--radius-pill) border-2 border-(color:--color-primary) text-(color:--color-primary) text-(length:--font-size-xs) font-bold font-(family-name:--font-dana) cursor-pointer hover:bg-(color:--color-bg-muted) disabled:opacity-50"
        >
          {t("homeworks.back")}
        </button>
      </div>

      {message.text && (
        <div className="p-3 rounded-md text-(length:--font-size-sm) bg-(color:--color-danger-soft) text-(color:--color-danger-strong)">
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-2 gap-(--space-4) max-[700px]:grid-cols-1">
        <Info label={t("homeworks.title")} value={homework.title} />
        <Info label={t("homeworks.course")} value={homework.course} />
        <Info label={t("homeworks.group")} value={homework.group} />
        <Info label={t("homeworks.date")} value={homework.date} />
        <div className="col-span-2 max-[700px]:col-span-1">
          <Info label={t("homeworks.description")} value={homework.describe} />
        </div>
      </div>

      <div className="flex flex-col gap-2 w-full lg:w-[50%] mt-2">
        <label className={labelClass}>{t("homeworks.file")}</label>
        <input
          type="file"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className={`${fieldInput} pt-[10px] file:me-3 file:cursor-pointer file:border-0 file:bg-transparent file:text-(color:--color-primary)`}
        />
      </div>

      <div>
        <button type="submit" disabled={sending} className={`${solidButton} w-full lg:w-40`}>
          {sending ? t("homeworks.sending") : t("homeworks.submit")}
        </button>
      </div>
    </form>
  );
};

const Homeworks = () => {
  const { t } = useTranslation("panel");
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState("");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    Promise.all([getStudentHomeworks(), getMyCourses().catch(() => null)])
      .then(([homeworks, myCourses]) => {
        const courses = myCourses?.listOfMyCourses ?? [];

        setRows(
          [...homeworks]
            .sort((a, b) => new Date(b.homeWorkDate) - new Date(a.homeWorkDate))
            .map((item) => ({
              id: item.homeWorkId,
              courseStudentId: item.courseStudentId,
              title: item.hwTitle,
              describe: item.hwDescribe,
              group: item.groupName,
              date: item.homeWorkDate ? formatDate(item.homeWorkDate) : "",
              course: courses.find((course) => course.id === item.courseStudentId)?.courseTitle ?? "",
            }))
        );
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSent = () => {
    setSuccess(t("homeworks.sent"));
    setSelected(null);
  };

  if (selected) {
    return <HomeworkSubmit homework={selected} onBack={() => setSelected(null)} onSent={handleSent} />;
  }

  const columns = [
    { title: t("homeworks.tableTitle"), key: "title" },
    { title: t("homeworks.tableCourse"), key: "course" },
    { title: t("homeworks.tableDescription"), key: "describe" },
    { title: t("homeworks.tableGroup"), key: "group" },
    { title: t("homeworks.tableDate"), key: "date" },
    {
      title: "",
      render: (row) => (
        <button
          type="button"
          onClick={() => {
            setSuccess("");
            setSelected(row);
          }}
          className="px-4 h-8 rounded-(--radius-pill) border-2 border-(color:--color-primary) text-(color:--color-primary) text-(length:--font-size-xs) font-bold font-(family-name:--font-dana) cursor-pointer hover:bg-(color:--color-primary) hover:text-(color:--color-on-primary)"
        >
          {t("homeworks.register")}
        </button>
      ),
    },
  ];

  return (
    <>
      {error && <p className="text-(color:--color-danger) mb-(--space-2)">{error}</p>}
      {success && <p className="text-(color:--color-success) mb-(--space-2)">{success}</p>}
      <DataTable columns={columns} rows={rows} loading={loading} />
    </>
  );
};

export default Homeworks;
