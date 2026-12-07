import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { getCoursesWithPagination, getTechnologies } from "../../api/courses.js";
import PageLayout from "../../shared/layout/PageLayout.jsx";
import Pagination from "../../shared/components/Pagination.jsx";
import CourseFilter, { MAX_PRICE } from "./CourseFilter.jsx";
import CourseItem from "./CourseItem.jsx";
import { Loading } from "../../shared/components/feedback.jsx";

const PER_PAGE = 9;

const sortOptions = [
  { labelKey: "sort.cheapest", col: "cost", type: "asc" },
  { labelKey: "sort.expensive", col: "cost", type: "desc" },
];

const Courses = () => {
  const { t } = useTranslation("courses");
  const [courses, setCourses] = useState([]);
  const [techs, setTechs] = useState([]);
  const [techIds, setTechIds] = useState([]);
  const [price, setPrice] = useState([0, MAX_PRICE]);
  const [sort, setSort] = useState(sortOptions[1]);
  const [showSort, setShowSort] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [query, setQuery] = useState("");
  const [pageNum, setPageNum] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getTechnologies()
      .then((data) => setTechs(data ?? []))
      .catch((err) => setError(err.message));
  }, []);

  // سرچ رو با کمی تاخیر به سرور می‌فرسته (نه با هر حرف)
  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(searchTerm.trim());
      setPageNum(1);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    let ignore = false;

    setLoading(true);
    setError("");

    getCoursesWithPagination({
      Query: query,
      RowsOfPage: PER_PAGE,
      CostDown: price[0],
      CostUp: price[1],
      PageNumber: pageNum,
      TechCount: techIds.length,
      ListTech: techIds,
      SortingCol: sort.col,
      SortType: sort.type,
    })
      .then((data) => {
        if (ignore) return;
        setCourses(data.courseFilterDtos ?? []);
        setTotalCount(data.totalCount);
      })
      .catch((err) => {
        if (ignore) return;
        setCourses([]);
        setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [pageNum, price, techIds, sort, query]);

  const changeTechs = (ids) => {
    setTechIds(ids);
    setPageNum(1);
  };

  const changePrice = (range) => {
    setPrice(range);
    setPageNum(1);
  };

  const resetFilters = () => {
    changeTechs([]);
    changePrice([0, MAX_PRICE]);
  };

  const activeCount = techIds.length + (price[0] > 0 || price[1] < MAX_PRICE ? 1 : 0);

  const chooseSort = (option) => {
    setSort(option);
    setShowSort(false);
    setPageNum(1);
  };

  return (
    <PageLayout>
      <div className=" mx-auto mt-20 flex  flex-col items-center px-4 text-center ">
        <div className="mx-auto flex items-center  h-[120px]   max-[700px]:w-[250px] max-[700px]:h-[100px] max-[700px]:mt-16 max-[700px]:max-w-[420px]  ">
          <img src="/picture/text/Star 1.svg" className=" " />
          <div className="text-[length:var(--font-size-2xl)] font-bold me-10  "> {t("hero.title")}</div>   
          <img src="/picture/text/Group (2).svg" className="mt-[-20px]  me-5"  /> 
        </div>
        <p className="mt-4 max-w-[300px] text-[length:var(--font-size-md)] font-medium leading-7 text-[var(--color-text-secondary)] max-[700px]:text-[length:var(--font-size-base)]">
          {t("hero.description")}
        </p>
        <img src="/picture/Star 2.png" className="me-100" />
      </div>

      <div className="mt-20 flex flex-col items-center gap-1 max-[700px]:mt-14">
        <p className="text-[length:var(--font-size-base)] font-bold text-[var(--color-primary-dark)]">{t("listTitle")}</p>
        <span className="inline-block h-2 w-2 -translate-y-[2px] rotate-45 border-b-[1.5px] border-r-[1.5px] border-[var(--color-primary-dark)]" />
      </div>

      <div className="mx-auto mt-6 flex w-[90%] flex-row items-start gap-6 px-8 max-[1000px]:flex-col max-[1000px]:px-4">
        <CourseFilter
          techs={techs}
          selected={techIds}
          price={price}
          onTechChange={changeTechs}
          onPriceChange={changePrice}
        />

        <div className="flex w-[985px] min-w-0 flex-col gap-5 max-[1000px]:w-full">
          <div className="flex items-center gap-[10px] max-[1000px]:gap-2 max-[700px]:flex-wrap">
            <div className="flex h-[68px] min-w-0 flex-1 items-center justify-between gap-3 rounded-2xl bg-[var(--color-bg)] px-7 max-[1000px]:h-[56px] max-[1000px]:px-4 max-[700px]:basis-full shadow-[var(--shadow-soft)]">
              <input
                type="text"
                placeholder={t("searchPlaceholder")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="h-full w-full bg-transparent text-[length:var(--font-size-base)] font-medium text-[var(--color-text-primary)] outline-none placeholder:text-[var(--color-text-secondary)]"
              />
            </div>

            <div className="relative flex h-[68px] w-[180px] shrink-0 items-center rounded-2xl bg-[var(--color-bg)] px-4 max-[1000px]:h-[44px] max-[1000px]:w-[120px] max-[1000px]:px-3 max-[700px]:flex-1 shadow-[var(--shadow-soft)]">
              <button
                type="button"
                onClick={() => setShowSort(!showSort)}
                className="flex w-full items-center justify-between text-[length:var(--font-size-sm)] text-[var(--color-text-secondary)]"
              >
                {t(sort.labelKey)}
                <span className="h-2 w-2 rotate-45 border-b border-r border-[var(--color-text-strong)]" />
              </button>

              <div
                className={`absolute right-0 top-full z-20 mt-2 w-full min-w-[190px] rounded-2xl border border-[var(--color-border-soft)] bg-[var(--color-bg)] p-2 shadow-[var(--shadow-soft)] transition-opacity duration-300 ${
                  showSort ? "opacity-100" : "pointer-events-none opacity-0"
                }`}
              >
                {sortOptions.map((option) => (
                  <button
                    key={option.labelKey}
                    type="button"
                    onClick={() => chooseSort(option)}
                    className={`w-full rounded-(--radius-md) px-4 py-3 text-right text-[length:var(--font-size-sm)] font-medium hover:bg-[var(--color-primary-soft)] hover:text-[var(--color-primary)] ${
                      sort.labelKey === option.labelKey
                        ? "bg-[var(--color-primary-soft)] text-[var(--color-primary)]"
                        : "text-[var(--color-text-primary)]"
                    }`}
                  >
                    {t(option.labelKey)}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowFilter(true)}
              className="relative hidden h-[44px] px-3 max-[700px]:flex-1 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-bg)] text-[length:var(--font-size-sm)] font-semibold text-[var(--color-primary)] shadow-[var(--shadow-soft)] max-[1000px]:flex"
            >
              {t("filter.title")}{activeCount > 0 && ` (${activeCount})`}
            </button>
          </div>

          <div className="grid grid-cols-3 gap-6 max-[1300px]:grid-cols-2 max-[700px]:grid-cols-1">
            {loading && <Loading className="col-span-full" />}
            {error && <p>{error}</p>}

            {courses.map((course) => (
              <CourseItem key={course.courseId} course={course} />
            ))}
          </div>

          <Pagination
            current={pageNum}
            totalCount={totalCount}
            perPage={PER_PAGE}
            onChange={setPageNum}
          />
        </div>
      </div>

      {showFilter && (
        <div className="fixed inset-0 z-[100] flex items-end bg-black/45" onClick={() => setShowFilter(false)}>
          <div
            className="mx-auto flex max-h-[85vh] w-full max-w-[560px] flex-col rounded-t-[28px] bg-[var(--color-bg)] p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[length:var(--font-size-md)] font-bold text-[var(--color-primary-dark)]">{t("filter.title")}</p>
              <button type="button" onClick={resetFilters} className="text-[length:var(--font-size-sm)] text-[var(--color-primary)]">
                {t("filter.reset")}
              </button>
            </div>
            <div className="overflow-y-auto">
              <CourseFilter
                sheet
                techs={techs}
                selected={techIds}
                price={price}
                onTechChange={changeTechs}
                onPriceChange={changePrice}
              />
            </div>
            <button
              type="button"
              onClick={() => setShowFilter(false)}
              className="mt-4 h-[48px] w-full rounded-(--radius-pill) bg-[var(--color-primary)] font-semibold text-[var(--color-on-primary)]"
            >
              {t("filter.apply")}
            </button>
          </div>
        </div>
      )}
    </PageLayout>
  );
};

export default Courses;