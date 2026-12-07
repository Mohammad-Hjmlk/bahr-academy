
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { getMyCourses } from "../../api/panel.js";
import { BASE_URL } from "../../api/client.js";
import { formatNumber } from "../../i18n/config.js";
import DataTable, { Badge, NameCell } from "./components/DataTable.jsx";

const fixImage = (url) => url?.replace("http://87.107.5.212:3001", BASE_URL).replace("http://", "https://");

const MyCourses = () => {
  const { t } = useTranslation("panel");
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyCourses()
      .then((data) => {
        const list = data.listOfMyCourses ?? [];

        setRows(
          list.map((item) => ({
            id: item.id,
            image: fixImage(item.imageAddress ?? item.image),
            name: item.courseTitle,
            teacher: item.teacherName ?? item.teacher ?? "-",
            price: item.cost != null ? `${formatNumber(item.cost)} ${t("reserves.currency")}` : "-",
            paid: !!item.paymentStatus && item.paymentStatus !== "پرداخت نشده",
          }))
        );
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const columns = [
    { title: t("courses.courseName"), render: (row) => <NameCell image={row.image} name={row.name} /> },
    { title: t("courses.teacher"), key: "teacher" },
    { title: t("courses.price"), key: "price" },
    { title: t("courses.paymentStatus"), render: (row) => <Badge text={row.paid ? t("courses.paid") : t("courses.unpaid")} ok={row.paid} /> },
  ];

  return (
    <>
      {error && <p className="text-(color:--color-danger) mb-(--space-2)">{error}</p>}
      <DataTable columns={columns} rows={rows} loading={loading} />
    </>
  );
};

export default MyCourses;
