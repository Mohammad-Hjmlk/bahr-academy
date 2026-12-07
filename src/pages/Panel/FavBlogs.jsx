
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { getFavoriteNews, delFavNews } from "../../api/panel.js";
import { BASE_URL } from "../../api/client.js";
import { formatDate } from "../../i18n/config.js";
import DataTable, { NameCell } from "./components/DataTable.jsx";
import CourseModal from "../../shared/components/CourseModal.jsx";

const FavBlogs = () => {
  const { t } = useTranslation("panel");
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    getFavoriteNews()
      .then((data) => {
        const list = Array.isArray(data) ? data : Object.values(data).find(Array.isArray) ?? [];

        setRows(
          list.map((item) => ({
            id: item.favoriteId,
            newsId: item.newsId,
            image: item.currentImageAddress?.replace("http://87.107.5.212:3001", BASE_URL).replace("http://", "https://"),
            name: item.title,
            author: item.addUserFullName,
            date: item.insertDate ? formatDate(item.insertDate) : "",
            category: item.newsCatregoryName,
          }))
        );
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async () => {
    const { id, newsId } = deleting;
    setDeleting(null);

    try {
      await delFavNews(id);
      localStorage.removeItem(`newsFavorite:${newsId}`);
      setRows((prev) => prev.filter((row) => row.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const columns = [
    { title: t("favBlogs.blogName"), render: (row) => <NameCell image={row.image} name={row.name} /> },
    { title: t("favBlogs.author"), key: "author" },
    { title: t("favBlogs.date"), key: "date" },
    { title: t("favBlogs.category"), key: "category" },
    {
      title: t("favBlogs.operations"),
      render: (row) => (
        <div className="flex items-center gap-(--space-2)">
          <button type="button" onClick={() => setDeleting(row)} className="group size-8 flex justify-center items-center cursor-pointer">
            <img src="/picture/fluent--delete-48-regular.svg" className={`w-[18px] ${deleting === row ? "hidden" : "group-hover:hidden"}`} />
            <img src="/picture/fluent--delete-48-regular (1).svg" className={`w-[18px] ${deleting === row ? "block" : "hidden group-hover:block"}`} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      {error && <p className="text-(color:--color-danger) mb-(--space-2)">{error}</p>}
      <DataTable columns={columns} rows={rows} loading={loading} />

      <CourseModal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title={t("favBlogs.deleteTitle")}
        actions={[
          { label: t("favBlogs.confirm"), variant: "danger", onClick: handleDelete },
          { label: t("favBlogs.cancel"), variant: "outline", onClick: () => setDeleting(null) },
        ]}
      />
    </>
  );
};

export default FavBlogs;
