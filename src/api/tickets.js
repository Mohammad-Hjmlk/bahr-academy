import { get, post } from "./client.js";
import { getUser } from "../shared/account.js";

export const countSupportMessages = (ticket) =>
  (ticket?.ticketMessages ?? []).filter((m) => m.isSupport).length;

const seenKey = () => `ticketSeen:${getUser()?.email ?? ""}`;

export const getSeenCounts = () => {
  try {
    return JSON.parse(localStorage.getItem(seenKey())) || {};
  } catch {
    return {};
  }
};

export const markTicketSeen = (ticketId, count) =>
  localStorage.setItem(seenKey(), JSON.stringify({ ...getSeenCounts(), [ticketId]: count }));

export const getTicketChat = (id) => get(`/ticket/message/chatDetailUser/${id}`);

export const sendTicketMessage = (ticketId, text) =>
  post(
    "/ticket/message/sendUser",
    { text, ticketId },
    { errorMessage: "ارسال پیام ناموفق بود." }
  );

export const getTickets = () => get("/ticket/AllTicketsMineUser");

export const getUnreadTicketCount = async () => {
  const tickets = await getTickets();
  const details = await Promise.all(tickets.map((t) => getTicketChat(t.id).catch(() => null)));
  const seen = getSeenCounts();

  return tickets.reduce(
    (sum, t, i) => sum + Math.max(0, countSupportMessages(details[i]) - (seen[t.id] ?? 0)),
    0
  );
};

export const createTicket = (problem, describe) =>
  post(
    "/ticket/createTicket",
    { problem, describe, errorId: null, ticketTypeId: null },
    { errorMessage: "ارسال تیکت ناموفق بود." }
  );