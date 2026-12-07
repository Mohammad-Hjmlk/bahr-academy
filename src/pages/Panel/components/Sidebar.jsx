
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { routes } from "../../../routes.js";

const itemBase =
  "h-[36px] flex items-center justify-between px-(--space-3) rounded-(--radius-pill) text-(length:--font-size-base) font-medium font-(family-name:--font-dana) cursor-pointer max-[700px]:h-[44px]";

const Sidebar = ({ menu, activeId, setActiveId, onLogout, badges = {}, open = false, onClose = () => {} }) => {
  const { t } = useTranslation("panel");

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <div
        onClick={onClose}
        aria-hidden="true"
        className={`hidden max-[700px]:block fixed inset-0 z-40 bg-black/40 transition-opacity duration-200 ${
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      />

      <aside
        className={`w-[320px] h-full shrink-0 overflow-y-auto overscroll-contain flex flex-col gap-(--space-6) p-(--space-5) rounded-(--radius-lg) bg-(color:--color-bg-soft) shadow-(--shadow-soft)
          max-[700px]:fixed max-[700px]:top-0 max-[700px]:right-0 max-[700px]:bottom-0 max-[700px]:z-50 max-[700px]:h-auto max-[700px]:w-[280px] max-[700px]:max-w-[85vw] max-[700px]:gap-(--space-4) max-[700px]:rounded-none max-[700px]:rounded-l-(--radius-lg) max-[700px]:transition-[transform,visibility] max-[700px]:duration-200
          ${open ? "max-[700px]:translate-x-0 max-[700px]:visible" : "max-[700px]:translate-x-full max-[700px]:invisible"}`}
      >
        <div className="flex items-center justify-between gap-(--space-2)">
          <span className="flex items-center gap-(--space-2) text-(color:--color-primary) text-(length:--font-size-lg) font-semibold font-(family-name:--font-kalameh) max-[700px]:text-(length:--font-size-base)">
            <img src="/picture/logo 1.png" className="w-[50px] h-[46px] max-[700px]:w-[40px] max-[700px]:h-[37px]" />
            {t("common.academyName")}
          </span>

          <button
            type="button"
            onClick={onClose}
            aria-label={t("common.closeMenu")}
            className="hidden max-[700px]:flex shrink-0 size-[36px] justify-center items-center rounded-full bg-(color:--color-bg-muted) text-(color:--color-text-primary) cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 flex flex-col gap-(--space-2) max-[700px]:flex-none">
          <Link
            to={routes.home}
            className={`${itemBase} hidden max-[700px]:flex justify-start gap-(--space-2) text-(color:--color-text-primary) hover:bg-(color:--color-bg-muted)`}
          >
            
            {t("common.home")}
          </Link>

          {menu.map((item) => (
            <p
              key={item.id}
              onClick={() => {
                setActiveId(item.id);
                onClose();
              }}
              className={`${itemBase} ${
                item.id === activeId
                  ? "bg-(color:--color-primary) text-(color:--color-text-inverse) shadow-(--shadow-core)"
                  : "text-(color:--color-text-primary) hover:bg-(color:--color-bg-muted)"
              }`}
            >
              {t(item.titleKey)}

              {badges[item.id] > 0 && (
                <span className="inline-flex items-center justify-center min-w-[20px] h-[20px] px-1 rounded-full bg-(color:--color-danger) text-(color:--color-text-inverse) text-(length:--font-size-xs) font-bold">
                  {badges[item.id]}
                </span>
              )}
            </p>
          ))}
        </div>

        <p
          onClick={() => {
            onLogout();
            onClose();
          }}
          className="h-[40px] shrink-0 flex justify-center items-center border-2 border-(color:--color-danger) rounded-(--radius-pill) bg-(color:--color-bg-soft) text-(color:--color-danger) text-(length:--font-size-base) font-bold font-(family-name:--font-dana) cursor-pointer"
        >
          {t("common.logout")}
        </p>
      </aside>
    </>
  );
};

export default Sidebar;
