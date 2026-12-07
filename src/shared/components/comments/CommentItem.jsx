import { useFormik } from "formik";
import { useTranslation } from "react-i18next";
import { commentsApi } from "../../../api/comments.js";
import { BASE_URL } from "../../../api/client.js";
import { success, error } from "../../../shared/components/feedback.jsx";
import { formatDate, formatNumber } from "../../../i18n/config.js";

const thumbButton =
  "flex cursor-pointer items-center gap-1 text-[var(--color-primary)] hover:text-[var(--color-primary-hover)]";

const Avatar = ({ item, size }) => {
  const { t } = useTranslation();

  return item.pictureAddress ? (
    <img
      src={item.pictureAddress.replace(/^http:\/\/[\d.]+:3001/, BASE_URL)}
      className={`${size} shrink-0 rounded-full object-cover`}
    />
  ) : (
    <div className={`${size} flex shrink-0 items-center justify-center rounded-full bg-[var(--color-primary)] font-bold text-[var(--color-text-inverse)]`}>
      {item.author?.[0] ?? t("comments.avatarFallback")}
    </div>
  );
};

const PendingBadge = () => {
  const { t } = useTranslation();

  return (
    <span className="rounded-[var(--radius-pill)] bg-[var(--color-secondary)] px-2 py-[2px] text-[length:var(--font-size-xs)] text-[var(--color-primary)]">
      {t("comments.pending")}
    </span>
  );
};

const Thumbs = ({ item, onReact, iconSize, textSize }) => (
  <>
    
    <button onClick={() => onReact(item, "like")} className={thumbButton}>
      <span className={`${textSize} font-bold`}>
        {formatNumber(item.likeCount)}
      </span>

      <img
        src={item.currentUserIsLike ? "/picture/like2.svg" : "/picture/like1.svg"}
        className={iconSize}
      />
    </button>
 
    <button onClick={() => onReact(item, "dislike")} className={thumbButton}>
      <span className={`${textSize} font-bold`}>
        {formatNumber(item.disslikeCount)}
      </span>

      <img
        src={item.currentUserIsDissLike ? "/picture/like2.svg" : "/picture/like1.svg"}
        className={`${iconSize} rotate-180`}
      />
    </button>
  </>
);

