import { Link } from "react-router-dom";
import { courseUrl } from "../../routes.js";
import { BASE_URL } from "../../api/client.js";

const TeacherCourseItem = ({ course }) => (
  <Link to={courseUrl(course.courseId)}>
    <div className="flex h-[280px] w-full flex-col rounded-[48px] bg-[var(--color-bg-soft)] px-6 pb-6 pt-8 shadow-[var(--shadow-hover)]">
      <img
        src={course.imageAddress?.replace("http://87.107.5.212:3001", BASE_URL) || "/picture/react.png"}
        className="mx-auto h-[60px] w-auto object-contain"
      />

      <p className="mt-4 line-clamp-1 text-[length:var(--font-size-md)] font-bold text-[var(--color-text-strong)]">
        {course.title}
      </p>
      <div className="mt-2 h-[4px] w-[90px] rounded-full bg-[var(--color-primary)] shadow-[0_3px_4px_rgba(0,0,0,0.25)]" />

      <p className="mt-3 line-clamp-2 text-[length:var(--font-size-xs)] font-medium leading-6 text-[var(--color-text-secondary)]">
        {course.miniDescribe}
      </p>

      <div className="mt-auto flex h-[36px] items-center justify-center rounded-(--radius-control) bg-[var(--color-primary)] text-[length:var(--font-size-xs)] font-semibold text-[var(--color-on-primary)]">
        مشاهده دوره
      </div>
    </div>
  </Link>
);

export default TeacherCourseItem;