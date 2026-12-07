
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { BASE_URL } from "../../api/client.js";
import { formatDate } from "../../i18n/config.js";
import DataTable, { Badge, NameCell } from "./components/DataTable.jsx";
import CourseModal from "../../shared/components/CourseModal.jsx";
import { getReserves, getMyCourses, deleteReserve, payStepOne } from "../../api/panel.js";
import { routes } from "../../routes.js";

const Reserves = () => {
  const { t } = useTranslation("panel");
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    // accept یعنی رزرو تأیید شده؛ وضعیت پرداخت رو از «دوره من» (با همون reserveId) می‌گیریم
    Promise.all([getReserves(), getMyCourses().catch(() => ({}))])
      .then(([data, mine]) => {
        const courses = mine.listOfMyCourses ?? [];

        setRows(
          [...data]
            .sort((a, b) => new Date(b.insertDate) - new Date(a.insertDate))
            .map((item) => {
              const status = courses.find((course) => course.reserveId === item.reserveId)?.paymentStatus;
              return { ...item, paid: !!status && status !== "پرداخت نشده" };
            })
        );
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async () => {
    const id = deleting.reserveId;
    setDeleting(null);
    try {
      await deleteReserve(id);
      setRows((prev) => prev.filter((row) => row.reserveId !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  const handlePay = async () => {
    const paymentTab = window.open("", "_blank");

    if (paymentTab) {
      paymentTab.document.write(`
        <html lang="${document.documentElement.lang}" dir="${document.documentElement.dir}">
          <head>
            <meta charset="UTF-8" />
            <title>${t("reserves.gatewayTitle")}</title>
          </head>
          <body style="font-family:sans-serif;display:flex;justify-content:center;align-items:center;height:100vh;background:#f8fafc;">
            <div style="text-align:center">
              <h3>${t("reserves.gatewayHeading")}</h3>
              <p>${t("reserves.gatewayWait")}</p>
            </div>
          </body>
        </html>
      `);
      paymentTab.document.close();
    }

    try {
      const data = await payStepOne(
        selected.reserveId,
        `${window.location.origin}${routes.panel}/MyCourses`
      );

      const url = typeof data === "string"
        ? data
        : Object.values(data ?? {}).find(
            (v) => typeof v === "string" && v.startsWith("http")
          );

      if (!url) throw new Error(t("reserves.gatewayError"));

      localStorage.setItem("payingReserve", selected.reserveId);

      if (paymentTab) {
        paymentTab.location.href = url;
      } else {
        window.location.href = url;
      }
    } catch (err) {
      if (paymentTab) paymentTab.close();

      setError(err.message);
      setSelected(null);
    }
  };

  const columns = [
    {
      title: t("reserves.courseName"),
      render: (row) => (
        <button type="button" onClick={() => setSelected(row)} className="cursor-pointer text-right hover:opacity-70">
          <NameCell image={row.image?.replace("http://87.107.5.212:3001", BASE_URL).replace("http://", "https://")} name={row.courseName} />
        </button>
      ),
    },
    { title: t("reserves.teacher"), key: "teacher" },
    { title: t("reserves.date"), render: (row) => formatDate(row.insertDate) },
    { title: t("reserves.status"), render: (row) => <Badge text={row.accept ? t("reserves.approved") : t("reserves.pending")} ok={row.accept} /> },
    { title: t("reserves.paymentStatus"), render: (row) => <Badge text={row.paid ? t("reserves.paid") : t("reserves.unpaid")} ok={row.paid} /> },
    {
      title: t("reserves.operations"),
      render: (row) => (
        <div className="flex items-center gap-(--space-2)">
          {/* دکمهٔ چشم خودت اینجا */}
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
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.courseName}
        image={selected?.image?.replace("http://87.107.5.212:3001", BASE_URL).replace("http://", "https://")}
        details={[
          { label: t("reserves.teacher"), value: selected?.teacher },
          { label: t("reserves.date"), value: selected && formatDate(selected.insertDate) },
          { label: t("reserves.status"), value: <Badge text={selected?.accept ? t("reserves.approved") : t("reserves.pending")} ok={selected?.accept} /> },
          { label: t("reserves.paymentStatus"), value: <Badge text={selected?.paid ? t("reserves.paid") : t("reserves.unpaid")} ok={selected?.paid} /> },
        ]}
        actions={[
          { label: t("reserves.pay"), onClick: handlePay, disabled: !selected?.accept || selected?.paid },
          { label: t("reserves.close"), variant: "outline", onClick: () => setSelected(null) },
        ]}
      />

      <CourseModal
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title={t("reserves.deleteTitle")}
        actions={[
          { label: t("reserves.confirm"), variant: "danger", onClick: handleDelete },
          { label: t("reserves.cancel"), variant: "outline", onClick: () => setDeleting(null) },
        ]}
      />
    </>
  );
};

export default Reserves;
