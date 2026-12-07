import { useState } from "react";

const types = {
  courses: {
    track: "gap-15 px-10 py-10 translate-x-[calc(var(--i)*100%/3)]",
    item: "w-[calc((100%-125px)/3)]",
  },
  blogs: {
    track: "gap-12 px-10 py-10 translate-x-[calc(var(--i)*100%/3)]",
    item: "w-[calc((100%-5rem)/3)]",
  },
  related: {
    track: "gap-6 py-10 translate-x-[calc(var(--i)*(100%/3_+_8px))]",
    item: "w-[calc((100%-48px)/3)]",
  },
};

const mobileTrack =
  "max-[700px]:gap-4 max-[700px]:px-0 max-[700px]:py-4 max-[700px]:translate-x-[calc(var(--i)*(100%_+_16px))]";

const arrowClass =
  "absolute top-1/2 z-10 h-[30px] w-[30px] -translate-y-1/2 cursor-pointer rounded-(--radius-control) bg-[var(--color-primary)] disabled:opacity-40 max-[700px]:flex max-[700px]:h-8 max-[700px]:w-8 max-[700px]:items-center max-[700px]:justify-center max-[700px]:disabled:hidden";

const Slider = ({ items, renderItem, type = "courses" }) => {
  const [index, setIndex] = useState(0);

  const perView = window.matchMedia("(max-width: 700px)").matches ? 1 : 3;
  const lastIndex = Math.max(items.length - perView, 0);
  const itemClass = `${types[type].item} shrink-0 max-[700px]:w-full`;

  return (
    <div className="relative mt-5">
      <button
        onClick={() => setIndex(index - 1)}
        disabled={index === 0}
        className={`${arrowClass} right-[-55px] max-[700px]:right-1`}
      >
        <img src="/picture/right.png" className="w-[27px] flex items-center h-[27px]" />
      </button>

      <div className="overflow-hidden">
        <div
          className={`flex ${types[type].track} ${mobileTrack}`}
          style={{
            "--i": index,
            transition: "translate 0.5s ease-in-out, transform 0.5s ease-in-out",
          }}
        >
          {items.map((item) => renderItem(item, itemClass))}
        </div>
      </div>

      <button
        onClick={() => setIndex(index + 1)}
        disabled={index >= lastIndex}
        className={`${arrowClass} left-[-55px] max-[700px]:left-1`}
      >
        <img src="/picture/left.png" className="w-[27px] flex items-center h-[27px] mx-auto" />
      </button>
    </div>
  );
};

export default Slider;