import { get, withQuery } from "./client.js";

export const getTeacherDetails = (teacherId) =>
  get(withQuery("/Home/GetTeacherDetails", { TeacherId: teacherId }), { auth: "optional" });