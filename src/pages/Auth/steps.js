// کلیدهای ترجمه (namespace: auth). متن واقعی توی src/i18n/{fa,en}/auth.json هست
// و با translateSteps توی کامپوننت‌ها (Sign / Recovery) ترجمه می‌شه.
const keys = (group, id, fields) =>
  Object.fromEntries(fields.map((field) => [field, `auth:steps.${group}.${id}.${field}`]));

const signFields = ["stepTitle", "title", "info", "label", "buttonText"];
const recoveryFields = ["stepTitle", "title", "info"];

export const signSteps = [
  keys("sign", "start", signFields),
  keys("sign", "verify", signFields),
  keys("sign", "details", signFields),
];

export const recoverySteps = [
  keys("recovery", "request", recoveryFields),
  keys("recovery", "reset", recoveryFields),
];


export const translateSteps = (steps, t) =>
  steps.map((step) =>
    Object.fromEntries(Object.entries(step).map(([field, key]) => [field, t(key)]))
  );