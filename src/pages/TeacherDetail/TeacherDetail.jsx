import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { getTeacherDetails } from "../../api/teachers.js";
import { getTeachers } from "../../api/courses.js";
import PageLayout from "../../shared/layout/PageLayout.jsx";
import Pagination from "../../shared/components/Pagination.jsx";
import TeacherInfoCard from "./TeacherInfoCard.jsx";
import TeacherCourseItem from "./TeacherCourseItem.jsx";

const PER_PAGE_OPTIONS = [6, 9, 12];

const TeacherDetail = () => {
  const { id } = useParams();

  const [teacher, setTeacher] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [perPage, setPerPage] = useState(PER_PAGE_OPTIONS[1]);
  const [showPerPage, setShowPerPage] = useState(false);
  const [pageNum, setPageNum] = useState(1);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError("");

    Promise.all([getTeacherDetails(id), getTeachers().catch(() => [])])
      .then(([details, list]) => {
        if (ignore) return;
        const fromList = (list ?? []).find((item) => String(item.teacherId) === String(id));

        setTeacher({
          ...details,
          fullName: details?.fullName || details?.teacherName || fromList?.fullName || "",
          pictureAddress: details?.pictureAddress || fromList?.pictureAddress || "",
        });
      })
      .catch((err) => !ignore && setError(err.message))
      .finally(() => !ignore && setLoading(false));

    return () => {
      ignore = true;
    };
  }, [id]);

  const courses = teacher?.courses ?? [];

  const searched = courses.filter((course) =>
    course.title?.toLowerCase().includes(searchTerm.trim().toLowerCase())
  );
  const visible = searched.slice((pageNum - 1) * perPage, pageNum * perPage);

  const changeSearch = (value) => {
    setSearchTerm(value);
    setPageNum(1);
  };

  const choosePerPage = (count) => {
    setPerPage(count);
    setShowPerPage(false);
    setPageNum(1);
  };

  if (loading) return <PageLayout><p className="p-20 text-center">در حال بارگذاری...</p></PageLayout>;
  if (error) return <PageLayout><p className="p-20 text-center">{error}</p></PageLayout>;
  if (!teacher) return null;

  return (
    <PageLayout>
      <div className="mt-16 flex flex-col items-center gap-1 max-[700px]:mt-10">
        <p className="text-[length:var(--font-size-base)] font-bold text-[var(--color-primary-dark)]">
          دوره‌های {teacher.fullName}
        </p>
        <span className="inline-block h-2 w-2 -translate-y-[2px] rotate-45 border-b-[1.5px] border-r-[1.5px] border-[var(--color-primary-dark)]" />
      </div>

      <div className="mx-auto mt-6 flex w-[90%] flex-row items-start gap-6 px-8 pb-20 max-[1000px]:flex-col max-[1000px]:px-4">
        <TeacherInfoCard teacher={teacher} courseCount={courses.length} />

        <div className="flex min-w-0 flex-1 flex-col gap-5 max-[1000px]:w-full">
          <div className="flex items-center gap-[10px] max-[700px]:flex-col max-[700px]:items-stretch">
            <div className="flex h-[68px] w-full flex-1 items-center rounded-2xl bg-[var(--color-bg)] px-7 shadow-[var(--shadow-soft)] max-[700px]:h-[56px]">
              <input
                type="text"
                placeholder="جستجوی دوره"
                value={searchTerm}
                onChange={(e) => changeSearch(e.target.value)}
                className="h-full w-full bg-transparent text-[length:var(--font-size-base)] font-medium text-[var(--color-text-primary)] outline-none placeholder:text-[var(--color-text-secondary)]"
              />
            </div>

            <div className="relative flex h-[68px] w-[200px] shrink-0 items-center rounded-2xl bg-[var(--color-bg)] px-4 shadow-[var(--shadow-soft)] max-[700px]:h-[56px] max-[700px]:w-full">
              <button
                type="button"
                aria-expanded={showPerPage}
                onClick={() => setShowPerPage(!showPerPage)}
                className="flex w-full items-center justify-between text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]"
              >
                تعداد در صفحه: {perPage.toLocaleString("fa-IR")}
                <span className="h-2 w-2 rotate-45 border-b border-r border-[var(--color-text-strong)]" />
              </button>

              <div
                className={`absolute right-0 top-full z-20 mt-2 w-full min-w-[190px] rounded-2xl border border-[var(--color-border-soft)] bg-[var(--color-bg)] p-2 shadow-[var(--shadow-soft)] transition-opacity duration-300 ${
                  showPerPage ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
              >
                {PER_PAGE_OPTIONS.map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => choosePerPage(count)}
                    className={`w-full rounded-(--radius-md) px-4 py-3 text-right text-[length:var(--font-size-sm)] font-medium hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary)] ${
                      perPage === count
                        ? "bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
                        : "text-[var(--color-text-primary)]"
                    }`}
                  >
                    {count.toLocaleString("fa-IR")} دوره
                  </button>
                ))}
              </div>
            </div>
          </div>

          {visible.length > 0 ? (
            <div className="grid grid-cols-3 gap-6 max-[1300px]:grid-cols-2 max-[700px]:grid-cols-1">
              {visible.map((course) => (
                <TeacherCourseItem key={course.courseId} course={course} />
              ))}
            </div>
          ) : (
            <p className="py-16 text-center text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]">
              {courses.length === 0
                ? "این استاد هنوز دوره‌ای ثبت نکرده است."
                : "دوره‌ای با این نام پیدا نشد. عبارت دیگری را جستجو کنید."}
            </p>
          )}

          {searched.length > perPage && (
            <Pagination
              current={pageNum}
              totalCount={searched.length}
              perPage={perPage}
              onChange={setPageNum}
            />
          )}
        </div>
      </div>
    </PageLayout>
  );
};

export default TeacherDetail;