import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useTranslation } from "react-i18next";
import i18n from "../../i18n/config.js";

export const Success = () => {
  const { i18n: i18nInstance } = useTranslation();

  return (
    <ToastContainer
      position="top-right"
      autoClose={2000}
      hideProgressBar={false}
      closeOnClick
      rtl={i18nInstance.dir() === "rtl"}
      pauseOnHover
      theme="light"
      toastClassName="!bg-[#ffffff] !text-[#15803d] !rounded-[10px] !shadow-[0_8px_24px_rgba(0,0,0,0.12)] !w-[230px] !h-[55px] !min-h-0"
      progressClassName="!bg-[#16a34a]"
    />
  );
};

export const success = (message) => toast.success(message || i18n.t("feedback.success"));
export const error = (message) => toast.error(message || i18n.t("errors.requestFailed"));


export const Loading = ({ className = "", size = "h-16 w-16" }) => {
  const { t } = useTranslation();

  return (
    <div role="status" className={`flex justify-center py-(--space-4) ${className}`}>
      <img src="/picture/loading.svg" alt={t("feedback.loadingAlt")} className={size} />
    </div>
  );
};