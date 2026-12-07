import { get, post, put, del, request, assertSuccess, withQuery } from "./client.js";


//  ***    profile      ***  //

export const getProfile = () => get("/SharePanel/GetProfileInfo");

export const updateProfile = (fName, lName, birthDay, latitude, longitude) => {

  return put("/SharePanel/UpdateProfileInfo",{
    FName:fName,
    LName:lName,
    BirthDay:birthDay ? new Date(birthDay).toISOString() : "",
    Latitude:latitude,
    Longitude:longitude
   },
  { multipart: true });
};

export const uploadProfileImage = (image) => {
 
  return post("/SharePanel/AddProfileImage", {formFile:image} , {multipart: true}  );
};

export const selectProfileImage = (ImageId) => {
  
  return post("/SharePanel/SelectProfileImage", {ImageId}, {
    multipart: true,
    errorMessage: "خطا در انتخاب عکس", 
  });
};


//  ***    news      ***  //

export const getFavoriteNews = () => get("/SharePanel/GetMyFavoriteNews");
export const delFavNews = (id) => del("/News/DeleteFavoriteNews", { deleteEntityId: id });


//  ***    Security      ***  //

export const getSecurityInfo = () => get("/SharePanel/GetSecurityInfo");

export const changePassword = (oldPassword, newPassword) =>
  post(
    "/SharePanel/ChangePassword",
    { oldPassword, newPassword },
    { errorMessage: "خطا در تغییر رمز عبور" }
  );

export const editSecurity = (twoStepAuth, recoveryEmail = null, telegramUsername = null) =>
  put("/SharePanel/EditSecurity",    
    {
      twoStepAuth: Boolean(twoStepAuth),
      recoveryEmail: recoveryEmail ? recoveryEmail.trim() : null,
      telegramUsername: telegramUsername ? telegramUsername.trim() : null,
    },
    { errorMessage: "خطا در تغییر تنظیمات امنیتی" }
  );


//  ***    courses     ***  //

export const getMyCourses = () => get("/SharePanel/GetMyCourses");

export const getMyCourseComments = () => get("/SharePanel/GetMyCoursesComments");
export const getMyNewsComments = () => get("/SharePanel/GetMyNewsComments");

export const getReserves = () => get("/SharePanel/GetMyCoursesReserve");
export const deleteReserve = (id) => del("/CourseReserve", { id });
  
export const getFavoriteCourses = () => get("/SharePanel/GetMyFavoriteCourses");
export const delFavCourse = (id) => del("/Course/DeleteCourseFavorite", { CourseFavoriteId: id }, { multipart: true });


//  ***    homework     ***  //

export const getStudentHomeworks = () => get("/Session/StudentHomeworkList");

export const addUserHomework = (hwid, cstudentId) =>
  post(
    "/Session/AddCourseUserHomeWork",
    { hwid, cstudentId },
    { errorMessage: "ثبت تکلیف ناموفق بود." }
  ).then((data) => assertSuccess(data, "ثبت تکلیف ناموفق بود."));

export const addExerciseFile = (file, hwid, cstudentId) =>
  post(
    "/Session/AddExerciseFile",
    { formFile: file, hwid, cstudentId },
    { multipart: true, errorMessage: "ارسال فایل تکلیف ناموفق بود." }
  ).then((data) => assertSuccess(data, "ارسال فایل تکلیف ناموفق بود."));


//  ***     notification     ***  //
 
export const getUnseenNotifications = () => get("/v2/notification/alert/mineNoSeen");

export const seeNotification = (id) =>
  request(`/v2/notification/alert/see/${id}`, {
    method: "PATCH",
    errorMessage: "علامت‌گذاری اعلان ناموفق بود.",
  });


//  ***    payment    ***  //

export const payStepOne = (reserveId, callbackUrl) =>
  request(`/NewVersion/CoursePayment/StepOneToPay/${reserveId}`, { method: "PATCH", body: { callbackUrl } });

export const payStepTwo = (reserveId, authority) =>
  request(`/NewVersion/CoursePayment/StepTwoToPay/${reserveId}`, { method: "PATCH", body: { Authority: authority } });



//  ***   Schedule    ***  //

export const getStudentSchedule = (params = {}) => {
  const query = Object.fromEntries(Object.entries(params).filter(([, v]) => v != null && v !== ""));
  return get(Object.keys(query).length ? withQuery("/Schedual/GetStudentScheduals", query) : "/Schedual/GetStudentScheduals");
};

export const setStudentAttendance = (sessionId, present = true, absentReason = null) =>
  post(
    "/Session/Student_AP",
    { sessionId, present, studentHand: false, absentReason },
    { errorMessage: "ثبت حضور و غیاب ناموفق بود." }
  ).then((data) => assertSuccess(data, "ثبت حضور و غیاب ناموفق بود."));








  