const CommentItem = ({ comment, replies, type, targetId, open, onToggleReply, reload }) => {
  const { t } = useTranslation();

  const formik = useFormik({
    initialValues: { text: "" },
    onSubmit: async ({ text }, { resetForm }) => {
      try {
        await commentsApi[type].addReply({
          targetId,
          parentId: comment.id,
          title: t("comments.reply.defaultTitle"),
          describe:text,
        });
        resetForm();
        onToggleReply();
        success(t("comments.reply.sent"));
        reload();
      } 
      catch (err) { error(err.message)}     
    },
  });

  const canSend = formik.values.text && !formik.isSubmitting;
 

  const toggle = () => {
    formik.resetForm();
    onToggleReply();
  };

const onReact = (item, kind) => {
  if (item.currentUserIsLike || item.currentUserIsDissLike) return;

  commentsApi[type][kind](item.id)
    .then(() => reload())
    .catch((err) => alert(err.message));
};

  return (
    <div className="rounded-[var(--radius-md)] border border-[var(--color-secondary)]/50 bg-[var(--color-bg)] px-4 py-3">
      <div className="flex items-center gap-4 max-[700px]:flex-col max-[700px]:items-stretch">
        <div className="flex w-[60%] items-start gap-3 max-[700px]:w-full">
          <Avatar item={comment} size="h-10 w-10" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[length:var(--font-size-sm)] font-bold text-[var(--color-text-primary)]">{comment.author}</span>
              <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-secondary)]">
                {formatDate(comment.insertDate)}
              </span>
              {!comment.accept && <PendingBadge />}
            </div>
            <p className="mt-1 text-[length:var(--font-size-sm)] font-bold text-[var(--color-primary)]">{comment.title}</p>
            <p className="text-[length:var(--font-size-sm)] leading-7 text-[var(--color-text-secondary)]">{comment.describe}</p>
          </div>
        </div>

        <div className="flex w-[40%] items-center justify-end gap-5 max-[700px]:w-full max-[700px]:justify-start">
          <Thumbs item={comment} onReact={onReact} iconSize="h-5 w-5" textSize="text-[length:var(--font-size-sm)]" />
          <button
            onClick={toggle}
            className={`cursor-pointer rounded-[var(--radius-pill)] border border-[var(--color-accent)] px-4 py-1 text-[length:var(--font-size-xs)] font-medium hover:bg-[var(--color-primary)] hover:text-[var(--color-text-inverse)] ${open ? "bg-[var(--color-primary)] text-[var(--color-text-inverse)]" : "text-[var(--color-primary)]"}`}
          >
            {t("actions.reply")}
          </button>
        </div>
      </div>

      <div className={`grid transition-all duration-300 ease-out ${open ? "mt-3 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
        <div className="overflow-hidden">
          <div className="mr-12 flex items-center gap-3 rounded-[var(--radius-md)] border border-dashed border-[var(--color-accent)] bg-[var(--color-bg-muted)] p-3 shadow-[var(--shadow-soft)] max-[700px]:mr-0 max-[700px]:flex-col max-[700px]:items-stretch">
            <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-[var(--color-accent)] max-[700px]:hidden" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10 8V4l-7 7 7 7v-4c5 0 8 1.5 11 6-1-6-4-11-11-12z" />
            </svg>
            <input
              {...formik.getFieldProps("text")}
              onKeyDown={(e) => e.key === "Enter" && canSend && formik.handleSubmit()}
              placeholder={t("comments.reply.placeholder")}
              className="h-10 flex-1 rounded-[var(--radius-pill)] border border-[var(--color-secondary)] bg-[var(--color-bg)] px-4 text-[length:var(--font-size-sm)] outline-none placeholder:text-[var(--color-text-secondary)] focus:border-[var(--color-border-focus)]"
            />
            <div className="flex items-center gap-2">
              <button
                onClick={formik.handleSubmit}
                disabled={!canSend}
                className="h-10 cursor-pointer rounded-[var(--radius-pill)] bg-[var(--color-primary)] px-5 text-[length:var(--font-size-xs)] font-semibold text-[var(--color-text-inverse)] hover:bg-[var(--color-primary-hover)] disabled:cursor-default disabled:opacity-50"
              >
                {formik.isSubmitting ? t("status.sending") : t("comments.reply.submit")}
              </button>
              <button
                onClick={toggle}
                className="h-10 cursor-pointer px-3 text-[length:var(--font-size-xs)] text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
              >
                {t("actions.close")}
              </button>
            </div>
          </div>
        </div>
      </div>

      {replies.length > 0 && (
        <div className="mr-12 mt-3 flex flex-col gap-2 max-[700px]:mr-3">
          {replies.map((reply) => (
            <div key={reply.id} className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border-r-4 border-[var(--color-accent)] bg-[var(--color-bg-muted)] px-3 py-2">
              <div className="flex min-w-0 items-start gap-2">
                <Avatar item={reply} size="h-8 w-8" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[length:var(--font-size-xs)] font-bold text-[var(--color-text-primary)]">{reply.author}</span>
                    <span className="text-[length:var(--font-size-xs)] text-[var(--color-text-secondary)]">
                      {formatDate(reply.insertDate)}
                    </span>
                    {!reply.accept && <PendingBadge />}
                  </div>
                  <p className="text-[length:var(--font-size-sm)] leading-6 text-[var(--color-text-secondary)]">{reply.describe}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <Thumbs item={reply} onReact={onReact} iconSize="h-4 w-4" textSize="text-[length:var(--font-size-xs)]" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CommentItem;