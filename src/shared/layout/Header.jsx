import { useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { routes } from "../../routes.js";
import { getUser } from "../account.js";
import { toggleTheme } from "../useTheme.js";
import { changeLanguage, LANGUAGES } from "../../i18n/config.js";

const links = [
  { to: routes.home, labelKey: "nav.home" },
  { to: routes.courses, labelKey: "nav.courses" },
  { to: routes.blogs, labelKey: "nav.blogs" },
  { to: routes.about, labelKey: "nav.about" },
];

const langs = Object.entries(LANGUAGES).map(([id, { label, flag }]) => ({ id, label, flag }));

const desktopLink =
  "hover:text-[var(--color-primary)] text-[length:var(--font-size-base)] font-semibold";

const LangSwitcher = () => {
  const [open, setOpen] = useState(false);
  const { i18n } = useTranslation();
  const current = langs.find((item) => item.id === i18n.language) || langs[0];

  return (
    <div className="relative max-[700px]:hidden">
      <img
        src={current.flag}
        alt={current.label}
        onClick={() => setOpen((prev) => !prev)}
        className="h-6 w-6 cursor-pointer rounded-full object-cover"
      />

      {open && (
        <div className="absolute end-0 top-full z-50 mt-4 flex w-[140px] flex-col rounded-(--radius-md) border border-[var(--color-border-soft)] bg-[var(--color-bg)] p-2 shadow-[var(--shadow-card)]">
          {langs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                changeLanguage(item.id);
                setOpen(false);
              }}
              className="flex cursor-pointer items-center gap-2 rounded-(--radius-md) px-3 py-2 text-[length:var(--font-size-sm)] text-[var(--color-text-primary)] hover:bg-[var(--color-primary-soft)]"
            >
              <img src={item.flag} alt="" className="h-5 w-5 rounded-full object-cover" />
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export const Header = () => {
  const user = getUser();
  const { t } = useTranslation();

  return (
    <div
      className="relative mx-auto my-7 mb-[55px] flex h-auto min-h-[75px] w-[92%] flex-wrap items-center justify-between gap-4 rounded-full
      border border-[var(--color-border-soft)] bg-[var(--color-bg-soft)] px-7 py-3 shadow-[var(--shadow-card)] lg:w-3/4
      max-[700px]:flex-nowrap max-[700px]:min-h-[65px] max-[700px]:rounded-(--radius-lg) max-[700px]:px-4 max-[700px]:my-5 max-[700px]:mb-[30px]"
    >
      <div className="flex items-center gap-[10px] font-bold text-[var(--color-primary)] max-[700px]:gap-[6px] max-[700px]:text-[13px]">
        <img
          src="/picture/logo 1.png"
          alt={t("brand.logoAlt")}
          className="h-12 w-12 object-contain mt-[-5px] max-[700px]:h-10 max-[700px]:w-10"
        />
        <span>{t("brand.name")}</span>
      </div>

      <div className="flex items-center justify-between gap-15 flex-wrap max-[700px]:hidden">
        {links.map(({ to, labelKey }) => (
          <Link key={to} to={to} className={desktopLink}>
            {t(labelKey)}
          </Link>
        ))}
      </div>

      <div className="flex items-center gap-[18px] max-[700px]:gap-5">
        <img src="/picture/notification-02.svg" alt="" className="max-[700px]:hidden" />
        <img
          src="/picture/moon-02 (1).svg"
          alt=""
          className="max-[700px]:hidden"
          onClick={toggleTheme}
        />
        <LangSwitcher />
        {user ? (
          <div
            className="mr-5 h-[45px] w-[45px] cursor-pointer overflow-hidden rounded-full bg-[var(--color-primary)] shadow-[var(--shadow-core)]
            max-[700px]:mr-0 max-[700px]:h-[36px] max-[700px]:w-[36px]"
          >
            <Link to={routes.panel}>
              <img
                src="/picture/andrsrxn--user.svg"
                alt={t("nav.userPanel")}
                onError={(e) => {
                  e.target.style.display = "none";
                }}
                className="h-[30px] w-[30px] mt-1.5 mx-auto"
              />
            </Link>
          </div>
        ) : (
          <Link
            to={routes.sign}
            className="w-[140px] h-[45px] text-center bg-[var(--color-primary)] text-[var(--color-on-primary)] rounded-(--radius-pill) leading-[45px]
            font-semibold text-[length:var(--font-size-base)] shadow-[var(--shadow-core)] mr-5
            max-[700px]:mr-0 max-[700px]:w-[95px] max-[700px]:h-[34px] max-[700px]:leading-[34px] max-[700px]:text-[length:var(--font-size-xs)]"
          >
            {t("nav.loginSignup")}
          </Link>
        )}
      </div>
    </div>
  );
};