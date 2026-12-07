
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { createPortal } from "react-dom";
import { addAccount } from "../../../api/multiAccount.js";
import { login, verifyTwoStepCode } from "../../../api/auth.js";
import {
  getAccounts,
  getUser,
  saveUser,
  switchAccount,
  removeAccount,
} from "../../../shared/account.js";
import { loginSchema } from "../../../validation.js";
import { panelInput } from "../../../styles/inputs.js";
import { solidButton } from "../../../styles/buttons.js";

const Avatar = ({ src, label }) =>
  src ? (
    <img src={src} alt="" className="size-[44px] shrink-0 rounded-full object-cover" />
  ) : (
    <span className="flex size-[44px] shrink-0 items-center justify-center rounded-full bg-(color:--color-primary-soft) text-(length:--font-size-md) font-bold text-(color:--color-primary)">
      {label?.[0]?.toUpperCase() || "?"}
    </span>
  );

const AccountList = ({ onSwitch, onAdd, onClose }) => {
  const { t } = useTranslation("panel");
  const [, refresh] = useState(0);
  const current = getUser()?.email;
  const accounts = getAccounts();

  const handleRemove = (e, email) => {
    e.stopPropagation();
    if (!window.confirm(t("accounts.removeConfirm"))) return;
    removeAccount(email);
    refresh((n) => n + 1);
  };

  return (
    <>
      <p className="text-center text-(length:--font-size-md) font-bold text-(color:--color-text-primary)">
        {t("accounts.manage")}
      </p>

      <div className="flex max-h-[240px] flex-col gap-(--space-2) overflow-y-auto">
        {accounts.map((acc) => {
          const active = acc.email === current;

          return (
            <div
              key={acc.email}
              onClick={() => !active && onSwitch(acc.email)}
              className={`flex items-center gap-(--space-3) rounded-(--radius-md) border p-(--space-3) ${
                active
                  ? "border-(color:--color-primary) bg-(color:--color-primary-soft)"
                  : "cursor-pointer border-(color:--color-border-soft) hover:bg-(color:--color-bg-muted)"
              }`}
            >
              <Avatar src={acc.image} label={acc.name || acc.email} />

              <div className="min-w-0 flex-1">
                <p className="truncate text-(length:--font-size-sm) font-bold text-(color:--color-text-primary)">
                  {acc.name || acc.email}
                </p>
                <p dir="ltr" className="truncate text-right text-(length:--font-size-xs) text-(color:--color-text-secondary)">
                  {acc.email}
                </p>
              </div>

              {active ? (
                <span className="flex size-[22px] shrink-0 items-center justify-center rounded-full bg-(color:--color-primary) text-(length:--font-size-xs) text-(color:--color-on-primary)">
                  ✓
                </span>
              ) : (
                <button
                  type="button"
                  onClick={(e) => handleRemove(e, acc.email)}
                  aria-label={t("accounts.remove")}
                  className="flex size-[24px] shrink-0 cursor-pointer items-center justify-center rounded-full text-(length:--font-size-xs) text-(color:--color-text-secondary) hover:bg-(color:--color-danger-soft) hover:text-(color:--color-danger)"
                >
                  ✕
                </button>
              )}
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onAdd}
        className="flex cursor-pointer items-center justify-center gap-(--space-2) rounded-(--radius-md) border-2 border-dashed border-(color:--color-primary) bg-transparent py-(--space-3) text-(length:--font-size-sm) font-bold text-(color:--color-primary) hover:bg-(color:--color-primary-soft)"
      >
        <span className="flex size-[22px] items-center justify-center rounded-full bg-(color:--color-primary) text-(length:--font-size-base) leading-none text-(color:--color-on-primary)">
          +
        </span>
        {t("accounts.add")}
      </button>

      <button
        type="button"
        onClick={onClose}
        className="cursor-pointer text-(length:--font-size-sm) text-(color:--color-text-secondary) hover:text-(color:--color-text-primary)"
      >
        {t("accounts.close")}
      </button>
    </>
  );
};

const AddAccountForm = ({ onBack, onDone }) => {
  const { t } = useTranslation("panel");
  const [values, setValues] = useState({ phoneOrGmail: "", password: "" });
  const [code, setCode] = useState("");
  const [needCode, setNeedCode] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (needCode) {
      setLoading(true);
      try {
        const data = await verifyTwoStepCode(values.phoneOrGmail, code);
        onDone(values.phoneOrGmail, data);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
      return;
    }

    try {
      await loginSchema.validate({ ...values, rememberMe: true });
    } catch (err) {
      return setError(err.message);
    }

    if (getAccounts().some((a) => a.email === values.phoneOrGmail)) {
      return setError(t("accounts.alreadyAdded"));
    }

    setLoading(true);
    try {
      const res = await addAccount(values.phoneOrGmail, values.password);
      const data = res?.token ? res : await login(values.phoneOrGmail, values.password, true);

      if (data?.requireTwoStep || data?.needTwoStep) {
        setNeedCode(true);
        setLoading(false);
        return;
      }

      onDone(values.phoneOrGmail, data);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-(--space-3)">
      <p className="text-center text-(length:--font-size-md) font-bold text-(color:--color-text-primary)">
        {t("accounts.title")}
      </p>

      {needCode ? (
        <>
          <p className="text-center text-(length:--font-size-xs) text-(color:--color-text-secondary)">
            {t("accounts.telegramCode")}
          </p>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={t("accounts.codePlaceholder")}
            disabled={loading}
            className={panelInput}
          />
        </>
      ) : (
        <>
          <input
            type="email"
            dir="ltr"
            value={values.phoneOrGmail}
            onChange={set("phoneOrGmail")}
            placeholder={t("accounts.emailPlaceholder")}
            disabled={loading}
            className={`${panelInput} text-right`}
          />
          <input
            type="password"
            dir="ltr"
            value={values.password}
            onChange={set("password")}
            placeholder={t("accounts.passwordPlaceholder")}
            disabled={loading}
            className={`${panelInput} text-right`}
          />
        </>
      )}

      {error && (
        <p role="alert" className="text-center text-(length:--font-size-xs) text-(color:--color-danger)">
          {error}
        </p>
      )}

      <button type="submit" disabled={loading} className={`${solidButton} cursor-pointer`}>
        {loading ? t("accounts.wait") : needCode ? t("accounts.confirmCode") : t("accounts.submit")}
      </button>

      <button
        type="button"
        onClick={onBack}
        disabled={loading}
        className="cursor-pointer text-(length:--font-size-sm) text-(color:--color-text-secondary) hover:text-(color:--color-text-primary)"
      >
        {t("accounts.back")}
      </button>
    </form>
  );
};

const Dialog = ({ onClose, onChanged }) => {
  const { t } = useTranslation("panel");
  const [view, setView] = useState("list");

  useEffect(() => {
    const onKeyDown = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKeyDown);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  const handleSwitch = (email) => {
    if (switchAccount(email)) onChanged();
  };

  const handleAdded = (email, data) => {
    saveUser(email, data);
    onChanged();
  };

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t("accounts.manage")}
        onClick={(e) => e.stopPropagation()}
        className="flex w-[380px] max-w-full flex-col gap-(--space-4) rounded-(--radius-lg) bg-(color:--color-bg-soft) p-(--space-5) font-(family-name:--font-dana) shadow-(--shadow-soft)"
      >
        {view === "list" ? (
          <AccountList onSwitch={handleSwitch} onAdd={() => setView("add")} onClose={onClose} />
        ) : (
          <AddAccountForm onBack={() => setView("list")} onDone={handleAdded} />
        )}
      </div>
    </div>,
    document.body
  );
};

const AccountModal = ({ open, onClose, onChanged }) =>
  open ? <Dialog onClose={onClose} onChanged={onChanged} /> : null;

export default AccountModal;
