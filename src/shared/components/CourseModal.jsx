import { useEffect } from "react";
import { createPortal } from "react-dom";

const variants = {
  primary:
    "bg-(color:--color-primary) text-(color:--color-on-primary) hover:bg-(color:--color-primary-hover)",
  outline:
    "border-2 border-(color:--color-primary) text-(color:--color-primary) hover:bg-(color:--color-bg-muted)",
  danger:
    "border-2 border-(color:--color-danger) text-(color:--color-danger) hover:bg-(color:--color-danger) hover:text-(color:--color-on-primary)",
};


const CourseModal = ({ open, onClose, title, image, details = [], actions = [] }) => {
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e) => e.key === "Escape" && onClose?.();
    document.addEventListener("keydown", onKeyDown);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="relative flex h-[400px] w-[300px] max-w-full flex-col rounded-(--radius-md) bg-(color:--color-bg-soft) p-(--space-4) shadow-(--shadow-soft)"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن"
          className="absolute left-3 top-3 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-(length:--font-size-base) text-(color:--color-text-secondary) hover:bg-(color:--color-bg-muted)"
        >
          ✕
        </button>

        <div className="flex flex-col items-center gap-(--space-2)">
          {image && <img src={image} alt="" className="h-[72px] w-[72px] rounded-full object-cover" />}
          <p className="line-clamp-2 text-center text-(length:--font-size-base) font-bold text-(color:--color-text-primary)">
            {title}
          </p>
        </div>

        <div className="my-(--space-3) h-px w-full bg-(color:--color-bg-muted)" />

        <div className="flex flex-1 flex-col gap-(--space-3) overflow-y-auto">
          {details.map((item) => (
            <div key={item.label} className="flex items-center justify-between gap-(--space-2) text-(length:--font-size-xs)">
              <span className="text-(color:--color-text-secondary)">{item.label}</span>
              <span className="text-(color:--color-text-primary)">{item.value}</span>
            </div>
          ))}
        </div>

        {actions.length > 0 && (
          <div className="mt-(--space-3) flex gap-(--space-2)">
            {actions.map((action) => (
              <button
                key={action.label}
                type="button"
                disabled={action.disabled}
                onClick={action.onClick}
                className={`h-10 flex-1 cursor-pointer rounded-(--radius-pill) text-(length:--font-size-xs) font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                  variants[action.variant ?? "primary"]
                }`}
              >
                {action.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
};

export default CourseModal;