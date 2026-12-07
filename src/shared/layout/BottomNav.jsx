import { useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { routes } from "../../routes.js";
import { changeLanguage, LANGUAGES } from "../../i18n/config.js";

const links = [
  { to: routes.home, labelKey: "nav.home", icon: <img src="/picture/New folder/ant-design--home-outlined (2).svg" className="w-6"  /> },
  { to: routes.courses, labelKey: "nav.courses", icon: <img src="/picture/New folder/fluent-mdl2--publish-course (1).svg" className="w-6"  /> },
  { to: routes.blogs, labelKey: "nav.blogs", icon: <img src="/picture/New folder/fluent-mdl2--news.svg" className="w-6"  />  },
];

const langs = Object.entries(LANGUAGES).map(([id, { label, flag }]) => ({ id, label, flag }));

const tab = "flex flex-1 flex-col items-center gap-1 py-2 text-[length:var(--font-size-xs)] font-semibold";

const row =
  "flex min-h-12 items-center justify-between text-[length:var(--font-size-sm)] font-semibold text-[var(--color-text-primary)]";

const line = "border-b border-[var(--color-border-soft)]";

export const BottomNav = () => {
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(document.documentElement.dataset.theme === "dark");
  const [dragY, setDragY] = useState(null);
  const startY = useRef(0);
  const { t, i18n } = useTranslation();

  const toggleDark = () => {
    document.documentElement.dataset.theme = dark ? "light" : "dark";
    setDark(!dark);
  };

  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-40 hidden border-t border-[var(--color-border-soft)] bg-[var(--color-bg-soft)] max-[700px]:flex">
        {links.map(({ to, labelKey, icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === routes.home}
            className={({ isActive }) =>
              `${tab} ${isActive ? "text-[var(--color-primary)]" : "text-[var(--color-text-secondary)]"}`
            }
          >
            <span className="text-2xl">{icon}</span>
            {t(labelKey)}
          </NavLink>
        ))}

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className={`${tab} ${open ? "text-[var(--color-primary)]" : "text-[var(--color-text-secondary)]"}`}
        >
          <img src="/picture/New folder/ep--setting (3).svg" className="w-6"  />
          {t("nav.settings")}
        </button>
      </div>

      <div
        className={`fixed inset-0 z-30 overflow-hidden bg-black/30 transition-opacity duration-300 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setOpen(false)}
      >
        <div
          className={`absolute bottom-[69px] end-0 w-[220px] touch-none rounded-t-(--radius-lg) border border-b-0 border-[var(--color-border-soft)] bg-[var(--color-bg)] px-3 shadow-[var(--shadow-card)] transition-[translate,visibility] duration-300 ease-out ${
            open ? "visible translate-y-0" : "invisible translate-y-full"
          }`}
          style={dragY === null ? undefined : { translate: `0 ${dragY}px`, transition: "none" }}
          onClick={(e) => e.stopPropagation()}
          onTouchStart={(e) => {
            startY.current = e.touches[0].clientY;
            setDragY(0);
          }}
          onTouchMove={(e) => setDragY(Math.max(0, e.touches[0].clientY - startY.current))}
          onTouchEnd={() => {
            if (dragY > 60) setOpen(false);
            setDragY(null);
          }}
        >
            <div className={`${row} ${line}`}>
              <span>🌙 {t("nav.dark")}</span>
              <button
                type="button"
                role="switch"
                aria-checked={dark}
                onClick={toggleDark}
                className={`relative h-5 w-9 cursor-pointer rounded-full ${
                  dark ? "bg-[var(--color-primary)]" : "bg-[var(--color-border)]"
                }`}
              >
                <span
                  className={`absolute top-0.5 h-4 w-4 rounded-full bg-white ${dark ? "end-0.5" : "start-0.5"}`}
                />
              </button>
            </div>

            <div className={`${line} pb-4`}>
              <p className="pt-4 pb-3 text-[length:var(--font-size-sm)] font-semibold text-[var(--color-text-primary)]">
                🌐 {t("nav.language")}
              </p>
              <div className="flex flex-col gap-2.5">
                {langs.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => changeLanguage(item.id)}
                    className={`flex cursor-pointer items-center gap-2 rounded-(--radius-md) border px-3 py-2.5 text-[length:var(--font-size-sm)] font-semibold ${
                      item.id === i18n.language
                        ? "border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
                        : "border-[var(--color-border-soft)] text-[var(--color-text-secondary)]"
                    }`}
                  >
                    <img src={item.flag} alt="" className="h-5 w-5 rounded-full object-cover" />
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <Link to={routes.about} onClick={() => setOpen(false)} className={row}>
              <img src="/picture/New folder/ix--about.svg"  /> {t("nav.about")}
            </Link>
        </div>
      </div>
    </>
  );
};