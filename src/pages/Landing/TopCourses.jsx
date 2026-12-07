
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { getCourses } from "../../api/courses.js";
import { routes } from "../../routes.js";
import Slider from "../../shared/components/Slider.jsx";
import CourseCard from "../../shared/components/CourseCard.jsx";
import { Loading } from "../../shared/components/feedback.jsx";

const TopCourses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { t } = useTranslation("landing");

  useEffect(() => {
    getCourses(10)
      .then((data) => setCourses(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto mb-[95px] relative mt-20 w-[82%] max-[700px]:w-[90%] max-[700px]:mb-[60px]">
      <div className="relative mx-auto h-[120px] w-fit px-7 max-[700px]:h-[100px] max-[700px]:px-4">
        <img src="/picture/text/Vector (4).svg" className="ms-[-42px] max-[700px]:ms-[-30px] max-[700px]:w-[30px] h-auto" />
        <div className="whitespace-nowrap text-[length:var(--font-size-xl)] font-bold max-[700px]:text-[length:var(--font-size-title)]">
          {t("topCourses.title")}
        </div>
        <img src="/picture/text/Misc_06.svg" className="absolute top-[-27px] end-[2px] ltr:-scale-x-100 max-[700px]:top-[-36px] max-[700px]:end-[20px] max-[700px]:w-[30px] h-auto" />
        <img src="/picture/text/Vector (3).svg" className="absolute top-[59px] end-[-2px] ltr:-scale-x-100 max-[700px]:top-[50px] max-[700px]:end-[16px] max-[700px]:w-[30px] h-auto" />
      </div>

      {loading && <Loading className="mt-12" />}
      {error && <p>{error}</p>}

      {!loading && (
        <Slider
          items={courses}
          type="courses"
          renderItem={(course, className) => (
            <CourseCard key={course.courseId} course={course} className={className} />
          )}
        />
      )}

      <Link to={routes.courses}>
        <div className="mx-auto my-[60px] flex h-[45px] w-[145px] items-center justify-center rounded-(--radius-pill) bg-[var(--color-primary)] text-center text-[length:var(--font-size-base)] font-semibold leading-[45px] text-[var(--color-on-primary)] max-[700px]:hidden">
          {t("actions.viewMore", { ns: "common" })}
        </div>
      </Link>
    </div>
  );
};

export default TopCourses;
