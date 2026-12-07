
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { getMyCourseComments, getMyNewsComments } from "../../api/panel.js";
import { formatDate } from "../../i18n/config.js";
import { courseUrl, blogUrl } from "../../routes.js";
import DataTable, { Badge } from "./components/DataTable.jsx";

const MyComments = () => {
  const { t } = useTranslation("panel");
  const navigate = useNavigate();
  const [type, setType] = useState("course");
  const [rows, setRows] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    setRows(null);
    setError("");

    const getComments = type === "course" ? getMyCourseComments : getMyNewsComments;

    getComments()
      .then((data) => {
        const list = Array.isArray(data)
          ? data
          : Object.values(data).find(Array.isArray) || [];

        if (!ignore) {
          setRows(
            list.map((item) => ({
              id: item.commentId ?? item.id,
              title: item.title,
              text: item.describe,
              accepted: Boolean(item.accept),
              date: item.insertDate ? formatDate(item.insertDate) : "",
              link: type === "course"
                ? item.courseId && courseUrl(item.courseId)
                : item.newsId && blogUrl(item.newsId),
            }))
          );
        }
      })
      .catch((err) => {
        if (!ignore) {
          setError(err.message);
          setRows([]);
        }
      });

    return () => {
      ignore = true;
    };
  }, [type]);

  const filters = [
    { id: "course", title: t("comments.course") },
    { id: "news", title: t("comments.blog") },
  ];

  const columns = [
    { title: t("comments.title"), render: (row) => <span>{row.title}</span> },
    { title: t("comments.text"), render: (row) => <span>{row.text}</span> },
    {
      title: t("comments.status"),
      render: (row) => (
        <Badge
          text={row.accepted ? t("comments.accepted") : t("comments.pending")}
          ok={row.accepted}
        />
      ),
    },
    { title: t("comments.date"), key: "date" },
    {
      title: t("comments.operations"),
      render: (row) => (
        <button
          type="button"
          title={t("comments.view")}
          aria-label={t("comments.view")}
          disabled={!row.link}
          onClick={() => navigate(row.link)}
          className="size-8 flex justify-center items-center rounded-(--radius-pill) text-(color:--color-text-secondary) cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed hover:bg-(color:--color-primary-soft) hover:text-(color:--color-primary)"
        >
          <img src="/picture/eye.svg" className="w-[22px] h-[12px] opacity-80" />
        </button>
      ),
    },
  ];

  return (
    <>
      {error && <p className="text-(color:--color-danger) mb-(--space-2)">{error}</p>}

      <DataTable
        filters={filters}
        activeFilter={type}
        onFilterChange={setType}
        emptyText={rows === null ? t("comments.loading") : t("comments.empty")}
        columns={columns}
        rows={rows || []}
      />
    </>
  );
};

export default MyComments;
