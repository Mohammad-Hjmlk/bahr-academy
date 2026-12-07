
import { useState, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { getTicketChat, sendTicketMessage, countSupportMessages, markTicketSeen } from "../../../api/tickets.js";
import { formatDateTime } from "../../../i18n/config.js";
import { solidButton } from "../../../styles/buttons.js";
import { fieldInput } from "../../../styles/inputs.js";
import { Loading } from "../../../shared/components/feedback.jsx";

const POLL_INTERVAL = 10000;

const Bubble = ({ text, date, mine, supportLabel }) => (
  <div className={`flex ${mine ? "justify-start" : "justify-end"}`}>
    <div
      className={`max-w-[75%] flex flex-col gap-1 px-(--space-3) py-(--space-2) rounded-(--radius-md) text-(length:--font-size-sm) ${
        mine
          ? "bg-(color:--color-primary) text-(color:--color-text-inverse)"
          : "bg-(color:--color-bg-muted) text-(color:--color-text-primary)"
      }`}
    >
      {!mine && <span className="text-(length:--font-size-xs) font-bold text-(color:--color-primary)">{supportLabel}</span>}
      <p className="whitespace-pre-wrap break-words leading-6">{text}</p>
      <span className="text-(length:--font-size-xs) opacity-70">
        {formatDateTime(date, { dateStyle: "short", timeStyle: "short" })}
      </span>
    </div>
  </div>
);

const TicketChat = ({ ticketId, onBack }) => {
  const { t } = useTranslation("panel");
  const [ticket, setTicket] = useState(null);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  const load = () =>
    getTicketChat(ticketId)
      .then((data) => {
        setTicket(data);
        markTicketSeen(ticketId, countSupportMessages(data));
      })
      .catch((err) => setError(err.message));

  useEffect(() => {
    load();
    const timer = setInterval(load, POLL_INTERVAL);
    return () => clearInterval(timer);
  }, [ticketId]);

  const messageCount = ticket?.ticketMessages?.length ?? 0;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messageCount]);

  const handleSend = async (e) => {
    e.preventDefault();
    const message = text.trim();
    if (!message) return;

    setSending(true);
    setError("");

    try {
      await sendTicketMessage(ticketId, message);
      setText("");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  const messages = [...(ticket?.ticketMessages ?? [])].sort(
    (a, b) => new Date(a.insertDate) - new Date(b.insertDate)
  );

  return (
    <div className="flex-1 flex flex-col gap-(--space-4) p-(--space-4) rounded-(--radius-md) bg-(color:--color-bg-soft) shadow-(--shadow-soft)">
      <div className="flex justify-between items-center border-b pb-2">
        <h2 className="text-(length:--font-size-lg) font-bold text-(color:--color-text-primary)">
          {ticket?.problem || t("ticketChat.fallbackTitle")}
        </h2>
        <button type="button" onClick={onBack} className={`${solidButton} px-5`}>
          {t("ticketChat.back")}
        </button>
      </div>

      {!ticket && !error && <Loading size="h-20 w-20" />}

      {ticket && (
        <div className="flex flex-col gap-(--space-3) max-h-[420px] min-h-[200px] overflow-y-auto">
          <Bubble
            text={ticket.describe}
            date={ticket.insetDate}
            mine
            supportLabel={t("ticketChat.support")}
          />

          {messages.map((m) => (
            <Bubble
              key={m.id}
              text={m.text}
              date={m.insertDate}
              mine={!m.isSupport}
              supportLabel={t("ticketChat.support")}
            />
          ))}

          {messages.length === 0 && (
            <p className="text-center text-(length:--font-size-xs) text-(color:--color-text-secondary)">
              {t("ticketChat.empty")}
            </p>
          )}

          <div ref={bottomRef} />
        </div>
      )}

      {error && <p className="text-(length:--font-size-xs) text-(color:--color-danger)">{error}</p>}

      {ticket?.isDone ? (
        <p className="text-center text-(length:--font-size-sm) text-(color:--color-text-secondary)">
          {t("ticketChat.closed")}
        </p>
      ) : (
        <form onSubmit={handleSend} className="flex gap-(--space-2) items-end border-t pt-4">
          <textarea
            rows={2}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t("ticketChat.placeholder")}
            className={`${fieldInput} h-auto py-3 resize-none flex-1`}
          />
          <button type="submit" disabled={sending || !text.trim()} className={`${solidButton} w-32`}>
            {sending ? t("ticketChat.sending") : t("ticketChat.send")}
          </button>
        </form>
      )}
    </div>
  );
};

export default TicketChat;
