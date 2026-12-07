import { Link } from "react-router-dom";
import { blogUrl } from "../../routes.js";
import { BASE_URL } from "../../api/client.js";

const BlogCard = ({ blog, className }) => (
  <Link to={blogUrl(blog.id)} className={className}>
    <div
      className="flex h-[300px] w-full flex-col rounded-(--radius-lg) border border-[var(--color-border)] bg-[var(--color-bg-soft)] p-5 shadow-[var(--shadow-card)]
      max-[700px]:h-[285px] max-[700px]:rounded-[40px]"
    >
      <img
        src={
          blog.currentImageAddress?.replace("http://87.107.5.212:3001", BASE_URL) ||
          "/picture/react.png"
        }
        onError={(e) => {
          e.currentTarget.onerror = null;
          e.currentTarget.src = "/picture/react.png";
        }}
        className="mx-auto mt-8 h-[130px] w-[140px] object-contain"
      />

      <h3 className="mt-8 text-center text-[length:var(--font-size-base)] font-semibold">
        {blog.title}
      </h3>

      <div className="flex w-full flex-wrap items-center justify-between px-3 py-[15px] text-[var(--color-text-secondary)] max-[700px]:text-[length:var(--font-size-xs)]">
        <span className="group relative">
          <span className="block max-w-[90px] truncate max-[700px]:max-w-[70px]">
            {blog.addUserFullName}
          </span>
          <span className="pointer-events-none absolute right-0 top-full z-20 mt-1 hidden whitespace-nowrap rounded-md bg-[var(--color-bg-soft)] px-2 py-1 text-[length:var(--font-size-xs)] shadow-[var(--shadow-card)] border border-[var(--color-border)] group-hover:block">
            {blog.addUserFullName}
          </span>
        </span>

        <div className="flex items-center gap-2">
          <span className="text-[length:var(--font-size-sm)] font-medium text-[var(--color-text-secondary)] max-[700px]:text-[length:var(--font-size-2xs)]">
            {blog.insertDate &&
              new Date(blog.insertDate).toLocaleDateString("fa-IR")}
          </span>
          <img src="/picture/date.svg" className="h-6 w-6 max-[700px]:h-4 max-[700px]:w-4" />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[length:var(--font-size-sm)] font-medium text-[var(--color-text-secondary)] max-[700px]:text-[length:var(--font-size-2xs)]">
            {blog.currentView}
          </span>
          <img src="/picture/eye.svg" className="h-6 w-6 max-[700px]:h-4 max-[700px]:w-4" />
        </div>
      </div>
    </div>
  </Link>
);

export default BlogCard;