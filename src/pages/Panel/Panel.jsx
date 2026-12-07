
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { logout, getUser, updateAccountInfo } from "../../shared/account.js";
import { routes } from "../../routes.js";
import Sidebar from "./components/Sidebar.jsx";
import AccountModal from "./components/AccountModal.jsx";
import Dashboard from "./Dashboard.jsx";
import MyCourses from "./MyCourses.jsx";
import Reserves from "./Reserves.jsx";
import Classroom from "./Classroom.jsx";
import FavCourses from "./FavCourses.jsx";
import FavBlogs from "./FavBlogs.jsx";
import Profile from "./Profile.jsx";
import Security from "./Security.jsx";
import Tickets from "./Tickets.jsx";
import MyComments from "./MyComments.jsx";
import Homeworks from "./Homeworks.jsx";
import Notifications, { NotificationBell } from "./Notifications.jsx";
import { BASE_URL } from "../../api/client.js";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { getProfile, getUnseenNotifications, payStepTwo } from "../../api/panel.js";
import { getUnreadTicketCount } from "../../api/tickets.js";
import { success, error } from "../../shared/components/feedback.jsx";


const menu = [
  { id: "dashboard", titleKey: "menu.dashboard", Page: Dashboard },
  { id: "courses", titleKey: "menu.courses", Page: MyCourses },
  { id: "reserves", titleKey: "menu.reserves", Page: Reserves },
  { id: "classroom", titleKey: "menu.classroom", Page: Classroom },
  { id: "favCourses", titleKey: "menu.favCourses", Page: FavCourses },
  { id: "favBlogs", titleKey: "menu.favBlogs", Page: FavBlogs },
  { id: "homeworks", titleKey: "menu.homeworks", Page: Homeworks },
  { id: "profile", titleKey: "menu.profile", Page: Profile },
  { id: "security", titleKey: "menu.security", Page: Security },
  { id: "accounts", titleKey: "menu.accounts" },
  { id: "notifications", titleKey: "menu.notifications", Page: Notifications },
  { id: "tickets", titleKey: "menu.tickets", Page: Tickets },
  { id: "payments", titleKey: "menu.payments" },
  { id: "comments", titleKey: "menu.comments", Page: MyComments },
];

