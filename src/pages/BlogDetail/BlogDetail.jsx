
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";
import { getNews, getNewsDetail } from "../../api/news.js";
import { BASE_URL } from "../../api/client.js";
import { routes } from "../../routes.js";
import PageLayout from "../../shared/layout/PageLayout.jsx";
import Slider from "../../shared/components/Slider.jsx";
import BlogCard from "../../shared/components/BlogCard.jsx";
import Favorite from "../../shared/components/Favorite.jsx";
import Reaction from "../../shared/components/Reaction.jsx";
import CommentList from "../../shared/components/comments/CommentList.jsx";
import BlogInfoCard from "./BlogInfoCard.jsx";
import { Loading } from "../../shared/components/feedback.jsx";

const renderDescription = (value) => {
  try {
    return JSON.parse(value).blocks.map(({ id, type, data }) => {
      if (type === "header") {
        return <h2 key={id} className="text-xl font-bold text-[var(--color-primary-dark)]">{data.text}</h2>;
      }
      if (type === "paragraph") return <p key={id}>{data.text}</p>;
      if (type === "quote") return <blockquote key={id}>{data.text}</blockquote>;
      if (type === "list") {
        const Tag = data.style === "ordered" ? "ol" : "ul";
        return (
          <Tag key={id} className="list-inside list-disc">
            {data.items.map((item, i) => <li key={i}>{item.content ?? item}</li>)}
          </Tag>
        );
      }
      return null;
    });
  } catch {
    return value;
  }
};

const BlogDetail = () => {
  const { id } = useParams();
  const { t } = useTranslation("blogDetail");
  const [blog, setBlog] = useState(null);
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    getNewsDetail(id)
      .then((data) => setBlog(data.detailsNewsDto))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    getNews({ PageNumber: 1, RowsOfPage: 20 })
      .then((data) => setNews((data.news ?? []).filter((item) => String(item.id) !== id)))
      .catch(() => {});
  }, [id]);

  if (loading) {
    return (
      <PageLayout>
        <Loading className="mt-30" />
      </PageLayout>
    );
  }

  if (error) return <p className="p-10 text-center">{error}</p>;
  if (!blog) return null;

  return (
    <PageLayout>
      <div className="mx-auto mt-12 flex w-full max-w-[1282px] flex-row items-start gap-12 px-4 max-[1000px]:flex-col max-[1000px]:gap-8 max-[700px]:mt-6 max-[700px]:w-[88%] max-[700px]:px-0">
        <div className="flex min-w-0 flex-1 flex-col max-[1000px]:w-full">
          <h1 className="text-[length:var(--font-size-xl)] font-bold text-[var(--color-primary-dark)] max-[700px]:text-[length:var(--font-size-subtitle)] max-[700px]:leading-[1.6]">
            {blog.title}
          </h1>
          <p className="mt-4 max-w-[687px] text-[length:var(--font-size-xs)] font-medium leading-6 text-[var(--color-text-secondary)]">
            {blog.miniDescribe}
          </p>

          <img
            src={blog.currentImageAddress?.replace("http://87.107.5.212:3001", BASE_URL)}
            className="mt-8 h-[469px] w-full rounded-(--radius-lg) object-cover max-[1000px]:h-[360px] max-[700px]:mt-5 max-[700px]:aspect-[16/10] max-[700px]:h-auto"
          />

          <div className="mt-3 flex items-center justify-between px-3 max-[700px]:mt-3">
            <Favorite type="news" id={id} />
            <Reaction
              key={id}
              type="news"
              id={id}
              likeCount={blog.currentLikeCount}
              dislikeCount={blog.currentDissLikeCount}
            />
          </div>
        </div>

        <div className="flex w-[416px] shrink-0 flex-col gap-8 max-[1000px]:w-full max-[700px]:gap-6">
          <BlogInfoCard blog={blog} />
        </div>
      </div>

      <div className="mx-auto mt-12 w-[88%] max-w-[1290px] rounded-(--radius-lg) bg-[var(--color-bg-soft)] p-8 shadow-[var(--shadow-hover)] max-[700px]:mt-6 max-[700px]:p-5">
        <p className="text-[length:var(--font-size-subtitle)] font-bold text-[var(--color-primary-dark)] max-[700px]:text-[length:var(--font-size-lg)]">
          {t("description")}
        </p>
        <div className="mt-4 flex flex-col gap-4 text-justify text-[length:var(--font-size-sm)] leading-8 text-[var(--color-text-secondary)] max-[700px]:text-[length:var(--font-size-xs)] max-[700px]:leading-7">
          {renderDescription(blog.describe)}
        </div>
      </div>

      <div className="mx-auto mb-[95px] w-[82%] max-[900px]:w-[90%] max-[700px]:w-[88%] max-[700px]:mb-[60px]">
        <img
          src="/picture/text2.png"
          className="mx-auto mt-10 h-[120px] w-[285px] max-w-full object-contain max-[700px]:w-[250px] max-[700px]:h-[100px]"
        />

        <Slider
          items={news}
          type="blogs"
          renderItem={(item, className) => (
            <BlogCard key={item.id} blog={item} className={className} />
          )}
        />

        <Link to={routes.blogs}>
          <div className="mx-auto my-[60px] flex h-[45px] w-[145px] items-center justify-center rounded-(--radius-pill) bg-[var(--color-primary)] text-center text-[length:var(--font-size-base)] font-semibold leading-[45px] text-[var(--color-on-primary)] max-[700px]:hidden">
            {t("viewMore")}
          </div>
        </Link>
      </div>

      <CommentList type="news" targetId={id} />
    </PageLayout>
  );
};

export default BlogDetail;
