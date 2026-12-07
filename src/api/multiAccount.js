import { post } from "./client.js";

// افزودن حساب جدید (با توکن حساب فعلی صدا زده می‌شه)
export const addAccount = (phoneOrGmail, password, rememberMe = true) =>
  post(
    "/v2/multiAccount/addAccount",
    { phoneOrGmail, password, rememberMe },
    { errorMessage: "افزودن حساب ناموفق بود." }
  );