const Panel = () => {
  const { t } = useTranslation("panel");
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const [activeId, setActiveId] = useState(pathname.endsWith("/MyCourses") ? "courses" : "dashboard");
  const { Page, titleKey } = menu.find((item) => item.id === activeId);
  const [prof, setProf] = useState({});
  const [unreadTickets, setUnreadTickets] = useState(0);
  const [notificationCount, setNotificationCount] = useState(0);
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountKey, setAccountKey] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    if (logout()) return handleAccountChanged();
    navigate(routes.login);
  };

  const handleAccountChanged = () => {
    setAccountOpen(false);
    setProf({});
    setNotificationCount(0);
    setActiveId("dashboard");
    setAccountKey((key) => key + 1);
  };

  const handleMenuSelect = (id) => (id === "accounts" ? setAccountOpen(true) : setActiveId(id));

  useEffect(() => {
    getProfile()
      .then((data) => {
        setProf(data);
        const email = getUser()?.email;
        if (email) {
          updateAccountInfo(email, {
            name: `${data.fName ?? ""} ${data.lName ?? ""}`.trim(),
            image: data.currentPictureAddress?.replace("http://87.107.5.212:3001", BASE_URL),
          });
        }
      })
      .catch((err) => error(err.message));
  }, [accountKey]);

  useEffect(() => {
    getUnseenNotifications()
      .then((data) => setNotificationCount(Array.isArray(data) ? data.length : 0))
      .catch(() => {});
  }, [accountKey]);

  useEffect(() => {
    let active = true;
    const check = () =>
      getUnreadTicketCount()
        .then((count) => active && setUnreadTickets(count))
        .catch(() => {});

    check();
    const timer = setInterval(check, 30000);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [accountKey, activeId]);

  useEffect(() => {
    const params = new URLSearchParams(search);
    const authority = params.get("Authority");
    const reserveId = localStorage.getItem("payingReserve");

    if (!authority || !reserveId) return;

    localStorage.removeItem("payingReserve");

    if (params.get("Status") === "NOK") return error(t("common.paymentFailed"));

    payStepTwo(reserveId, authority)
      .then(() => {
        success(t("common.paymentSuccess"));
        setActiveId("courses");
        setRefreshKey((key) => key + 1);
      })
      .catch((err) => error(err.message))
      .finally(() => navigate(pathname, { replace: true }));
  }, []);

  return (
    <div className="flex gap-(--space-6) p-(--space-5) bg-(color:--color-bg) min-[701px]:h-dvh min-[701px]:overflow-hidden max-[700px]:flex-col max-[700px]:p-(--space-3)">
      <Sidebar
        menu={menu}
        activeId={activeId}
        setActiveId={handleMenuSelect}
        onLogout={handleLogout}
        badges={{ tickets: unreadTickets }}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 min-h-0 flex flex-col gap-(--space-4)">
        <div className="h-[clamp(64px,9vh,80px)] shrink-0 flex justify-between items-center gap-(--space-2) px-(--space-5) rounded-(--radius-lg) bg-(color:--color-bg-soft) shadow-(--shadow-soft) max-[700px]:sticky max-[700px]:top-0 max-[700px]:z-30 max-[700px]:px-(--space-3)">
          <div className="flex items-center gap-(--space-2) min-w-0">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={t("common.openMenu")}
              className="hidden max-[700px]:flex shrink-0 size-[44px] justify-center items-center border border-(color:--color-border) rounded-(--radius-lg) bg-(color:--color-bg) shadow-(--shadow-soft) cursor-pointer"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="text-(color:--color-text-primary)">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            <div
              onClick={() => setAccountOpen(true)}
              title={t("common.manageAccounts")}
              className="flex items-center gap-(--space-2) min-w-0 cursor-pointer"
            >
              <img
                src={prof.currentPictureAddress?.replace("http://87.107.5.212:3001", BASE_URL)}
                className="size-[48px] shrink-0 rounded-full object-cover cursor-pointer max-[700px]:size-[40px]"
              />
              <div className="min-w-0">
                <p className="truncate text-(color:--color-text-primary) text-(length:--font-size-base) font-medium font-(family-name:--font-dana) max-[700px]:text-(length:--font-size-sm)">{prof.fName} {prof.lName}</p>
                <p className="text-(color:--color-text-primary) text-(length:--font-size-sm) font-medium font-(family-name:--font-dana) max-[700px]:text-(length:--font-size-xs)">{t("common.studentRole")}</p>
              </div>
              <span className="text-(color:--color-text-secondary) text-(length:--font-size-xs)">▾</span>
            </div>
          </div>

          <div className="flex items-center gap-(--space-3) shrink-0">
            <Link
              to={routes.home}
              aria-label={t("common.home")}
              title={t("common.home")}
              className="max-[700px]:hidden size-[clamp(44px,6vh,56px)] flex justify-center items-center border border-(color:--color-border) rounded-(--radius-lg) bg-(color:--color-bg) shadow-(--shadow-soft) cursor-pointer"
            >
              <img src="/picture/ant-design--home-outlined.svg"  className="size-[27px] object-contain" />
            </Link>

            <NotificationBell
              key={accountKey}
              count={notificationCount}
              onClick={() => setActiveId("notifications")}
            />
          </div>
        </div>

        <div className="flex-1 min-h-0 flex flex-col min-[701px]:overflow-y-auto">
          {Page ? (
            activeId === "notifications" ? (
              <Notifications onCountChange={setNotificationCount} />
            ) : (
              <Page key={`${accountKey}-${refreshKey}`} go={setActiveId} />
            )
          ) : (
            <div className="flex-1 flex flex-col gap-(--space-4) p-(--space-4) rounded-(--radius-lg) bg-(color:--color-bg-soft) shadow-(--shadow-soft)">
              <p className="text-(color:--color-text-secondary) text-(length:--font-size-sm)">{t(titleKey)}</p>
            </div>
          )}
        </div>
      </div>

      <AccountModal
        open={accountOpen}
        onClose={() => setAccountOpen(false)}
        onChanged={handleAccountChanged}
      />
    </div>
  );
};

export default Panel;
