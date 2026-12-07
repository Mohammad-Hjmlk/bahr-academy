import { get, post, withQuery } from "./client.js";

// این API ها عمومی هستن: بدون ورود هم کار می‌کنن (اگه توکن باشه فرستاده می‌شه)
const publicGet = (path) => get(path, { auth: "optional" });


export const getCourses = (count) =>
  publicGet(withQuery("/Home/GetCoursesTop", { Count: count }));

export const getCoursesWithPagination = (params) =>
  publicGet(withQuery("/Home/GetCoursesWithPagination", params));

export const getCourseDetail = (courseId) =>
  publicGet(withQuery("/Home/GetCourseDetails", { CourseId: courseId }));

export const getTechnologies = () => publicGet("/Home/GetTechnologies");

export const getTeachers = () => publicGet("/Home/GetTeachers");



export const courseReserve = (courseId) =>
  post("/CourseReserve/ReserveAdd", { courseId });

export const addCourseFavorite = (courseId) =>
  post("/Course/AddCourseFavorite", { courseId });

export const addCourseLike = (courseId) =>
  post(withQuery("/Course/AddCourseLike", { CourseId: courseId }), {});

export const addCourseDisslike = (courseId) =>
  post(withQuery("/Course/AddCourseDissLike", { CourseId: courseId }), {});

export const setCourseRating = (courseId, rateNumber) =>
  post(withQuery("/Course/SetCourseRating", { CourseId: courseId, RateNumber: rateNumber }), {});