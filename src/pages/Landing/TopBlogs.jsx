
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { getNews } from "../../api/news.js";
import { routes } from "../../routes.js";
import Slider from "../../shared/components/Slider.jsx";
import BlogCard from "../../shared/components/BlogCard.jsx";
import { Loading } from "../../shared/components/feedback.jsx";
import { landingButton } from "../../styles/buttons.js";

const TopBlogs = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { t } = useTranslation("landing");

  useEffect(() => {
    getNews({ PageNumber: 1, RowsOfPage: 20 })
      .then((data) => setBlogs(data.news ?? []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto mb-[95px] w-[82%] max-[900px]:w-[90%] max-[390px]:w-[94%] max-[700px]:mb-[60px]">
      <div className="relative mx-auto h-[120px] w-fit px-7 max-[700px]:h-[100px] max-[700px]:px-4">
        <img src="/picture/text/Star 1 (1).svg" className="ms-[-45px] max-[700px]:ms-[-30px] max-[700px]:w-[30px] h-auto" />
        <div className="whitespace-nowrap text-[length:var(--font-size-xl)] font-bold max-[700px]:text-[length:var(--font-size-title)] ">
          {t("topBlogs.title")}
        </div>
        <img src="/picture/text/Group (4).svg" className="absolute top-[-7px] end-[-9px] ltr:-scale-x-100 max-[700px]:top-[-16px] max-[700px]:end-[9px] max-[700px]:w-[30px] h-auto" />
        <img src="/picture/text/Vector (3).svg" className="absolute top-[74px] end-[-10px] ltr:-scale-x-100 max-[700px]:top-[65px] max-[700px]:end-[8px] max-[700px]:w-[30px] h-auto" />
      </div>

      {loading && <Loading className="mt-12" />}
      {error && <p className="text-center">{error}</p>}

      {!loading && (
        <Slider
          items={blogs}
          type="blogs"
          renderItem={(blog, className) => (
            <BlogCard key={blog.id} blog={blog} className={className} />
          )}
        />
      )}

      <Link to={routes.blogs}>
        <div className={landingButton}>
          {t("actions.viewMore", { ns: "common" })}
        </div>
      </Link>
    </div>
  );
};

export default TopBlogs;
