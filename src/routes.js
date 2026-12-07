export const routes = {
  home: "/",
  panel: "/UserPanel",
  sign: "/sign",
  login: "/login",
  recovery: "/recovery",
  resetPassword: "/resetpassword",
  courses: "/courses",
  blogs: "/blogs",
  teachers: "/teachers",
  about: "/about",
};

export const courseUrl = (id) => `${routes.courses}/${id}`;

export const blogUrl = (id) => `${routes.blogs}/${id}`;

export const teacherUrl = (id) => `${routes.teachers}/${id}`;