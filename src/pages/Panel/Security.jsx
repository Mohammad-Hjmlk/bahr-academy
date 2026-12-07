
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useFormik } from "formik";
import { getSecurityInfo, changePassword, editSecurity } from "../../api/panel.js";
import { getUser } from "../../shared/account.js";
import { solidButton } from "../../styles/buttons.js";
import { fieldInput } from "../../styles/inputs.js";

const labelClass = "text-(length:--font-size-sm) text-(color:--color-text-secondary)";

const Security = () => {
  const { t } = useTranslation("panel");
  const [message, setMessage] = useState({ type: "", text: "" });

  const passwordForm = useFormik({
    initialValues: { oldPassword: "", newPassword: "" },
    onSubmit: async (values, { resetForm }) => {
      setMessage({ type: "", text: "" });

      if (!values.oldPassword || !values.newPassword) {
        setMessage({ type: "error", text: t("security.emptyPassword") });
        return;
      }

      try {
        await changePassword(values.oldPassword, values.newPassword);
        setMessage({ type: "success", text: t("security.passwordChanged") });
        resetForm();
      } catch (err) {
        setMessage({ type: "error", text: err.message });
      }
    },
  });

  const securityForm = useFormik({
    initialValues: {
      twoStepAuth: false,
      telegramUsername: "",
      recoveryEmail: getUser()?.email || "",
    },
    onSubmit: async (values) => {
      setMessage({ type: "", text: "" });

      try {
        await editSecurity(false, values.recoveryEmail.trim(), values.telegramUsername.replace(/^@/, "").trim());
        setMessage({ type: "success", text: t("security.securitySaved") });
      } catch (err) {
        setMessage({ type: "error", text: err.message });
      }
    },
  });

  useEffect(() => {
    getSecurityInfo()
      .then((data) => {
        securityForm.setValues({
          twoStepAuth: data?.twoStepAuth || false,
          telegramUsername: data?.userTelegrams || "",
          recoveryEmail: data?.recoveryEmail || getUser()?.email || "",
        });
      })
      .catch((err) => setMessage({ type: "error", text: err.message }));
  }, []);

  return (
    <div className="flex-1 flex flex-col gap-(--space-4) p-(--space-4) rounded-(--radius-md) bg-(color:--color-bg-soft) shadow-(--shadow-soft) w-full">
      <h2 className="text-(length:--font-size-lg) font-bold text-(color:--color-text-primary) border-b pb-2">
        {t("security.title")}
      </h2>

      {message.text && (
        <div
          className={`p-3 rounded-md text-(length:--font-size-sm) ${
            message.type === "error"
              ? "bg-(color:--color-danger-soft) text-(color:--color-danger-strong)"
              : "bg-(color:--color-success-soft) text-(color:--color-success-strong)"
          }`}
        >
          {message.text}
        </div>
      )}

      <form onSubmit={passwordForm.handleSubmit} className="flex flex-col gap-4 mt-2 w-full">
        <h3 className="font-bold text-(color:--color-primary)">{t("security.changePassword")}</h3>

        <div className="flex flex-col lg:flex-row items-start lg:items-end justify-between gap-4 w-full">
          <div className="flex flex-col gap-2 w-full lg:w-[30%]">
            <label className={labelClass}>{t("security.oldPassword")}</label>
            <input
              type="password"
              {...passwordForm.getFieldProps("oldPassword")}
              placeholder={t("security.oldPlaceholder")}
              className={fieldInput}
            />
          </div>

          <div className="flex flex-col gap-2 w-full lg:w-[30%]">
            <label className={labelClass}>{t("security.newPassword")}</label>
            <input
              type="password"
              {...passwordForm.getFieldProps("newPassword")}
              placeholder={t("security.newPlaceholder")}
              className={fieldInput}
            />
          </div>

          <div className="w-full lg:w-auto">
            <button
              type="submit"
              disabled={passwordForm.isSubmitting}
              className={`${solidButton} w-full lg:w-40`}
            >
              {passwordForm.isSubmitting ? t("security.saving") : t("security.changePassword")}
            </button>
          </div>
        </div>
      </form>

      <div className="flex flex-col gap-4 mt-6 border-t pt-6">
        <h3 className="font-bold text-(color:--color-primary)">{t("security.securitySettings")}</h3>
        <p className="text-(length:--font-size-xs) text-(color:--color-text-secondary) leading-6">
          {t("security.description")}
        </p>

        <div className="flex flex-col md:flex-row gap-4 w-full">
          <div className="flex flex-col gap-2 w-full md:w-[45%]">
            <label className={labelClass}>{t("security.recoveryEmail")}</label>
            <input
              type="email"
              value={securityForm.values.recoveryEmail}
              readOnly
              className={`${fieldInput} opacity-70 cursor-not-allowed`}
            />
          </div>

          <div className="flex flex-col gap-2 w-full md:w-[45%]">
            <label className={labelClass}>{t("security.telegram")}</label>
            <input
              type="text"
              value={securityForm.values.telegramUsername}
              onChange={(e) => securityForm.setFieldValue("telegramUsername", e.target.value.replace(/^@/, ""))}
              placeholder={t("security.telegramPlaceholder")}
              className={fieldInput}
            />
          </div>
        </div>

        <label className="flex items-center gap-3 mt-2 cursor-pointer w-max">
          <input
            type="checkbox"
            {...securityForm.getFieldProps({ name: "twoStepAuth", type: "checkbox" })}
            disabled={securityForm.isSubmitting}
            className="w-[20px] h-[20px] cursor-pointer accent-(color:--color-primary)"
          />
          <span className="text-(length:--font-size-sm) font-bold text-(color:--color-text-primary)">
            {t("security.twoStep")}
          </span>
        </label>

        <div className="flex justify-end mt-2">
          <button
            type="button"
            onClick={securityForm.handleSubmit}
            disabled={securityForm.isSubmitting}
            className={`${solidButton} w-48`}
          >
            {securityForm.isSubmitting ? t("security.saving") : t("security.save")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Security;
