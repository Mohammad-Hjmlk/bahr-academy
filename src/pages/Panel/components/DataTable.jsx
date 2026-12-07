import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Loading } from "../../../shared/components/feedback.jsx";

const Badge = ({ text, ok }) => (
  <span
    className={`inline-block px-(--space-2) border rounded-(--radius-pill) text-(length:--font-size-xs) text-center ${
      ok
        ? "border-(color:--color-success) text-(color:--color-success)"
        : "border-(color:--color-danger-light) text-(color:--color-danger)"
    }`}
  >
    {text}
  </span>
);

const NameCell = ({ image, name }) => (
  <div className="flex items-center gap-(--space-2)">
    <img src={image}  className="w-6 h-6 rounded-full" />
    <p>{name}</p>
  </div>
);

const DataTable = ({ 
    filters = [],
  columns,
  rows,
  loading = false,
  pageCount = 1,
  onPageChange,
  onFilterChange,
  activeFilter,
  onRowClick,
  
}) => {
  const { t } = useTranslation("panel");
  const [page, setPage] = useState(1);
  const actionTitles = ["reserves", "favCourses", "favBlogs", "comments"].map((ns) => t(`${ns}.operations`));
  const isAction = (col) => actionTitles.includes(col.title);

  const changePage = (number) => {
    setPage(number);
    onPageChange?.(number);
  };

  return (
    <div className="flex-1 min-w-0 max-w-full flex flex-col gap-(--space-4) p-(--space-4) rounded-(--radius-md) bg-(color:--color-bg-soft) shadow-(--shadow-soft)">
      {filters.length > 0 && (
        <div className="flex flex-wrap gap-(--space-2)">
          {filters.map((item) => (
            <div
              key={item.id}
              onClick={() => onFilterChange?.(item.id)}
              className={`px-(--space-3) py-(--space-1) text-(length:--font-size-xs) cursor-pointer ${
                activeFilter === item.id
                  ? "text-(color:--color-primary) font-bold"
                  : "text-(color:--color-text-secondary)"
              }`}
            >
              {item.title}
            </div>
          ))}
        </div>
      )}

      {loading && <Loading className="mt-[150px]" size="h-28 w-28" />}

      {!loading && (
        <div className="w-full max-w-full overflow-x-auto overscroll-x-contain max-[700px]:hidden [-webkit-overflow-scrolling:touch]">
          <div style={{ minWidth: columns.length * 140 }}>
            <div className="grid grid-flow-col auto-cols-fr items-center gap-(--space-6) px-(--space-3) py-(--space-2) rounded-(--radius-sm) bg-(color:--color-bg-muted) text-(color:--color-text-secondary) text-(length:--font-size-xs)">
              {columns.map((col) => (
                <p key={col.title}>{col.title}</p>
              ))}
            </div>

            {rows.map((row) => (
              <div
                key={row.id}
                onClick={() => onRowClick?.(row)}
                className={`${onRowClick ? "cursor-pointer hover:bg-(color:--color-bg-muted) " : ""}grid grid-flow-col auto-cols-fr items-center gap-(--space-6) px-(--space-3) py-(--space-3) border-b border-(color:--color-bg-muted) text-(color:--color-text-primary) text-(length:--font-size-xs)`}
              >
                {columns.map((col) => (
                  <div key={col.title} className="min-w-0">{col.render ? col.render(row) : row[col.key]}</div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && (
        <div className="hidden flex-col gap-(--space-3) max-[700px]:flex">
          {rows.map((row) => {
            const show = (col) => (col.render ? col.render(row) : row[col.key]);
            const [head, ...rest] = columns.filter((col) => !isAction(col));

            return (
              <div
                key={row.id}
                onClick={() => onRowClick?.(row)}
                className="flex flex-col gap-(--space-3) p-(--space-4) rounded-(--radius-lg) border border-(color:--color-bg-muted) bg-(color:--color-bg) shadow-(--shadow-soft)"
              >
                <div className="flex items-center justify-between gap-(--space-2) pb-(--space-3) border-b border-(color:--color-bg-muted)">
                  <div className="min-w-0 text-(length:--font-size-sm) font-bold text-(color:--color-text-primary)">{show(head)}</div>
                  <div className="flex shrink-0 items-center gap-(--space-2)">
                    {columns.filter(isAction).map((col) => (
                      <div key={col.title}>{show(col)}</div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-x-(--space-3) gap-y-(--space-3)">
                  {rest.map((col) => (
                    <div key={col.title} className={`flex min-w-0 flex-col gap-1 ${String(row[col.key] ?? "").length > 24 ? "col-span-2" : ""}`}>
                      <span className="text-(length:--font-size-2xs) text-(color:--color-text-secondary)">{col.title}</span>
                      <div className="min-w-0 break-words text-(length:--font-size-xs) font-medium text-(color:--color-text-primary)">{show(col)}</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {pageCount > 1 && (
        <div className="flex justify-center gap-(--space-2) mt-auto">
          {Array.from({ length: pageCount }, (_, i) => i + 1).map((number) => (
            <button
              key={number}
              onClick={() => changePage(number)}
              className={`w-7 h-7 rounded-(--radius-sm) text-(length:--font-size-xs) cursor-pointer ${
                number === page
                  ? "bg-(color:--color-primary) text-(color:--color-text-inverse)"
                  : "text-(color:--color-text-secondary)"
              }`}
            >
              {number}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export { Badge, NameCell };
export default DataTable;