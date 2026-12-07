import { useState } from "react";
import { useFormik } from "formik";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { login, verifyTwoStepCode } from "../../api/auth.js";
import { saveUser, popRedirect } from "../../shared/account.js";
import { loginSchema } from "../../validation.js";
import { routes } from "../../routes.js";
import { auth } from "./authStyles.js";

const Login = () => {
  const { t } = useTranslation("auth");
  const navigate = useNavigate();
  const [needTwoStep, setNeedTwoStep] = useState(false);

  const finish = (email, data) => {
    saveUser(email, data);
    navigate(popRedirect() || routes.panel);
  };

  const loginForm = useFormik({
    initialValues: { phoneOrGmail: "", password: "", rememberMe: false },
    validationSchema: loginSchema,
    onSubmit: async (values, { setStatus }) => {
      setStatus({});
      try {
        const data = await login(values.phoneOrGmail, values.password, values.rememberMe);

        if (data?.requireTwoStep || data?.needTwoStep) {
          setNeedTwoStep(true);
          return;
        }
        finish(values.phoneOrGmail, data);
      } catch (err) {
        setStatus({ error: err.message });
      }
    },
  });

  const codeForm = useFormik({
    initialValues: { verifyCode: "" },
    onSubmit: async (values, { setStatus }) => {
      try {
        const email = loginForm.values.phoneOrGmail;
        const data = await verifyTwoStepCode(email, values.verifyCode);
        finish(email, data);
      } catch (err) {
        setStatus({ error: err.message });
      }
    },
  });

  if (needTwoStep) {
    return (
      <div className={auth.page}>
        <div className={`${auth.formbox} mr-[190px] mt-5`}>
          <span className={auth.formTitle}>{t("login.twoStep.title")}</span>
          <p className={auth.formInfo}>{t("login.twoStep.info")}</p>
          <form onSubmit={codeForm.handleSubmit} className={auth.form}>
            <input
              {...codeForm.getFieldProps("verifyCode")}
              type="text"
              placeholder={t("login.twoStep.codePlaceholder")}
              disabled={codeForm.isSubmitting}
              className={`${auth.input} mt-5`}
            />
            {codeForm.status?.error && <p role="alert">{codeForm.status.error}</p>}
            <button type="submit" disabled={codeForm.isSubmitting} className={auth.button}>
              {codeForm.isSubmitting ? t("common:status.pleaseWait") : t("login.twoStep.submit")}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const { touched, errors, status, isSubmitting } = loginForm;

  return (
    <div className={auth.page}>
      <img src="/picture/L2.png" className={`${auth.sideImage} left-[10%]`} />
      <div className={`${auth.left} w-[40%] bg-(color:--color-secondary)`}></div>

      <div className={`${auth.right} w-3/5 bg-[url(/picture/L1.png)] bg-no-repeat bg-position-[110%_130%] bg-size-[35%]`}>
        <span className={auth.brand}>
          <img src="/picture/logo 1.png" alt="لوگوی آکادمی" className={auth.brandLogo} />
          آکادمی کدنویسی بحر
        </span>

        <div className={`${auth.formbox} mr-[190px] mt-5`}>
          <span className={auth.formTitle}>{t("login.title")}</span>
          <p className={auth.formInfo}>{t("login.info")}</p>
          <form onSubmit={loginForm.handleSubmit} noValidate className={`${auth.form} ${auth.formTop}`}>
            <label className={`${auth.label} ${auth.labelTop}`} htmlFor="login-input">
              {t("fields.email")}
            </label>
            <input
              id="login-input"
              type="email"
              {...loginForm.getFieldProps("phoneOrGmail")}
              placeholder={t("fields.emailPlaceholder")}
              disabled={isSubmitting}
              className={`${auth.input} ${auth.inputTop}`}
            />
            {touched.phoneOrGmail && errors.phoneOrGmail && <p role="alert">{errors.phoneOrGmail}</p>}

            <label className={`${auth.label} ${auth.labelTop}`} htmlFor="login-password">
              {t("fields.password")}
            </label>
            <input
              id="login-password"
              type="password"
              {...loginForm.getFieldProps("password")}
              placeholder={t("fields.passwordPlaceholder")}
              disabled={isSubmitting}
              className={`${auth.input} ${auth.inputTop}`}
            />
            {touched.password && errors.password && <p role="alert">{errors.password}</p>}

            <div className="flex gap-2 mt-7 pr-2">
              <input
                type="checkbox"
                className="w-[20px] h-[20px]"
                {...loginForm.getFieldProps({ name: "rememberMe", type: "checkbox" })}
              />
              <p className="text-[length:var(--font-size-sm)] font-bold">{t("login.rememberMe")}</p>
              <Link
                to={routes.recovery}
                className="rounded-[20px] text-[length:var(--font-size-2xs)] font-bold border text-[var(--color-primary)] h-[29px] w-[125px] text-center leading-[28px] mr-8"
              >
                {t("login.forgotPassword")}
              </Link>
            </div>

            {status?.error && <p role="alert">{status.error}</p>}

            <button type="submit" disabled={isSubmitting} className={auth.button}>
              {isSubmitting ? t("common:status.pleaseWait") : t("login.submit")}
            </button>
          </form>
          <div className={auth.account}>
            <p className={auth.accountText}>{t("login.noAccount")}</p>
            <Link to={routes.sign} className={auth.accountLink}>{t("login.createAccount")}</Link>
          </div>
          <Link to={routes.home} className={auth.home}>
            صفحه اصلی
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;