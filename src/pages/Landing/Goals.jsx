import { useTranslation } from "react-i18next";
import { goals } from "./content.js";

const Goals = () => {
  const { t } = useTranslation("landing");

  return (
    <div className="mx-auto mt-30 w-[82%] max-[900px]:w-[90%] max-[390px]:w-[94%] max-[700px]:mt-20 relative">
      <div className="relative mx-auto h-[120px] w-fit px-7 max-[700px]:h-[100px] max-[700px]:px-4">
        <img src="/picture/text/Group (1).svg" className="ms-[-45px] max-[700px]:ms-[-30px]  max-[700px]:w-[30px] h-auto   " />
        <div className="whitespace-nowrap text-[length:var(--font-size-xl)] font-bold max-[700px]:text-[length:var(--font-size-title)]">{t("goalsTitle")}</div>
        <img src="/picture/text/Group 237900.svg" className="absolute top-[-2px] end-[-11px] ltr:-scale-x-100 max-[700px]:top-[-5px] max-[700px]:end-[7px] max-[700px]:w-[30px] h-auto " />
        <img src="/picture/text/Vector (3).svg" className="absolute top-[75px] end-[-10px] ltr:-scale-x-100 max-[700px]:top-[75px] max-[700px]:end-[8px] max-[700px]:w-[30px] h-auto " />
      </div>
      <img
        src="/picture/goals.svg"
        className="mt-7 relative right-1/2 left-1/2 -mx-[50vw] w-screen max-w-none max-[700px]:hidden"
      />

      <div
        className="absolute top-[150px] flex items-stretch justify-center gap-15 max-[800px]:flex-wrap max-[800px]:gap-6
        max-[700px]:static max-[700px]:mt-7 max-[700px]:flex-col max-[700px]:items-center"
      >
        {goals.map((item) => (
          <div
            key={item.id}
            className="flex h-[285px] w-[260px] flex-col rounded-[28px] border border-[var(--color-primary)]/35 bg-[var(--color-bg)] px-4 py-[22px] shadow-[var(--shadow-card)] max-[800px]:w-[min(100%,300px)] overflow-hidden"
          >
            <h3 className="my-0 mb-2 text-center text-[length:var(--font-size-lg)] font-semibold text-[var(--color-primary)]">
              {t(item.titleKey)}
            </h3>
            <p className="m-0 line-clamp-3 text-[length:var(--font-size-base)] leading-[1.8] text-[var(--color-text-secondary)] [overflow-wrap:anywhere]">
              {t(item.descKey)}
            </p>
            <img src={item.img} className="w-[110px] h-[100px] mt-2 mx-[47%]" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default Goals;