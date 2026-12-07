
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";
import { getCourseDetail, getCourses } from "../../api/courses.js";
import { BASE_URL } from "../../api/client.js";
import { routes } from "../../routes.js";
import PageLayout from "../../shared/layout/PageLayout.jsx";
import Slider from "../../shared/components/Slider.jsx";
import CourseCard from "../../shared/components/CourseCard.jsx";
import Favorite from "../../shared/components/Favorite.jsx";
import Reaction from "../../shared/components/Reaction.jsx";
import CommentList from "../../shared/components/comments/CommentList.jsx";
import CourseInfoCard from "./CourseInfoCard.jsx";
import Rating from "./Rating.jsx";
import { Loading } from "../../shared/components/feedback.jsx";

const renderDescription = (value) => {
  try {
    return JSON.parse(value).blocks.map(({ id, type, data }) => {
      if (type === "header") {
        return <h2 key={id} className="text-xl font-bold text-[var(--color-primary-dark)]">{data.text}</h2>;
      }
      if (type === "paragraph") return <p key={id}>{data.text}</p>;
      if (type === "quote") return <blockquote key={id}>{data.text}</blockquote>;
      if (type === "list") {
        const Tag = data.style === "ordered" ? "ol" : "ul";
        return (
          <Tag key={id} className="list-inside list-disc">
            {data.items.map((item, i) => <li key={i}>{item.content ?? item}</li>)}
          </Tag>
        );
      }
      return null;
    });
  } catch {
    return value;
  }
};

const CourseDetail = () => {
  const { id } = useParams();
  const { t } = useTranslation("courseDetail");
  const [course, setCourse] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    getCourseDetail(id)
      .then(setCourse)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    getCourses(19)
      .then((data) => {
        const others = data.filter((item) => String(item.courseId) !== id);
        setRelated(others.sort(() => Math.random() - 0.5).slice(0, 9));
      })
      .catch(() => {});
  }, [id]);

  if (loading) {
    return (
      <PageLayout>
        <Loading className="mt-30" />
      </PageLayout>
    );
  }

  if (error) return <p className="p-10 text-center">{error}</p>;
  if (!course) return null;

  return (
    <PageLayout>
      <div className="mx-auto mt-10 flex w-[88%] max-w-[1290px] gap-8 max-[1000px]:flex-col max-[700px]:mt-2 max-[700px]:w-[90%]">
        <div className="w-[66%] max-[1000px]:w-full relative">
          <h1 className="text-[length:var(--font-size-xl)] font-bold text-[var(--color-text-primary)] max-[700px]:text-[length:var(--font-size-subtitle)] max-[700px]:leading-[1.6]">
            {course.title}
          </h1>
          <p className="mt-3 text-[length:var(--font-size-sm)] leading-7 text-[var(--color-text-secondary)] w-[86%] max-[1000px]:w-full max-[700px]:text-[length:var(--font-size-xs)] max-[700px]:leading-6">
            {course.miniDescribe}
          </p>

          <img
            src={course.tumbImageAddress?.replace("http://87.107.5.212:3001", BASE_URL)}
            className="mt-6 h-[360px] w-full rounded-(--radius-lg) object-cover max-[700px]:mt-4 max-[700px]:h-[220px]"
          />

          <div className="mt-3 flex items-center justify-between px-3 max-[700px]:mt-3">
            <Favorite type="course" id={id} />
            <Reaction
              key={id}
              type="course"
              id={id}
              likeCount={course.likeCount}
              dislikeCount={course.dissLikeCount}
            />
          </div>
        </div>

        <div className="flex w-[400px] flex-col gap-6 self-start max-[1000px]:w-full max-[1000px]:self-stretch">
          <CourseInfoCard course={course} courseId={id} />
          <Rating key={id} courseId={id} rate={course.courseRate} userSetRate={course.currentUserSetRate} />
        </div>
      </div>

      <div className="mx-auto mt-12 w-[88%] max-w-[1290px] rounded-(--radius-lg) bg-[var(--color-bg-soft)] p-8 shadow-[var(--shadow-hover)] max-[700px]:mt-6 max-[700px]:w-[90%] max-[700px]:p-5">
        <p className="text-[length:var(--font-size-subtitle)] font-bold text-[var(--color-primary-dark)] max-[700px]:text-[length:var(--font-size-lg)]">
          {t("description")}
        </p>
        <div className="mt-4 flex flex-col gap-4 text-justify text-[length:var(--font-size-sm)] leading-8 text-[var(--color-text-secondary)] max-[700px]:text-[length:var(--font-size-xs)] max-[700px]:leading-7">
          {renderDescription(course.describe)}
        </div>
      </div>

      <div className="mx-auto mt-16 w-[88%] max-w-[1290px] pb-20 max-[700px]:mt-10 max-[700px]:w-[90%] max-[700px]:pb-14">
        <p className="text-center text-[length:var(--font-size-title)] font-bold text-[var(--color-text-primary)] max-[700px]:text-[length:var(--font-size-lg)]">
          {t("relatedCourses")}
        </p>

        <Slider
          items={related}
          type="related"
          renderItem={(item, className) => (
            <CourseCard key={item.courseId} course={item} className={className} />
          )}
        />

        <Link to={routes.courses}>
          <div className="mx-auto mt-10 flex h-[45px] w-[145px] items-center justify-center rounded-(--radius-pill) bg-[var(--color-primary)] text-[length:var(--font-size-base)] font-semibold text-[var(--color-on-primary)]">
            {t("viewMore")}
          </div>
        </Link>
      </div>

      <CommentList type="course" targetId={id} />
    </PageLayout>
  );
};

export default CourseDetail;
