
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useFormik } from "formik";
import { getTickets, createTicket, getTicketChat, getSeenCounts, countSupportMessages } from "../../api/tickets.js";
import { ticketSchema } from "../../validation.js";
import { formatDate } from "../../i18n/config.js";
import { solidButton } from "../../styles/buttons.js";
import { fieldInput } from "../../styles/inputs.js";
import DataTable, { Badge } from "./components/DataTable.jsx";
import TicketChat from "./components/TicketChat.jsx";
import { success } from "../../shared/components/feedback.jsx";

const labelClass = "text-(length:--font-size-sm) text-(color:--color-text-secondary)";
const errorClass = "text-(length:--font-size-xs) text-(color:--color-danger)";

const Tickets = () => {
  const { t } = useTranslation("panel");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [openTicket, setOpenTicket] = useState(null);

  const toRow = (item, detail, seen) => {
    const supportCount = countSupportMessages(detail);
    const answered = supportCount > 0;

    return {
      id: item.id,
      title: item.problem,
      date: item.insetDate ? formatDate(item.insetDate) : "",
      done: item.isDone,
      answered,
      unread: Math.max(0, supportCount - (seen[item.id] ?? 0)),
      status: item.isDone ? t("tickets.closed") : answered ? t("tickets.answered") : t("tickets.pending"),
    };
  };

  const loadTickets = () =>
    getTickets()
      .then(async (data) => {
        const sorted = [...data].sort((a, b) => new Date(b.insetDate) - new Date(a.insetDate));

        setRows(sorted.map((item) => toRow(item, null, {})));
        setLoading(false);

        const details = await Promise.all(sorted.map((item) => getTicketChat(item.id).catch(() => null)));
        const seen = getSeenCounts();
        setRows(sorted.map((item, i) => toRow(item, details[i], seen)));
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));

  useEffect(() => {
    loadTickets();
  }, []);

  const formik = useFormik({
    initialValues: { title: "", message: "" },
    validationSchema: ticketSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        await createTicket(values.title, values.message);
        success();
        resetForm();
        setShowForm(false);
        loadTickets();
      } catch (err) {
        setError(err.message);
      }
    },
  });

  const fieldError = (name) => formik.touched[name] && formik.errors[name];

  if (openTicket) {
    return (
      <TicketChat
        ticketId={openTicket.id}
        onBack={() => {
          setOpenTicket(null);
          loadTickets();
        }}
      />
    );
  }

  const columns = [
    { title: t("tickets.ticketTitle"), key: "title" },
    { title: t("tickets.date"), key: "date" },
    { title: t("tickets.status"), render: (row) => <Badge text={row.status} ok={row.done || row.answered} /> },
    {
      title: t("tickets.newReplies"),
      render: (row) =>
        row.unread > 0 ? (
          <span className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1 rounded-full bg-(color:--color-danger) text-(color:--color-text-inverse) text-(length:--font-size-xs) font-bold">
            {row.unread}
          </span>
        ) : (
          <span className="text-(color:--color-text-secondary)">-</span>
        ),
    },
  ];

  return (
    <div className="flex-1 flex flex-col gap-(--space-4)">
      <div className="flex flex-col gap-(--space-4) p-(--space-4) rounded-(--radius-md) bg-(color:--color-bg-soft) shadow-(--shadow-soft)">
        <div className="flex justify-between items-center">
          <h2 className="text-(length:--font-size-lg) font-bold text-(color:--color-text-primary)">
            {t("tickets.title")}
          </h2>

          <button
            type="button"
            onClick={() => setShowForm((prev) => !prev)}
            className={`${solidButton} px-5`}
          >
            {showForm ? t("tickets.cancel") : t("tickets.new")}
          </button>
        </div>

        {showForm && (
          <form onSubmit={formik.handleSubmit} className="flex flex-col gap-4 border-t pt-4">
            <div className="flex flex-col gap-2">
              <label className={labelClass}>{t("tickets.ticketTitle")}</label>
              <input
                type="text"
                {...formik.getFieldProps("title")}
                placeholder={t("tickets.subject")}
                className={fieldInput}
              />
              {fieldError("title") && <p className={errorClass}>{formik.errors.title}</p>}
            </div>

            <div className="flex flex-col gap-2">
              <label className={labelClass}>{t("tickets.message")}</label>
              <textarea
                rows={5}
                {...formik.getFieldProps("message")}
                placeholder={t("tickets.messagePlaceholder")}
                className={`${fieldInput} h-auto py-3 resize-none`}
              />
              {fieldError("message") && <p className={errorClass}>{formik.errors.message}</p>}
            </div>

            <div className="flex justify-end">
              <button type="submit" disabled={formik.isSubmitting} className={`${solidButton} w-48`}>
                {formik.isSubmitting ? t("tickets.sending") : t("tickets.send")}
              </button>
            </div>
          </form>
        )}
      </div>

      {error && <p className="text-(color:--color-danger)">{error}</p>}
      <DataTable columns={columns} rows={rows} loading={loading} onRowClick={setOpenTicket} />
    </div>
  );
};

export default Tickets;
