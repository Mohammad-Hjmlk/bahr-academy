import { useState } from "react";
import { useTranslation } from "react-i18next";
import { addCourseFavorite } from "../../api/courses.js";
import { addNewsFavorite } from "../../api/news.js";
import { error } from "./feedback.jsx";

const apis = {
  course: addCourseFavorite,
  news: addNewsFavorite,
};

const Favorite = ({ type, id, className = "" }) => {
  const { t } = useTranslation();

  const favoriteKey = `${type}Favorite:${id}`;

  const [favorite, setFavorite] = useState(localStorage.getItem(favoriteKey) === "1");
  const [loading, setLoading] = useState(false);

  const addFavorite = () => {
    if (loading || favorite) return;

    setLoading(true);
    apis[type](id)
      .then(() => {
        setFavorite(true);
        localStorage.setItem(favoriteKey, "1");
      })
      .catch((err) => error(err.message))
      .finally(() => setLoading(false));
  };

  return (
    <button
      onClick={addFavorite}
      disabled={loading || favorite}
      className={`flex cursor-pointer items-center gap-3 max-[700px]:gap-2 ${className}`}
    >
      <p className="text-[length:var(--font-size-base)] font-medium text-[var(--color-primary-dark)] max-[700px]:text-[length:var(--font-size-xs)]">
        {t("favorite.add")}
      </p>
      <img
        src={favorite ? "/picture/carbon--favorite-filled (2).svg" : "/picture/carbon--favorite (1).svg"}
        className="w-[25px] max-[700px]:w-[22px]"
      />
    </button>
  );
};

export default Favorite;