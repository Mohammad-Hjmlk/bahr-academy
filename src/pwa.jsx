import { toast } from "react-toastify";
import i18n from "./i18n/config.js";

const text = {
  fa: {
    offline: "اینترنت قطع شد؛ محتوای ذخیره‌شده نمایش داده می‌شود.",
    online: "اینترنت دوباره وصل شد.",
    install: "نصب اپلیکیشن بحر روی دستگاهت؟",
    installButton: "نصب",
    update: "نسخه جدید آماده است.",
    updateButton: "به‌روزرسانی",
  },
  en: {
    offline: "You are offline; showing saved content.",
    online: "You are back online.",
    install: "Install the Bahr app on your device?",
    installButton: "Install",
    update: "A new version is available.",
    updateButton: "Update",
  },
};

const t = (key) => (text[i18n.language] ?? text.fa)[key];
const DISMISS_KEY = "pwaInstallDismissed";

const ActionToast = ({ message, label, onClick }) => (
  <div className="flex items-center justify-between gap-3">
    <span>{message}</span>
    <button type="button" onClick={onClick} className="shrink-0 cursor-pointer rounded-full bg-(color:--color-primary) px-3 py-1 text-xs font-bold text-white">
      {label}
    </button>
  </div>
);

export const registerPWA = () => {
  // وضعیت اینترنت
  window.addEventListener("offline", () => toast.warn(t("offline")));
  window.addEventListener("online", () => toast.success(t("online")));

  // دکمه نصب (کروم/اج/اندروید). روی iOS این رویداد وجود نداره؛ از Share > Add to Home Screen استفاده می‌شه
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    if (localStorage.getItem(DISMISS_KEY)) return;

    toast.info(
      ({ closeToast }) => (
        <ActionToast
          message={t("install")}
          label={t("installButton")}
          onClick={async () => {
            closeToast();
            event.prompt();
            await event.userChoice;
          }}
        />
      ),
      { autoClose: false, onClose: () => localStorage.setItem(DISMISS_KEY, "1") }
    );
  });

  // Service Worker فقط در نسخه build (تا موقع توسعه کش دردسر درست نکنه)
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;

  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").then((registration) => {
      registration.addEventListener("updatefound", () => {
        const worker = registration.installing;
        worker?.addEventListener("statechange", () => {
          if (worker.state === "installed" && navigator.serviceWorker.controller) {
            toast.info(
              ({ closeToast }) => (
                <ActionToast message={t("update")} label={t("updateButton")} onClick={() => { closeToast(); window.location.reload(); }} />
              ),
              { autoClose: false }
            );
          }
        });
      });
    });
  });
};