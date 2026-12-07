import { getToken } from "../shared/account.js";
import i18n from "../i18n/config.js";

export const BASE_URL = "https://fe-api.hexorix.net";

// وقتی درخواستی توکن لازم داره ولی کاربر وارد نشده (یا سرور توکن رو نپذیرفته)
export class AuthRequiredError extends Error {
  constructor() {
    super(i18n.t("feedback.loginRequired"));
    this.name = "AuthRequiredError";
    this.isAuthRequired = true;
  }
}

export const isAuthRequired = (err) => err?.isAuthRequired === true;

// حالت‌های auth:
//   true       (پیش‌فرض) توکن لازمه؛ بدون توکن درخواست اصلاً ارسال نمی‌شه و پیام «ابتدا وارد شوید» میاد
//   "optional" برای API های عمومی؛ اگه توکن هست فرستاده می‌شه، اگه نیست هم مشکلی نیست
//   false      هیچ‌وقت توکن نمی‌فرسته (ورود، ثبت‌نام و ...)
export const withQuery = (path, params) =>
  `${path}?${new URLSearchParams(params)}`;

export const request = async (
  path,
  {
    method = "GET",
    body,
    auth = true,
    multipart = false,
    errorMessage = "درخواست ناموفق بود.",
  } = {}
) => {
  const headers = {};
  const token = auth ? getToken() : null;

  if (auth === true && !token) { throw new AuthRequiredError(); }
  if (token) { headers.Authorization = `Bearer ${token}`; }
  let payload = body;

  if (multipart && body) {
    payload = new FormData();

    Object.entries(body).forEach(([key, value]) => {
      payload.append(key, value);
    });
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    payload = JSON.stringify(body);
  }

  let response;

  try {
    response = await fetch(BASE_URL + path, {
      method,
      headers,
      body: payload,
    });
  } catch {
    throw new Error("اتصال به سرور برقرار نشد.");
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    // توکن منقضی شده یا نامعتبره
    if (response.status === 401 && auth === true) { throw new AuthRequiredError(); }

    const errors = Array.isArray(data?.errors)
      ? data.errors.map((e) => e.message).join(" - ")
      : "";

    throw new Error(errors || data?.message || errorMessage);
  }

  return data;
};

export const assertSuccess = (data, errorMessage = "درخواست ناموفق بود.") => {
  if (data?.success === false) {
    throw new Error(data.message || errorMessage);
  }

  return data;
};


export const get = (path, options) => request(path, options);
  
export const post = (path, body, options) =>  request(path, { ...options, method: "POST", body });
 
export const put = (path, body, options) => request(path, { ...options, method: "PUT", body });
  
export const del = (path, body, options) => request(path, { ...options, method: "DELETE", body });