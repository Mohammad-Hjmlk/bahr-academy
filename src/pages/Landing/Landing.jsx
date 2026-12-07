import PageLayout from "../../shared/layout/PageLayout.jsx";
import Introduction from "./Introduction.jsx";
import Goals from "./Goals.jsx";
import TopCourses from "./TopCourses.jsx";
import TopBlogs from "./TopBlogs.jsx";
import Teachers from "./Teachers.jsx";

const Landing = () => (
  <PageLayout className="font-(family-name:--font-dana)">
    <Introduction />
    <Goals />
    <TopCourses />
    <TopBlogs />
    <Teachers />
  </PageLayout>
);

export default Landing;