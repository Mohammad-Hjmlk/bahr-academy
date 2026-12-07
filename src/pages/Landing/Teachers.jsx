
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { getTeachers } from "../../api/courses.js";
import { Link } from "react-router-dom";
import { BASE_URL } from "../../api/client.js";
import { teacherUrl } from "../../routes.js";
import { Loading } from "../../shared/components/feedback.jsx";

const Teachers = () => {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { t } = useTranslation("landing");

  useEffect(() => {
    getTeachers()
      .then((data) => setTeachers(data ?? []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const middle = Math.floor(teachers.length / 2);

  return (
    <div className="mx-auto mt-[80px] w-[82%]  max-[700px]:w-[90%] max-[700px]:mt-[-30px] ">
      <div className="relative mx-auto h-[120px] w-fit px-7 max-[700px]:h-[100px] max-[700px]:px-4">
        <img src="/picture/text/Vector (5).svg" className="ms-[-45px] max-[700px]:ms-[-30px] max-[700px]:w-[30px] h-auto" />
        <div className="whitespace-nowrap text-[length:var(--font-size-xl)] font-bold max-[700px]:text-[length:var(--font-size-title)] max-[700px]:w-[30px] h-auto">
          {t("teachers.title")}
        </div>
        <img src="/picture/text/Group 237900.svg" className="absolute top-[7px] end-[-11px] ltr:-scale-x-100 max-[700px]:top-[-2px] max-[700px]:end-[7px] max-[700px]:w-[30px] h-auto" />
        <img src="/picture/text/Vector (3).svg" className="absolute top-[84px] end-[-10px] ltr:-scale-x-100 max-[700px]:top-[75px] max-[700px]:end-[8px] max-[700px]:w-[30px] h-auto" />
      </div>

      {loading && <Loading className="mt-12" />}
      {error && <p className="text-center">{error}</p>}

      <div className="mt-10 flex flex-wrap items-end justify-center gap-5 max-[700px]:flex-col max-[700px]:items-center max-[700px]:gap-y-20">
        {teachers.map((teacher) => {
          const photo = teacher.pictureAddress?.replace("http://87.107.5.212:3001", BASE_URL);

          return (
            <div
              key={teacher.teacherId}
              className="mt-8 flex w-[calc((100%-2.5rem)/3.5)] h-[160px]  flex-col items-center rounded-(--radius-lg) bg-[var(--color-bg-soft)] px-4 py-5 text-center shadow-[var(--shadow-card)] max-[700px]:w-[85%]"
            >
              {!loading && (
                <Link to={teacherUrl(teacher.teacherId)} className="contents">
                  <img
                    src={photo || "/picture/bahr.jpg"}
                    alt={teacher.fullName}
                    className="mt-[-80px] h-[110px] w-[110px] rounded-full object-cover"
                  />
                </Link>
              )}
              <h3 className="mb-[5px] text-[length:var(--font-size-sm)] leading-[1.8]">
                <Link to={teacherUrl(teacher.teacherId)}>{teacher.fullName}</Link>
              </h3>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Teachers;
