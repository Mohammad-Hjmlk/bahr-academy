const USER_KEY = "user";
const ACCOUNTS_KEY = "accounts"; 
const REDIRECT_KEY = "redirectAfterLogin";

const read = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
};

export const getUser = () => read(USER_KEY);

export const getToken = () => getUser()?.data?.token ?? null;

export const isLoggedIn = () => getUser() !== null;


const writeAccounts = (list) => localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list));

export const getAccounts = () => {
  const stored = read(ACCOUNTS_KEY);
  const list = Array.isArray(stored) ? stored : [];
  const user = getUser();

  if (user && !list.some((a) => a.email === user.email)) {
    return [{ email: user.email, data: user.data }, ...list];
  }
  return list;
};

export const saveUser = (email, data) => {
  localStorage.setItem(USER_KEY, JSON.stringify({ email, data }));

  const list = getAccounts();
  const exists = list.some((a) => a.email === email);
  writeAccounts(
    exists
      ? list.map((a) => (a.email === email ? { ...a, data } : a))
      : [...list, { email, data }]
  );
};


export const updateAccountInfo = (email, { name, image }) =>
  writeAccounts(getAccounts().map((a) => (a.email === email ? { ...a, name, image } : a)));

export const switchAccount = (email) => {
  const target = getAccounts().find((a) => a.email === email);
  if (!target) return false;

  localStorage.setItem(USER_KEY, JSON.stringify({ email: target.email, data: target.data }));
  return true;
};

export const removeAccount = (email) =>
  writeAccounts(getAccounts().filter((a) => a.email !== email));

export const logout = () => {
  const current = getUser()?.email;
  const rest = getAccounts().filter((a) => a.email !== current);
  writeAccounts(rest);

  if (rest.length) {
    switchAccount(rest[0].email);
    return true;
  }

  localStorage.removeItem(USER_KEY);
  return false;
};

export const setRedirect = (path) => localStorage.setItem(REDIRECT_KEY, path);

export const popRedirect = () => {
  const path = localStorage.getItem(REDIRECT_KEY);
  localStorage.removeItem(REDIRECT_KEY);
  return path;
};
