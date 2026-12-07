import { useFormik } from "formik";
import { useTranslation } from "react-i18next";
import { commentsApi } from "../../../api/comments.js";
import { success, error } from "../feedback.jsx";

const inputClass =
  "h-[45px] rounded-[var(--radius-md)] border border-[var(--color-secondary)] bg-[var(--color-bg)] px-4 text-[length:var(--font-size-sm)] outline-none placeholder:text-[var(--color-text-secondary)] focus:border-[var(--color-border-focus)]";

const CommentForm = ({ type, targetId, onSent }) => {
  const { t } = useTranslation();

  const formik = useFormik({
    initialValues: { Title: "", Describe: "" },
    onSubmit: async (values, { resetForm }) => {
      try {
        await commentsApi[type].addComment({
          targetId,
          title: values.Title,
          describe: values.Describe,
        });
        resetForm();
        success(t("comments.form.submitted"));
        onSent();
      }
      catch (err) { error(err.message);  }
    },
  });

  return (
    <div className="mt-6 rounded-[var(--radius-md)] border border-[var(--color-secondary)] bg-[var(--color-bg-muted)] p-4">
      <p className="text-[length:var(--font-size-base)] font-bold text-[var(--color-primary)]">
        {t("comments.form.heading")}
      </p>

      <div className="mt-3 flex items-center gap-3 max-[700px]:flex-col max-[700px]:items-stretch">
        <input
          {...formik.getFieldProps("Title")}
          placeholder={t("comments.form.titlePlaceholder")}
          className={`${inputClass} w-[25%] max-[700px]:w-full`}
        />
        <input
          {...formik.getFieldProps("Describe")}
          placeholder={t("comments.form.bodyPlaceholder")}
          className={`${inputClass} flex-1`}
        />
        <button
          type="submit"
          onClick={formik.handleSubmit}
         disabled={
                  formik.isSubmitting ||
                  !formik.values.Title.trim() ||
                  !formik.values.Describe.trim()
                }
          className="h-[45px] cursor-pointer rounded-[var(--radius-pill)] bg-[var(--color-primary)] px-8 text-[length:var(--font-size-sm)] font-semibold text-[var(--color-text-inverse)] shadow-[var(--shadow-card)] hover:bg-[var(--color-primary-hover)] disabled:cursor-default disabled:opacity-50"
        >
          {formik.isSubmitting ? t("status.sending") : t("comments.form.submit")}
        </button>
      </div>
    </div>
  );
};

export default CommentForm;