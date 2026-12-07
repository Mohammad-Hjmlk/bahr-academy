import { useState } from "react";
import { useFormik } from "formik";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { sendCode, verifyCode, register } from "../../api/auth.js";
import { sendCodeSchema, verifyCodeSchema, registerSchema } from "../../validation.js";
import { routes } from "../../routes.js";
import Stepper from "./Stepper.jsx";
import { auth } from "./authStyles.js";
import { signSteps, translateSteps } from "./steps.js";

const schemas = [sendCodeSchema, verifyCodeSchema, registerSchema];

const Sign = () => {
  const { t } = useTranslation("auth");
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);

  const formik = useFormik({
    initialValues: { gmail: "", verifyCode: "", phoneNumber: "", password: "" },
    validationSchema: schemas[currentStep],
    onSubmit: async (values, { setStatus, setTouched }) => {
      setStatus({});

      try {
        if (currentStep === 0) { await sendCode(values.gmail); }          
        else if (currentStep === 1) { await verifyCode(values.verifyCode, values.gmail); }         
        else {
          await register(values.password, values.phoneNumber, values.gmail);
          navigate(routes.login);
          return;
        }

        setCurrentStep(currentStep + 1);
        setTouched({});
      } 
      catch (err) {  setStatus({ error: err.message }); } 
           
    },
  });

  const steps = translateSteps(signSteps, t);
  const step = steps[currentStep];
  const { touched, errors, status, isSubmitting } = formik;

  return (
    <div className={`${auth.page} bg-[url(/picture/1.png)] bg-no-repeat bg-position-[0%_0%] bg-size-[530px_590px] max-[700px]:bg-none`}>
      <div className={`${auth.left} w-2/5 bg-[url(/picture/computer.png)] bg-no-repeat bg-position-[100%_100%] bg-size-[450px_450px]`}></div>

      <div className={`${auth.right} w-3/5 bg-[url(/picture/2.png)] bg-no-repeat bg-position-[105%_106%] bg-size-[40%]`}>
        <span className={auth.brand}>
          <img src="/picture/logo 1.png" alt="لوگوی آکادمی" className={auth.brandLogo} />
          آکادمی کدنویسی بحر
        </span>

        <div className={`${auth.steps} mt-5 mb-[58px] mr-[190px]`}>
          <Stepper steps={steps} currentStep={currentStep} />
        </div>

        <div className={`${auth.formbox} mr-[210px] mt-[-20px]`}>
          <span className={auth.formTitle}>{step.title}</span>
          <p className={auth.formInfo}>{step.info}</p>
          <form onSubmit={formik.handleSubmit} noValidate className={`${auth.form} mt-[-50px]`}>
            <label className={auth.label}>{step.label}</label>

            {currentStep === 0 && (
              <>
                <input
                  type="email"
                  {...formik.getFieldProps("gmail")}
                  placeholder={t("fields.emailPlaceholder")}
                  className={auth.input}
                />
                {touched.gmail && errors.gmail && <p role="alert">{errors.gmail}</p>}
              </>
            )}

            {currentStep === 1 && (
              <>
                <input
                  type="tel"
                  {...formik.getFieldProps("phoneNumber")}
                  placeholder={t("sign.phonePlaceholder")}
                  className={auth.input}
                />
                {touched.phoneNumber && errors.phoneNumber && <p role="alert">{errors.phoneNumber}</p>}

                <label className={auth.label}>{t("sign.codeLabel")}</label>
                <input
                  type="text"
                  {...formik.getFieldProps("verifyCode")}
                  placeholder={t("sign.codePlaceholder")}
                  className={auth.input}
                />
              </>
            )}

            {currentStep === 2 && (
              <>
                <input
                  type="email"
                  {...formik.getFieldProps("gmail")}
                  placeholder={t("fields.emailPlaceholder")}
                  className={auth.input}
                />
                {touched.gmail && errors.gmail && <p role="alert">{errors.gmail}</p>}

                <label className={auth.label}>{t("fields.password")}</label>
                <input
                  type="password"
                  {...formik.getFieldProps("password")}
                  placeholder={t("fields.passwordPlaceholder")}
                  className={auth.input}
                />
                {touched.password && errors.password && <p role="alert">{errors.password}</p>}
              </>
            )}

            {status?.error && <p role="alert">{status.error}</p>}

            <button type="submit" disabled={isSubmitting} className={auth.button}>
              {isSubmitting ? t("common:status.pleaseWait") : step.buttonText}
            </button>
          </form>
          <div className={auth.account}>
            <p className={auth.accountText}>{t("sign.hasAccount")}</p>
            <Link to={routes.login} className={auth.accountLink}>{t("sign.login")}</Link>
          </div>
          <Link to={routes.home} className={auth.home}>
            صفحه اصلی
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Sign;