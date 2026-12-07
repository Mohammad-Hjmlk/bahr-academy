import { Routes, Route } from "react-router-dom";
import { routes } from "./routes.js";
import ProtectedRoute from "./shared/layout/ProtectedRoute.jsx";
import Landing from "./pages/Landing/Landing.jsx";
import Courses from "./pages/Courses/Courses.jsx";
import CourseDetail from "./pages/CourseDetail/CourseDetail.jsx";
import Blogs from "./pages/Blogs/Blogs.jsx";
import BlogDetail from "./pages/BlogDetail/BlogDetail.jsx";
import Sign from "./pages/Auth/Sign.jsx";
import Login from "./pages/Auth/Login.jsx";
import Recovery from "./pages/Auth/Recovery.jsx";
import Panel from "./pages/Panel/Panel.jsx";
import TeacherDetail from "./pages/TeacherDetail/TeacherDetail.jsx";
import AiAssistant from "./shared/components/AiAssistant.jsx";
import { Success } from "./shared/components/feedback.jsx";
import About from "./pages/About.jsx";

  


function App() {
  return (
    <>
      <Routes>
        <Route path={routes.home} element={<Landing />} />
        <Route path={routes.sign} element={<Sign />} />
        <Route path={routes.login} element={<Login />} />
        <Route path={`${routes.recovery}/*`} element={<Recovery />} />
        <Route path={`${routes.resetPassword}/*`} element={<Recovery />} />
        <Route path={routes.courses} element={<Courses />} />
        <Route path={`${routes.courses}/:id`} element={<ProtectedRoute><CourseDetail /></ProtectedRoute>} />
        <Route path={routes.blogs} element={<Blogs />} />
        <Route path={`${routes.blogs}/:id`} element={<ProtectedRoute><BlogDetail /></ProtectedRoute>} />
        <Route path={`${routes.teachers}/:id`} element={<TeacherDetail />} />
        <Route path={`${routes.panel}/*`} element={<ProtectedRoute><Panel /></ProtectedRoute>} />
        <Route path={routes.about} element={<About />} />
      </Routes>
      <AiAssistant />
      <Success />
    </>
  );
}

export default App;