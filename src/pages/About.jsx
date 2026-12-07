import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import PageLayout from "../shared/layout/PageLayout.jsx";
import { services, honors, goals } from "./Landing/content.js";
import { routes } from "../routes.js";

const story = [
  {
    title: "ماموریت ما",
    text: "یادگیری برنامه‌نویسی رو برای همه، از کودک تا بزرگسال، ساده و پروژه‌محور می‌کنیم تا هر دانشجو با مهارت واقعی وارد بازار کار بشه.",
  },
  {
    title: "چشم‌انداز ما",
    text: "ساختن مسیری شفاف از اولین خط کد تا اولین فرصت شغلی؛ مسیری که توش هیچ‌کس تنها نیست و هر قدمش با مربی و تمرین همراهه.",
  },
  {
    title: "ارزش‌های ما",
    text: "صداقت در آموزش، احترام به وقت دانشجو، تمرین عملی به‌جای حفظیات و پشتیبانی واقعی بعد از پایان دوره.",
  },
];

const useInView = () => {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return [ref, shown];
};

const Reveal = ({ children, delay = 0, className = "" }) => {
  const [ref, shown] = useInView();

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={`transition duration-700 ${shown ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"} ${className}`}
    >
      {children}
    </div>
  );
};

const CountUp = ({ value }) => {
  const [ref, shown] = useInView();
  const [count, setCount] = useState(0);
  const target = parseInt(String(value).replace(/\D/g, ""), 10) || 0;

  useEffect(() => {
    if (!shown) return;

    const start = performance.now();
    let frame;

    const tick = (now) => {
      const progress = Math.min((now - start) / 1500, 1);
      setCount(Math.round(target * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [shown, target]);

  return (
    <span ref={ref} dir="ltr">
      +{count.toLocaleString("fa-IR")}
    </span>
  );
};

const SectionTitle = ({ title, sub }) => (
  <div className="mb-10 text-center">
    <h2 className="m-0 text-(length:--font-size-title) font-bold text-(color:--color-text-heading) max-[700px]:text-(length:--font-size-lg)">
      {title}
    </h2>
    <span className="mx-auto mt-3 block h-1 w-16 rounded-(--radius-pill) bg-(color:--color-primary)" />
    {sub && <p className="mx-auto mt-4 max-w-[560px] leading-[2] text-(color:--color-text-secondary)">{sub}</p>}
  </div>
);

const Hero = () => (
  <section className="relative mx-auto mt-6 w-[90%] overflow-hidden rounded-(--radius-lg) bg-[linear-gradient(135deg,var(--color-primary),var(--color-primary-dark))] px-8 pb-28 pt-16 text-center text-(color:--color-on-primary) shadow-(--shadow-glow) max-[700px]:px-4 max-[700px]:pb-24 max-[700px]:pt-10">
    <span className="absolute -left-16 -top-20 size-72 rounded-full bg-white/10" />
    <span className="absolute -bottom-24 -right-10 size-80 rounded-full bg-white/10" />

    <div className="relative">
      <span className="inline-block rounded-(--radius-pill) border border-white/40 px-4 py-1 text-(length:--font-size-sm)">
        درباره ما
      </span>

      <h1 className="mx-auto mb-0 mt-5 max-w-[760px] text-(length:--font-size-xl) font-bold leading-[1.7] max-[700px]:text-(length:--font-size-subtitle)">
        ما در آکادمی کدنویسی بحر، برنامه‌نویسی رو ساده و هدفمند یاد میدیم
      </h1>

      <p className="mx-auto mt-5 max-w-[620px] text-(length:--font-size-md) leading-[2] opacity-90 max-[700px]:text-(length:--font-size-sm)">
        از کودک تا بزرگسال، کنار هر دانشجو هستیم تا از اولین خط کد تا اولین فرصت شغلی مسیر رو با اطمینان طی کنه.
      </p>

      <div className="mt-8 flex flex-wrap justify-center gap-4">
        <Link to={routes.courses} className="flex h-[45px] w-[190px] items-center justify-center rounded-(--radius-pill) bg-white font-semibold text-(color:--color-primary) transition hover:scale-105">
          مشاهده دوره‌ها
        </Link>
        <Link to={routes.sign} className="flex h-[45px] w-[190px] items-center justify-center rounded-(--radius-pill) border border-white font-semibold text-white transition hover:bg-white/15">
          ثبت‌نام
        </Link>
      </div>
    </div>
  </section>
);

const Stats = () => (
  <section className="relative z-10 mx-auto -mt-14 grid w-[82%] grid-cols-3 gap-5 max-[700px]:w-[90%] max-[700px]:grid-cols-1">
    {honors.slice(0, 3).map((item, index) => (
      <Reveal key={item.id} delay={index * 150}>
        <div className="rounded-(--radius-lg) bg-(color:--color-bg) px-4 py-6 text-center shadow-(--shadow-card)">
          <p className="m-0 text-(length:--font-size-2xl) font-bold text-(color:--color-primary) font-(family-name:--font-kalameh) max-[700px]:text-(length:--font-size-xl)">
            <CountUp value={item.value} />
          </p>
          <p className="m-0 mt-2 text-(color:--color-text-secondary)">{item.label}</p>
        </div>
      </Reveal>
    ))}
  </section>
);

const Story = () => (
  <section className="mx-auto mt-24 w-[82%] max-[700px]:mt-16 max-[700px]:w-[90%]">
    <SectionTitle title="ما کی هستیم؟" sub="آکادمی بحر با یک هدف شروع شد: آموزش برنامه‌نویسی که واقعاً به کار بیاد." />

    <div className="grid grid-cols-3 gap-6 max-[900px]:grid-cols-1">
      {story.map((item, index) => (
        <Reveal key={item.title} delay={index * 150}>
          <div className="h-full rounded-(--radius-lg) border-t-4 border-(color:--color-primary) bg-(color:--color-bg-soft) p-6 shadow-(--shadow-soft)">
            <h3 className="m-0 text-(length:--font-size-lg) font-bold text-(color:--color-primary)">{item.title}</h3>
            <p className="mb-0 mt-3 leading-[2] text-(color:--color-text-secondary)">{item.text}</p>
          </div>
        </Reveal>
      ))}
    </div>
  </section>
);

const WhyUs = () => (
  <section className="mx-auto mt-24 w-[82%] max-[700px]:mt-16 max-[700px]:w-[90%]">
    <SectionTitle title="چرا بحر؟" />

    <div className="grid grid-cols-4 gap-6 max-[1000px]:grid-cols-2 max-[600px]:grid-cols-1">
      {services.map((item, index) => (
        <Reveal key={item.title} delay={index * 120}>
          <div className="flex h-full flex-col items-center rounded-(--radius-lg) bg-(color:--color-bg) p-6 text-center shadow-(--shadow-service) transition hover:-translate-y-2 hover:shadow-(--shadow-hover)">
            <span className="flex size-16 items-center justify-center rounded-(--radius-icon) bg-(color:--color-primary-soft)">
              <img src={item.icon} alt="" className="size-8" />
            </span>
            <h3 className="mb-0 mt-4 text-(length:--font-size-md) font-bold text-(color:--color-text-heading)">{item.title}</h3>
            <p className="mb-0 mt-2 text-(length:--font-size-sm) leading-[2] text-(color:--color-text-secondary)">{item.desc}</p>
          </div>
        </Reveal>
      ))}
    </div>
  </section>
);

const Path = () => (
  <section className="mx-auto mt-24 w-[82%] max-[700px]:mt-16 max-[700px]:w-[90%]">
    <SectionTitle title="مسیر یادگیری تو بحر" sub="چهار قدم تا ورود به بازار کار" />

    <div className="relative grid grid-cols-4 gap-6 max-[900px]:grid-cols-1">
      <span className="absolute left-[12%] right-[12%] top-6 h-0.5 bg-(color:--color-secondary) max-[900px]:hidden" />

      {goals.map((item, index) => (
        <Reveal key={item.title} delay={index * 150} className="relative flex flex-col items-center text-center">
          <span className="z-10 flex size-12 items-center justify-center rounded-full bg-(color:--color-primary) text-(length:--font-size-md) font-bold text-(color:--color-on-primary) shadow-(--shadow-core)">
            {(index + 1).toLocaleString("fa-IR")}
          </span>
          <h3 className="mb-0 mt-4 text-(length:--font-size-base) font-bold text-(color:--color-text-heading)">{item.title}</h3>
          <p className="mb-0 mt-2 line-clamp-4 text-(length:--font-size-sm) leading-[2] text-(color:--color-text-secondary)">{item.desc}</p>
        </Reveal>
      ))}
    </div>
  </section>
);

const CallToAction = () => (
  <section className="mx-auto mb-24 mt-28 w-[82%] rounded-(--radius-lg) bg-(color:--color-primary-soft) px-6 py-12 text-center shadow-(--shadow-soft) max-[700px]:mt-20 max-[700px]:w-[90%]">
    <h2 className="m-0 text-(length:--font-size-title) font-bold text-(color:--color-primary) max-[700px]:text-(length:--font-size-lg)">
      آماده‌ای مسیرت رو شروع کنی؟
    </h2>
    <p className="mx-auto mb-0 mt-3 max-w-[520px] leading-[2] text-(color:--color-text-secondary)">
      همین امروز ثبت‌نام کن و اولین قدم رو به سمت یک شغل پردرآمد در دنیای برنامه‌نویسی بردار.
    </p>
    <Link to={routes.sign} className="mt-6 inline-flex h-[45px] w-[200px] items-center justify-center rounded-(--radius-pill) bg-(color:--color-primary) font-semibold text-(color:--color-on-primary) shadow-(--shadow-core) transition hover:bg-(color:--color-primary-hover)">
      یادگیریت رو شروع کن
    </Link>
  </section>
);

const About = () => (
  <PageLayout className="font-(family-name:--font-dana)">
    <Hero />
    <Stats />
    <Story />
    <WhyUs />
    <Path />
    <CallToAction />
  </PageLayout>
);

export default About;