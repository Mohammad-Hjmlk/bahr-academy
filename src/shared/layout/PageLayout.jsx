import { Header } from "./Header.jsx";
import { Footer } from "./Footer.jsx";
import { BottomNav } from "./BottomNav.jsx";

const PageLayout = ({ children, className = "" }) => (
  <div
    className={`min-h-screen w-full overflow-x-hidden bg-[var(--color-bg)] ${className}`}
  >
    <Header />
    {children}
    <Footer />
    <div className="hidden h-[72px] bg-[var(--color-footer-band)] max-[700px]:block" />
    <BottomNav />
  </div>
);

export default PageLayout;