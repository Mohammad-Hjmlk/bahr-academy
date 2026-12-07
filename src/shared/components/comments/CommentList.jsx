import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { commentsApi } from "../../../api/comments.js";
import CommentItem from "./CommentItem.jsx";
import CommentForm from "./CommentForm.jsx";
import { formatNumber } from "../../../i18n/config.js";

const sortOptions = [
  { labelKey: "comments.sort.newest", value: "newest" },
  { labelKey: "comments.sort.mostLiked", value: "likes" },
  { labelKey: "comments.sort.replied", value: "replied" },
];

const CommentList = ({ type, targetId }) => {
  const { t, i18n } = useTranslation();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sort, setSort] = useState(sortOptions[0]);
  const [showSort, setShowSort] = useState(false);
  const [replyTo, setReplyTo] = useState(null);

  const loadComments = () =>
    commentsApi[type]
      .getComments(targetId)
      .then((data) => setComments(Array.isArray(data) ? data : data?.data ?? data?.items ?? []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));

  useEffect(() => {
    setLoading(true);
    setError("");
    loadComments();
  }, [type, targetId]);

  const chooseSort = (option) => {
    setSort(option);
    setShowSort(false);
  };

  const toggleReply = (id) => setReplyTo(replyTo === id ? null : id);
  const repliesOf = (id) => comments.filter((c) => c.parentId === id);

  const sorted = [...comments].sort((a, b) => {
    if (sort.value === "likes") return b.likeCount - a.likeCount;
    if (sort.value === "replied") return repliesOf(b.id).length - repliesOf(a.id).length;
    return new Date(b.insertDate) - new Date(a.insertDate);
  });

  return (
    <div dir={i18n.dir()} className="mx-auto mt-16 w-[88%] max-w-[1290px] pb-20 max-[700px]:mt-10 max-[700px]:w-[90%] max-[700px]:pb-14">
      <div className="rounded-[var(--radius-lg)] bg-[var(--color-bg-soft)] p-6 shadow-[var(--shadow-soft)] max-[700px]:p-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[length:var(--font-size-lg)] font-bold text-[var(--color-text-primary)]">
            {t("comments.title", { total: formatNumber(comments.length) })}
          </h2>

          <div className="relative">
            <button
              onClick={() => setShowSort(!showSort)}
              className="flex h-10 cursor-pointer items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--color-secondary)] bg-[var(--color-bg)] px-4 text-[length:var(--font-size-sm)] text-[var(--color-text-primary)]"
            >
              <span>{t(sort.labelKey)}</span>
              <img src="/picture/fall.png" className="w-[17px] h-[17px]"  />
             
            </button>

            {showSort && (
              <div className="absolute left-0 top-12 z-20 flex w-40 flex-col overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-secondary)] bg-[var(--color-bg)] shadow-[var(--shadow-card)]">
                {sortOptions.map((item) => (
                  <button
                    key={item.value}
                    onClick={() => chooseSort(item)}
                    className={`cursor-pointer px-4 py-2 text-right text-[length:var(--font-size-sm)] hover:bg-[var(--color-bg-muted)] ${
                      sort.value === item.value ? "font-bold text-[var(--color-primary)]" : "text-[var(--color-text-primary)]"
                    }`}
                  >
                    {t(item.labelKey)}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {loading && <p className="mt-5 text-center text-[var(--color-text-secondary)]">{t("comments.loading")}</p>}
        {error && <p className="mt-5 text-center text-[var(--color-text-secondary)]">{error}</p>}
        {!loading && !error && sorted.length === 0 && (
          <p className="mt-5 text-center text-[var(--color-text-secondary)]">{t("comments.empty")}</p>
        )}

        <div className="mt-5 flex max-h-[430px] flex-col gap-3 overflow-y-auto pl-1 max-[700px]:max-h-[520px]">
          {sorted.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              replies={repliesOf(comment.id)}
              type={type}
              targetId={targetId}
              open={replyTo === comment.id}
              onToggleReply={() => toggleReply(comment.id)}
              reload={loadComments}
            />
          ))}
        </div>

        <CommentForm type={type} targetId={targetId} onSent={loadComments} />
      </div>
    </div>
  );
};

export default CommentList;