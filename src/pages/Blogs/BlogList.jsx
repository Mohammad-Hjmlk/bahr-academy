
import { Link } from "react-router-dom";
import { blogUrl } from "../../routes.js";
import { BASE_URL } from "../../api/client.js";
import { formatDate, formatNumber } from "../../i18n/config.js";
import { Loading } from "../../shared/components/feedback.jsx";

const metaText =
  "text-[length:var(--font-size-sm)] font-medium text-[var(--color-text-secondary)] max-[700px]:text-[length:var(--font-size-2xs)]";

const metaIcon = "h-6 w-6 max-[700px]:h-4 max-[700px]:w-4";

const BlogList = ({ blogs, loading, error }) => (
  <div className="grid grid-cols-2 gap-6 max-[700px]:grid-cols-1">
    {loading && <Loading className="col-span-full" />}
    {error && <p>{error}</p>}

    {blogs.map((blog) => (
      <Link to={blogUrl(blog.id)} key={blog.id}>
        <div className="flex flex-col h-[340px] items-center rounded-[48px] bg-[var(--color-bg-soft)] px-8 pb-9 pt-[50px] shadow-[var(--shadow-hover)] max-[700px]:rounded-[40px] max-[700px]:px-5 max-[700px]:pb-6 max-[700px]:pt-5">
          <img
            src={blog.currentImageAddress?.replace("http://87.107.5.212:3001", BASE_URL) || "/picture/react.png"}
            className="h-[140px] w-[185px] max-[700px]:h-[150px] max-[700px]:w-[170px]"
          />

          <p className="mt-10 text-center text-[length:var(--font-size-base)] font-bold text-[var(--color-text-strong)] max-[700px]:mt-4 max-[700px]:text-[13px]">
            {blog.title}
          </p>

          <div className="mt-6 px-3 flex w-full items-center justify-between gap-2 max-[700px]:mt-4">
            <span className={metaText}>{blog.newsCatregoryName}</span>

            <div className="flex items-center gap-2">
              <span className={metaText}>{formatDate(blog.insertDate)}</span>
              <img src="/picture/date.svg" className={metaIcon} />
            </div>

            <div className="flex items-center gap-2">
              <span className={metaText}>{formatNumber(blog.currentView)}</span>
              <img src="/picture/eye.svg" className={metaIcon} />
            </div>
          </div>
        </div>
      </Link>
    ))}
  </div>
);

export default BlogList;
