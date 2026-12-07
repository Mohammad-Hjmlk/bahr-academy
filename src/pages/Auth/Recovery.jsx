import { useState } from "react";
import { useFormik } from "formik";
import { Link, useParams, useNavigate } from "react-router-dom";
import { Trans, useTranslation } from "react-i18next";
import { forgetpass, reset } from "../../api/auth.js";
import { sendCodeSchema, resetSchema } from "../../validation.js";
import { routes } from "../../routes.js";
import Stepper from "./Stepper.jsx";
import { auth } from "./authStyles.js";
import { recoverySteps, translateSteps } from "./steps.js";

const Recovery = () => {
  const { t } = useTranslation("auth");
  const navigate = useNavigate();
  const params = useParams();
  const [sentTo, setSentTo] = useState("");

  const parts = (params["*"] || "").split("/").filter(Boolean);
  const token = parts[parts.length - 1] || "";
  const emailFromUrl = parts.length > 1 ? decodeURIComponent(parts[0]) : "";
  const isReset = Boolean(token && emailFromUrl);

  const requestForm = useFormik({
    initialValues: { gmail: "" },
    validationSchema: sendCodeSchema,
    onSubmit: async (values, { setStatus, resetForm }) => {
      setStatus({});
      try {
        const email = values.gmail.trim();
        const baseUrl = `${window.location.origin}${routes.recovery}/${encodeURIComponent(email)}`;

        await forgetpass(values.gmail, baseUrl);
        resetForm();
        setSentTo(email);
      } catch (err) {
        setStatus({ error: err.message });
      }
    },
  });

  const resetForm = useFormik({
    initialValues: { newPassword: "", confirm: "" },
    validationSchema: resetSchema,
    onSubmit: async (values, { setStatus }) => {
      setStatus({});
      try {
        await reset(emailFromUrl.trim(), values.newPassword, token);
        setStatus({ success: t("recovery.success") });
        setTimeout(() => navigate(routes.login), 2000);
      } catch (err) {
        setStatus({ error: err.message });
      }
    },
  });

  const steps = translateSteps(recoverySteps, t);
  const step = steps[isReset ? 1 : 0];

  return (
    <div className={auth.page}>
      <img src="/picture/L3.png" className={`${auth.sideImage} left-[12%]`} />
      <div className={`${auth.left} w-[35%] bg-(color:--color-secondary)`}></div>

      <div className={`${auth.right} w-[65%] bg-[url(/picture/L1.png)] bg-no-repeat bg-position-[110%_130%] bg-size-[35%]`}>
        <span className={auth.brand}>
          <img src="/picture/logo 1.png" alt="لوگوی آکادمی" className={auth.brandLogo} />
          آکادمی کدنویسی بحر
        </span>

        <div className={`${auth.steps} max-w-[450px] justify-between mb-10 mr-[150px]`}>
          <Stepper steps={steps} currentStep={isReset ? 1 : 0} />
        </div>

        <div className={`${auth.formbox} mr-[160px] mt-[-20px]`}>
          <span className={auth.formTitle}>{step.title}</span>
          <p className={auth.formInfo}>{step.info}</p>
          {!isReset && sentTo && (
            <div className={`${auth.form} ${auth.formTop}`}>
              <p role="status" className={auth.success}>
                <Trans
                  i18nKey="recovery.linkSent"
                  ns="auth"
                  values={{ email: sentTo }}
                  components={{ email: <span dir="ltr" className="font-bold" /> }}
                />
              </p>
              <p>{t("recovery.checkInbox")}</p>
              <button type="button" onClick={() => setSentTo("")} className={auth.button}>
                {t("recovery.resend")}
              </button>
            </div>
          )}

          {!isReset && !sentTo && (
            <form onSubmit={requestForm.handleSubmit} noValidate className={`${auth.form} ${auth.formTop}`}>
              <label className={`${auth.label} ${auth.labelTop}`} htmlFor="recovery-input">{t("fields.email")}</label>
              <input
                id="recovery-input"
                type="email"
                {...requestForm.getFieldProps("gmail")}
                placeholder={t("fields.emailPlaceholder")}
                disabled={requestForm.isSubmitting}
                className={`${auth.input} ${auth.inputTop}`}
              />
              {requestForm.touched.gmail && requestForm.errors.gmail && (
                <p role="alert">{requestForm.errors.gmail}</p>
              )}

              {requestForm.status?.error && <p role="alert">{requestForm.status.error}</p>}

              <button type="submit" disabled={requestForm.isSubmitting} className={auth.button}>
                {requestForm.isSubmitting ? t("common:status.pleaseWait") : t("recovery.sendLink")}
              </button>
            </form>
          )}

          {isReset && (
            <form onSubmit={resetForm.handleSubmit} noValidate className={`${auth.form} ${auth.formTop}`}>
              <label className={`${auth.label} ${auth.labelTop}`} htmlFor="reset-email">{t("fields.email")}</label>
              <input
                id="reset-email"
                type="email"
                value={emailFromUrl}
                readOnly
                className={`${auth.input} ${auth.inputLocked}`}
              />

              <label className={`${auth.label} ${auth.labelTop}`} htmlFor="new-pass">{t("recovery.newPassword")}</label>
              <input
                id="new-pass"
                type="password"
                {...resetForm.getFieldProps("newPassword")}
                placeholder={t("recovery.newPasswordPlaceholder")}
                disabled={resetForm.isSubmitting}
                className={`${auth.input} ${auth.inputTop}`}
              />
              {resetForm.touched.newPassword && resetForm.errors.newPassword && (
                <p role="alert">{resetForm.errors.newPassword}</p>
              )}

              <label className={`${auth.label} ${auth.labelTop}`} htmlFor="confirm-pass">{t("recovery.confirmPassword")}</label>
              <input
                id="confirm-pass"
                type="password"
                {...resetForm.getFieldProps("confirm")}
                placeholder={t("recovery.confirmPasswordPlaceholder")}
                disabled={resetForm.isSubmitting}
                className={`${auth.input} ${auth.inputTop}`}
              />
              {resetForm.touched.confirm && resetForm.errors.confirm && (
                <p role="alert">{resetForm.errors.confirm}</p>
              )}

              {resetForm.status?.error && <p role="alert">{resetForm.status.error}</p>}
              {resetForm.status?.success && (
                <p role="alert" className={auth.success}>{resetForm.status.success}</p>
              )}

              <button type="submit" disabled={resetForm.isSubmitting} className={auth.button}>
                {resetForm.isSubmitting ? t("common:status.pleaseWait") : t("recovery.changePassword")}
              </button>
            </form>
          )}
          {!isReset && (
            <div className={auth.account}>
              <p className={auth.accountText}>{t("login.noAccount")}</p>
              <Link to={routes.sign} className={auth.accountLink}>{t("login.createAccount")}</Link>
            </div>
          )}

          <Link to={isReset ? routes.recovery : routes.home} className={auth.home}>
            {isReset ? t("common:actions.back") : "صفحه اصلی"}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Recovery;