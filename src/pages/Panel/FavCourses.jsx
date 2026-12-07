
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { getFavoriteCourses, delFavCourse } from "../../api/panel.js";
import { BASE_URL } from "../../api/client.js";
import { formatDate, formatNumber } from "../../i18n/config.js";
import DataTable, { NameCell } from "./components/DataTable.jsx";
import CourseModal from "../../shared/components/CourseModal.jsx";

const FavCourses = () => {
  const { t } = useTranslation("panel");
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    getFavoriteCourses()
      .then((data) => {
        const list = data.favoriteCourseDto ?? [];

        setRows(
          list.map((item) => ({
            id: item.favoriteId,
            courseId: item.courseId,
            image: item.imageAddress?.replace("http://87.107.5.212:3001", BASE_URL).replace("http://", "https://"),
            name: item.courseTitle,
            teacher: item.teacherName,
            startDate: item.course?.startTime ? formatDate(item.course.startTime) : "",
            price: `${formatNumber(item.cost)} ${t("reserves.currency")}`,
          }))
        );
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async () => {
    const { id, courseId } = deleting;
    setDeleting(null);

    try {
      await delFavCourse(id);
      localStorage.removeItem(`courseFavorite:${courseId}`);
      setRows((prev) => prev.filter((row) => row.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const columns = [
    { title: t("favCourses.courseName"), render: (row) => <NameCell image={row.image} name={row.name} /> },
    { title: t("favCourses.teacher"), key: "teacher" },
    { title: t("favCourses.startDate"), key: "startDate" },
    { title: t("favCourses.price"), key: "price" },
    {
      title: t("favCourses.operations"),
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
        title={t("favCourses.deleteTitle")}
        actions={[
          { label: t("favCourses.confirm"), variant: "danger", onClick: handleDelete },
          { label: t("favCourses.cancel"), variant: "outline", onClick: () => setDeleting(null) },
        ]}
      />
    </>
  );
};

export default FavCourses;
