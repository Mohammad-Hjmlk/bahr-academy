import { useState, useEffect } from "react";
import { getProfile, getMyCourses, getReserves, getFavoriteNews, getStudentHomeworks } from "../../api/panel.js";
import { BASE_URL } from "../../api/client.js";

// فیلدهایی که تو صفحهٔ پروفایل پر میشن؛ درصد تکمیل پروفایل از روی همین‌ها حساب میشه
const profileFields = ["fName", "lName", "birthDay", "latitude", "longitude", "currentPictureAddress"];

const fixImage = (url) => url?.replace("http://87.107.5.212:3001", BASE_URL).replace("http://", "https://");

const ListCard = ({ title, items, onMore }) => (
  <div className="flex-1 flex flex-col gap-(--space-4) p-(--space-4) rounded-(--radius-md) bg-(color:--color-bg-soft) shadow-(--shadow-soft)">
    <div className="flex justify-between items-center">
      <p className="text-(color:--color-primary) text-(length:--font-size-lg) font-bold">{title}</p>
      {items.length > 2 && (
        <button type="button" onClick={onMore} className="text-(color:--color-primary) text-(length:--font-size-xs) cursor-pointer">
          مشاهده همه
        </button>
      )}
    </div>

    {items.length === 0 && (
      <p className="text-(color:--color-text-secondary) text-(length:--font-size-sm)">موردی وجود ندارد</p>
    )}

    <div className="flex flex-col gap-(--space-4)">
      {items.slice(0, 2).map((item) => (
        <div key={item.id} className="flex items-center gap-(--space-3)">
          <img
            src={item.image || undefined}
            alt=""
            className="w-[155px] min-w-[80px] h-[clamp(48px,7vh,73px)] shrink-0 rounded-(--radius-md) bg-(color:--color-border) object-cover max-[700px]:size-14 max-[700px]:min-w-14"
          />

          <div className="flex-1 min-w-0 flex flex-col gap-(--space-2)">
            <p className="text-(color:--color-primary) text-(length:--font-size-base) font-bold">{item.title}</p>
            <div className="flex justify-between items-center">
              <p className="text-(color:--color-text-primary) text-(length:--font-size-xs)">{item.subtitle}</p>
              <button type="button" onClick={onMore} className="text-(color:--color-primary) text-(length:--font-size-xs) cursor-pointer">
                اطلاعات بیشتر
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

// go: تابعی که Panel میده تا بشه رفت به بخش‌های دیگه (مثلاً go("courses"))
const Dashboard = ({ go }) => {
  const [data, setData] = useState({ profile: {}, courses: [], reserves: [], news: [], homeworks: [] });

  useEffect(() => {
    Promise.all([
      getProfile().catch(() => ({})),
      getMyCourses().catch(() => ({})),
      getReserves().catch(() => []),
      getFavoriteNews().catch(() => []),
      getStudentHomeworks().catch(() => []),
    ]).then(([profile, myCourses, reserves, news, homeworks]) => {
      setData({
        profile,
        courses: myCourses.listOfMyCourses ?? [],
        reserves: [...reserves].sort((a, b) => new Date(b.insertDate) - new Date(a.insertDate)),
        news: Array.isArray(news) ? news : Object.values(news).find(Array.isArray) ?? [],
        homeworks,
      });
    });
  }, []);

  const { profile, courses, reserves, news, homeworks } = data;

  // پروفایل: چند تا از فیلدها پر شده. پرداختی: دوره‌های خریده‌شده نسبت به (خریده‌شده + همهٔ رزروها)
  const filled = profileFields.filter((field) => profile[field]).length;
  const bought = courses.length;
  const total = bought + reserves.length;

  const stats = [
    { id: 1, title: "پروفایل", percent: Math.round((filled / profileFields.length) * 100), color: "var(--color-success)" },
    { id: 2, title: "پرداختی ها", percent: total ? Math.round((bought / total) * 100) : 0, color: "var(--color-accent)" },
  ];

  const activities = [
    { id: 1, text: "تعداد دوره‌های خریداری‌شده", count: bought, page: "courses", color: "var(--color-success)" },
    { id: 2, text: "تعداد تکالیف", count: homeworks.length, page: "homeworks", color: "var(--color-danger-light)" },
  ];

  const reservedItems = reserves.map((item) => ({
    id: item.reserveId,
    image: fixImage(item.image),
    title: item.courseName,
    subtitle: item.teacher,
  }));

  const blogItems = news.map((item) => ({
    id: item.favoriteId,
    image: fixImage(item.currentImageAddress),
    title: item.title,
    subtitle: item.addUserFullName,
  }));

  return (
    <div className="flex-1 flex flex-wrap gap-(--space-4) p-(--space-4) rounded-(--radius-md) bg-(color:--color-bg-soft) shadow-(--shadow-soft)">
      <div className="flex-[24] min-w-[260px] flex flex-col justify-between gap-(--space-4) p-(--space-4) rounded-(--radius-md) bg-(color:--color-bg-soft) shadow-(--shadow-soft)">
        <div className="flex flex-col items-center gap-(--space-2)">
          <img
            src={fixImage(profile.currentPictureAddress)}
            alt=""
            className="size-[clamp(64px,11vh,108px)] rounded-full border-[4px] border-(color:--color-primary) object-cover"
          />
          <p className="text-(color:--color-text-primary) text-(length:--font-size-lg) font-bold">
            {profile.fName} {profile.lName}
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-(--space-6)">
          {stats.map((stat) => (
            <div key={stat.id} className="flex flex-col items-center gap-(--space-2)">
              <p className="text-(color:--color-primary) text-(length:--font-size-sm) font-bold">{stat.title}</p>
              <div
                className="size-[clamp(64px,13vh,100px)] rounded-full p-[7px]"
                style={{ background: `conic-gradient(${stat.color} ${stat.percent}%, var(--color-bg-track) 0)` }}
              >
                <div
                  className="size-full flex justify-center items-center rounded-full border-[6px] border-(color:--color-bg-soft) text-(color:--color-text-inverse) text-(length:--font-size-sm) font-bold"
                  style={{ background: stat.color }}
                >
                  {stat.percent}%
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-(--space-3)">
          <p className="text-(color:--color-text-primary) text-(length:--font-size-base) font-bold">فعالیت های شما</p>

          {activities.map((activity) => (
            <button
              key={activity.id}
              type="button"
              onClick={() => go(activity.page)}
              className="flex items-center gap-(--space-3) p-(--space-2) border border-(color:--color-border) rounded-(--radius-md) cursor-pointer"
            >
              <div
                className="size-[44px] shrink-0 flex justify-center items-center rounded-full text-(color:--color-text-inverse) text-(length:--font-size-sm)"
                style={{ background: activity.color }}
              >
                ✓✓
              </div>
              <p className="flex-1 text-start text-(color:--color-text-secondary) text-(length:--font-size-xs) leading-[1.8]">
                {activity.text}: <b>{activity.count.toLocaleString("fa-IR")}</b>
              </p>
            </button>
          ))}
        </div>
      </div>

      <div className="flex-[26] min-w-[260px] flex flex-col gap-(--space-4)">
        <ListCard title="دوره های رزرو شده" items={reservedItems} onMore={() => go("reserves")} />
        <ListCard title="بلاگ های موردعلاقه" items={blogItems} onMore={() => go("favBlogs")} />
      </div>
    </div>
  );
};

export default Dashboard;