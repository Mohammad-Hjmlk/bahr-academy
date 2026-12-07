import { useTranslation } from "react-i18next";

const navItems = ["footer.nav.home", "footer.nav.courses", "footer.nav.blogs", "footer.nav.about"];

const socials = [
  ["you.png", "h-10 w-11 max-[700px]:h-8 max-[700px]:w-8"],
  ["twit.png", "h-11 w-11 max-[700px]:h-9 max-[700px]:w-9"],
  ["tel.png", "h-10 w-10 max-[700px]:h-8 max-[700px]:w-8"],
  ["inst.png", "h-10 w-10 max-[700px]:h-8 max-[700px]:w-8"],
];

const titleClass =
  "text-[length:var(--font-size-xl)] font-bold max-[700px]:text-[length:var(--font-size-subtitle)]";

const Title = ({ dark, accent }) => (
  <p>
    <span className={`${titleClass} text-[var(--color-text-primary)]`}>{dark}</span>
    <span className={`${titleClass} text-[var(--color-primary)]`}>{` ${accent}`}</span>
  </p>
);

export const Footer = () => {
  const { t } = useTranslation();

  return (
    <div className="relative mt-30 h-[600px] max-[700px]:mt-24 max-[700px]:h-auto">
      <div className="absolute inset-x-0 bottom-0 h-[157px] bg-[var(--color-footer-band)] max-[700px]:h-[110px] max-[700px]:top-90" />

      <div className="relative mx-auto mb-[-50px] w-[calc(100%-28px)] max-w-[1372px] rounded-[32px] bg-[var(--color-bg-soft)] px-12 pb-12 pt-14 shadow-[var(--shadow-footer)] max-[700px]:mb-0 max-[700px]:rounded-b-none max-[700px]:rounded-t-[40px] max-[700px]:px-6 max-[700px]:pb-14 max-[700px]:pt-10">
        <div className="flex flex-row items-start justify-between gap-6 max-[700px]:flex-col">
          <div className="flex items-center gap-3">
            <img src="/picture/logo 1.png" className="h-13 w-13 max-[700px]:h-10 max-[700px]:w-10" />
            <span className={`${titleClass} text-[var(--color-text-primary)]`}>{t("brand.nameSpaced")}</span>
          </div>
          <p className="max-w-[881px] text-justify text-[length:var(--font-size-md)] font-medium leading-8 text-[var(--color-text-primary)] max-[1000px]:text-[length:var(--font-size-base)] max-[700px]:hidden">
            {t("footer.description")}
          </p>
        </div>

        <div className="mx-auto mt-10 flex max-w-[825px] items-center justify-center gap-[107px] rounded-[20px] bg-[var(--color-footer-nav)] py-6 max-[1000px]:gap-12 max-[700px]:hidden">
          {navItems.map((item, index) => (
            <div key={item} className="relative">
              <p className="text-[length:var(--font-size-lg)] font-semibold text-[var(--color-text-inverse)]">{t(item)}</p>
              {index === 0 && <div className="absolute -bottom-2 right-0 h-[3px] w-[15px] bg-[var(--color-text-inverse)]" />}
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-row justify-between gap-10 max-[700px]:mt-8 max-[700px]:flex-col max-[700px]:gap-8">
          <div className="order-1 flex flex-col items-start gap-6 max-[700px]:order-3 max-[700px]:gap-5">
            <Title dark={t("footer.social.dark")} accent={t("footer.social.accent")} />
            <div className="flex items-center gap-[25px] max-[700px]:gap-4">
              {socials.map(([file, size]) => (
                <img key={file} src={`/picture/${file}`} className={size} />
              ))}
            </div>
          </div>

          <div className="order-2 flex flex-col items-start gap-6 max-[700px]:hidden">
            <Title dark={t("footer.address.dark")} accent={t("footer.address.accent")} />
            <div className="flex items-center gap-2">
              <img src="/picture/loc.png" className="h-7 w-6" />
              <span className="text-[length:var(--font-size-title)] font-semibold text-[var(--color-text-primary)]">{t("footer.address.value")}</span>
            </div>
          </div>

          <div className="order-3 flex flex-col items-start gap-6 max-[700px]:order-1 max-[700px]:gap-4">
            <Title dark={t("footer.contact.dark")} accent={t("footer.contact.accent")} />
            {[["phone.png", "09115565987"], ["gmail.png", "example@gmail.com"]].map(([icon, text]) => (
              <div key={icon} className="flex items-center gap-2">
                <img src={`/picture/${icon}`} className="h-6 w-6" />
                <span className="text-[length:var(--font-size-title)] font-semibold text-[var(--color-text-primary)] max-[700px]:text-[length:var(--font-size-md)]">{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};