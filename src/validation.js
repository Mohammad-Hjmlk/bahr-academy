import * as yup from "yup";
import i18n from "./i18n/config.js";

// پیام‌ها به شکل تابع هستن تا موقع اعتبارسنجی به زبان فعلی ترجمه بشن (namespace: validation)
const msg = (key) => () => i18n.t(`validation:${key}`);

const gmail = yup
  .string()
  .email(msg("email.invalid"))
  .required(msg("email.required"));

const code = yup
  .string()
  .length(6, msg("code.length"))
  .required(msg("code.required"));

const phone = yup.string().required(msg("phone.required"));

const password = yup
  .string()
  .min(5, msg("password.min"))
  .required(msg("password.required"));

export const sendCodeSchema = yup.object({ gmail });

export const verifyCodeSchema = yup.object({ verifyCode: code, phoneNumber: phone });

export const registerSchema = yup.object({ phoneNumber: phone, password });

export const loginSchema = yup.object({ phoneOrGmail: gmail, password });

export const resetSchema = yup.object({
  newPassword: password,
  confirm: yup
    .string()
    .oneOf([yup.ref("newPassword")], msg("confirm.mismatch"))
    .required(msg("confirm.required")),
});

export const ticketSchema = yup.object({
  title: yup.string().trim().required(msg("ticket.titleRequired")),
  message: yup
    .string()
    .trim()
    .min(10, msg("ticket.messageMin"))
    .required(msg("ticket.messageRequired")),
});