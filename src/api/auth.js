import { post, assertSuccess } from "./client.js";

// **  ثبت‌ نام   ** //

export const sendCode = (gmail) =>
  post("/Sign/SendVerifyMessage", { gmail }, { auth: false });

export const verifyCode = (code, gmail, phoneNumber) =>
  post(
    "/Sign/VerifyMessage",
    { verifyCode:code, gmail, phoneNumber },
    { auth: false }
  );

export const register = (password, phoneNumber, gmail) =>
  post(
    "/Sign/Register",
    { password, phoneNumber, gmail },
    { auth: false }
  );


// **   ورود   ** //

export const login = (phoneOrGmail, password, rememberMe) =>
  post(
    "/Sign/Login",
    { phoneOrGmail, password, rememberMe },
    { auth: false }
  );

export const verifyTwoStepCode = (phoneOrGmail, code) =>
  post(
    `/Sign/LoginTelegram/${code}/${phoneOrGmail}`,
    {},
    { auth: false }
  );


// **  ریکاوری  ** //

export const forgetpass = async (email, baseUrl) => {
  const data = await post(
    "/Sign/ForgetPassword",
    { email, baseUrl },
    { auth: false }
  );

  return assertSuccess(data);
};

export const reset = async (gmail, newPassword, resetValue) => {
  const data = await post(
    "/Sign/Reset",
    { gmail, newPassword, resetValue },
    { auth: false }
  );

  return assertSuccess(data);
};