import { Link } from "react-router-dom";
import { Trans, useTranslation } from "react-i18next";
import { services, honors } from "./content.js";
import { routes } from "../../routes.js";

const Introduction = () => {
  const { t } = useTranslation("landing");

  return (
    <>
      <div
        className="relative isolate overflow-clip w-[90%] h-[580px] mx-auto mt-[-50px] pr-5
        max-[700px]:h-auto max-[700px]:pb-6 max-[700px]:w-[90%] max-[700px]:px-4 max-[700px]:flex max-[700px]:flex-col max-[700px]:items-center"
      >
        <img
          src="/picture/landpic.png"
          className="pointer-events-none absolute end-0 top-[-60px] -z-10 h-[560px] w-[660px] max-w-none max-[700px]:hidden"
        />

        <span
          className="text-[length:var(--font-size-lg)] text-[var(--color-text-secondary)] flex font-bold gap-[5px] pr-[20px]
          mt-40 max-[700px]:mt-15 max-[700px]:pr-0 max-[700px]:justify-center max-[700px]:text-[length:var(--font-size-sm)] max-[700px]:text-center max-[700px]:w-[100%]"
        >
          <Trans
            i18nKey="hero.tagline"
            ns="landing"
            components={{ accent: <p className="text-[var(--color-primary)]" /> }}
          />
        </span>

        <h1
          className="flex gap-[30px] font-bold text-[var(--color-text-heading)] text-[length:var(--font-size-2xl)] mt-7
          max-[700px]:text-[length:var(--font-size-xl)] max-[700px]:font-semibold max-[700px]:gap-[12px] max-[700px]:justify-center max-[700px]:mt-4"
        >
          <Trans
            i18nKey="hero.title"
            ns="landing"
            components={{ accent: <span className="text-[var(--color-primary)]" /> }}
          />
        </h1>

        <p
          className="leading-[2] text-[var(--color-text-secondary)] w-[36.5%] text-[length:var(--font-size-lg)] mt-7
          max-[700px]:text-[length:var(--font-size-sm)] max-[700px]:leading-[1.8] max-[700px]:w-[100%] max-[700px]:text-center max-[700px]:mt-4"
        >
          {t("hero.description")}
        </p>

        <div
          className="mt-[22px] flex flex-wrap gap-8 max-[600px]:justify-center
          max-[700px]:flex-col max-[700px]:gap-4 max-[700px]:items-center max-[700px]:w-full"
        >
          <div className="w-[190px] h-[45px] text-center bg-[var(--color-primary)] text-[var(--color-on-primary)] rounded-(--radius-pill) leading-[45px] font-semibold text-[length:var(--font-size-base)] shadow-[var(--shadow-core)]">
            {t("hero.cta.start")}
          </div>
          <Link to={routes.courses}
            className="w-[190px] h-[45px] cursor-pointer text-center border border-[var(--color-primary)] text-[var(--color-primary)] rounded-(--radius-pill) leading-[45px] font-semibold text-[length:var(--font-size-base)] shadow-[var(--shadow-core)]">
            {t("hero.cta.viewCourses")}
          </Link>
        </div>

        <div className="flex items-center mt-10 max-[700px]:mt-6 max-[700px]:justify-center max-[700px]:text-[length:var(--font-size-xs)]">
          <img src="/picture/land01.png" className="w-[130px] h-[40px]" /> {t("hero.stats.students")}
        </div>
        <div className="flex items-center mt-3 max-[700px]:justify-center max-[700px]:text-[length:var(--font-size-xs)]">
          <img src="/picture/land02.png" className="w-[130px] h-[40px]" /> {t("hero.stats.teachers")}
        </div>
      </div>

      <div className="flex w-[87%] mx-auto mt-[50px] mb-[85px] justify-around gap-5 max-[700px]:hidden">
        {honors.map((item) => (
          <div key={item.id} className="flex items-start gap-12">
            <div>
              <p className="text-[length:var(--font-size-2xl)] text-[var(--color-primary)] font-bold font-(family-name:--font-kalameh)">
                {item.value}
              </p>
              <span className="font-semibold text-[length:var(--font-size-title)] leading-8 rounded-full bg-[linear-gradient(to_top,rgba(178,175,212,0.2)_40%,var(--color-bg)_60%)]">
                {t(item.labelKey)}
              </span>
            </div>
            {item.image && <img src={item.image} className={item.imageClass} />}
          </div>
        ))}
      </div>

      <div
        className="rounded-[30px] bg-[url('/picture/landback.png')] bg-no-repeat bg-[-10px_-10px] bg-size-[102%_105%] my-[-50px] mx-auto w-[80%] h-[350px]
        max-[700px]:bg-[position:center] max-[700px]:h-[70px] max-[700px]:w-[88%] max-[700px]:my-0 max-[700px]:mt-4"
      >
        <div
          className="text-[length:var(--font-size-xl)] leading-60 indent-[60px] font-semibold text-[var(--color-on-primary)]
          max-[700px]:text-[length:var(--font-size-base)] max-[700px]:indent-0 max-[700px]:text-center max-[700px]:leading-[70px]"
        >
          {t("servicesTitle")}
        </div>
      </div>

      <div
        className="mx-15 mt-[50px] flex justify-evenly w-[90%] px-[100px]
        max-[700px]:flex-col max-[700px]:items-center max-[700px]:mx-auto max-[700px]:px-0 max-[700px]:mt-6 max-[700px]:gap-5 max-[700px]:justify-start"
      >
        {services.map((item) => (
          <div
            key={item.id}
            className="flex flex-col mt-[-150px] items-center px-[14px] w-[210px] py-[22px] rounded-[45px] bg-[var(--color-bg)] shadow-[var(--shadow-service)]
            max-[700px]:w-[230px] max-[700px]:shrink-0 max-[700px]:h-auto max-[700px]:mt-0 max-[700px]:text-center"
          >
            <img src={item.icon} className="mb-1 max-[700px]:w-[15%] max-[700px]:h-auto" />
            <h3 className="my-3 mb-2 text-[length:var(--font-size-lg)] text-[var(--color-primary)] max-[700px]:mt-0 max-[700px]:text-[length:var(--font-size-md)]">
              {t(item.titleKey)}
            </h3>
            <p className="m-0 text-[length:var(--font-size-xs)] leading-[1.8] text-[var(--color-text-secondary)] max-[700px]:w-[90%]">
              {t(item.descKey)}
            </p>
          </div>
        ))}
      </div>
    </>
  );
};

export default Introduction;