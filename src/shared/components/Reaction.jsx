
import { useState } from "react";
import { addCourseLike, addCourseDisslike } from "../../api/courses.js";
import { addNewsLike, addNewsDislike } from "../../api/news.js";
import { formatNumber } from "../../i18n/config.js";
import { error } from "./feedback.jsx";

const apis = {
  course: { like: addCourseLike, dislike: addCourseDisslike },
  news: { like: addNewsLike, dislike: addNewsDislike },
};

const Reaction = ({ type, id, likeCount, dislikeCount, className = "" }) => {
  const api = apis[type];
  const reactionKey = `${type}Reaction:${id}`;

  const [likes, setLikes] = useState(likeCount || 0);
  const [dislikes, setDislikes] = useState(dislikeCount || 0);
  const [reaction, setReaction] = useState(localStorage.getItem(reactionKey));
  const [busy, setBusy] = useState(false);

  const react = (kind) => {
    if (busy || reaction === kind) return;

    setBusy(true);
    api[kind](id)
      .then(() => {
        if (reaction === "like") setLikes((n) => n - 1);
        if (reaction === "dislike") setDislikes((n) => n - 1);

        if (kind === "like") setLikes((n) => n + 1);
        else setDislikes((n) => n + 1);

        setReaction(kind);
        localStorage.setItem(reactionKey, kind);
      })
      .catch((err) => error(err.message))
      .finally(() => setBusy(false));
  };

  const buttons = [
    { kind: "like", count: likes, iconClass: "h-6 w-6" },
    { kind: "dislike", count: dislikes, iconClass: "h-6 w-6 rotate-180" },
  ];

  return (
    <div className={`flex items-center gap-5 ${className}`}>
      {buttons.map(({ kind, count, iconClass }) => (
        <button
          key={kind}
          onClick={() => react(kind)}
          disabled={busy || reaction === kind}
          className="flex items-center gap-1"
        >
          <span className="text-[length:var(--font-size-sm)] font-bold text-[var(--color-primary-dark)]">
            {formatNumber(count)}
          </span>
          <img
            src={reaction === kind ? "/picture/like2.svg" : "/picture/like1.svg"}
            className={iconClass}
          />
        </button>
      ))}
    </div>
  );
};

export default Reaction;
