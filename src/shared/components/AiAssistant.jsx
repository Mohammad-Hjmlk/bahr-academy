import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import i18n from "../../i18n/config.js";
import { getCourses, getCourseDetail } from "../../api/courses.js";
import { getNewsDetail } from "../../api/news.js";
import { courseUrl, routes } from "../../routes.js";
import { fieldInput } from "../../styles/inputs.js";
import { solidButton } from "../../styles/buttons.js";

const AI_URL = "https://open.nestapi.ir/apis-1/chat-ai";
const STORAGE_KEY = "aiChat";
const SPEECH_LANG = { fa: "fa-IR", en: "en-US" };
const NO_PAGE = { kind: "", title: "", describe: "" };

const SpeechRecognition =
  typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;

// ---------------------------- Helpers ----------------------------
const clip = (value, max) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);

const loadChat = () => {
  try {
    const data = JSON.parse(sessionStorage.getItem(STORAGE_KEY));
    return {
      messages: Array.isArray(data?.messages) ? data.messages : [],
      conversationId: data?.conversationId || "",
    };
  } catch {
    return { messages: [], conversationId: "" };
  }
};

const saveChat = (messages, conversationId) => {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ messages: messages.slice(-40), conversationId }));
  } catch {
    /* storage can be unavailable */
  }
};

// متن پاسخ رو برای خوانده شدن تمیز می‌کنه (بدون مارک‌داون، لینک و ایموجی)
const toSpeech = (text) =>
  String(text)
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/\p{Extended_Pictographic}/gu, "")
    .replace(/^\s*[-•]\s+/gm, "")
    .replace(/[*#_`>~|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

// کروم وسط متن‌های بلند صحبت رو قطع می‌کنه؛ پس جمله‌به‌جمله و در تکه‌های کوتاه می‌خونیم
const chunkText = (text, max = 180) => {
  const sentences = text.match(/[^.!?؟۔\n]+[.!?؟۔]*/g) ?? [];
  const chunks = [];
  let current = "";

  sentences.forEach((sentence) => {
    if ((current + sentence).length > max && current) {
      chunks.push(current.trim());
      current = "";
    }
    current += `${sentence} `;
  });

  if (current.trim()) chunks.push(current.trim());
  return chunks;
};

const findVoice = (lang) =>
  new Promise((resolve) => {
    if (!canSpeak) return resolve(null);

    const pick = () => {
      const voices = window.speechSynthesis.getVoices();
      const full = SPEECH_LANG[lang].toLowerCase();
      return (
        voices.find((voice) => voice.lang.toLowerCase().replace("_", "-") === full) ||
        voices.find((voice) => voice.lang.toLowerCase().startsWith(lang)) ||
        null
      );
    };

    if (window.speechSynthesis.getVoices().length) return resolve(pick());

    // لیست صداها تو بعضی مرورگرها دیر لود می‌شه
    const timer = setTimeout(() => resolve(pick()), 1200);
    window.speechSynthesis.onvoiceschanged = () => {
      clearTimeout(timer);
      resolve(pick());
    };
  });

const speakChunks = (chunks, voice, lang) =>
  new Promise((resolve) => {
    let index = 0;

    const next = () => {
      if (index >= chunks.length) return resolve(true);

      const chunk = chunks[index++];
      const utterance = new SpeechSynthesisUtterance(chunk);
      utterance.lang = SPEECH_LANG[lang] ?? lang;
      if (voice) utterance.voice = voice;

      // اگه مرورگر رویداد پایان نفرستاد، گیر نکنیم
      const guard = setTimeout(next, chunk.length * 110 + 4000);
      utterance.onend = () => {
        clearTimeout(guard);
        next();
      };
      utterance.onerror = () => {
        clearTimeout(guard);
        resolve(false);
      };

      window.speechSynthesis.speak(utterance);
    };

    next();
  });

const askAI = async ({ question, conversationId, context, voice, signal }) => {
  const hint = voice ? `${i18n.t("ai:voiceHint")}\n` : "";
  const params = new URLSearchParams({
    q: `${i18n.t("ai:systemPrompt")}\n${context}\n\n${hint}${i18n.t("ai:questionLabel")}: ${question}`,
    model: "auto",
    lang: i18n.language,
    length: "detail",
  });

  if (conversationId) params.set("conversation_id", conversationId);

  const response = await fetch(`${AI_URL}?${params}`, { signal });
  if (!response.ok) throw new Error(i18n.t("ai:errors.connection"));

  const data = await response.json();
  if (!data.success) throw new Error(i18n.t("ai:errors.noAnswer"));

  return data.data;
};

// ------------- Context: دوره‌های سایت + صفحه‌ای که کاربر توشه -------------
const useSiteContext = (open) => {
  const { pathname } = useLocation();
  const [courses, setCourses] = useState([]);
  const [page, setPage] = useState({ path: "", ...NO_PAGE });

  useEffect(() => {
    if (!open || courses.length) return;
    getCourses(10)
      .then((data) => setCourses(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, [open, courses.length]);

  useEffect(() => {
    if (!open) return;

    let ignore = false;
    const course = pathname.match(new RegExp(`^${routes.courses}/([^/]+)`));
    const blog = pathname.match(new RegExp(`^${routes.blogs}/([^/]+)`));
    const done = (info) => !ignore && setPage({ path: pathname, ...info });
    const fail = () => done(NO_PAGE);

    if (course) {
      getCourseDetail(course[1])
        .then((data) => done({ kind: "course", title: data?.title, describe: data?.miniDescribe || data?.describe }))
        .catch(fail);
    } else if (blog) {
      getNewsDetail(blog[1])
        .then((data) => done({ kind: "blog", title: data?.detailsNewsDto?.title, describe: "" }))
        .catch(fail);
    } else {
      fail();
    }

    return () => {
      ignore = true;
    };
  }, [open, pathname]);

  return { courses, page, pathname };
};

const buildContext = ({ courses, page, pathname }) => {
  const list = courses
    .slice(0, 8)
    .map((course) => `${clip(course.title, 60)}${course.teacherName ? ` (${clip(course.teacherName, 30)})` : ""}`)
    .join(" | ");

  let where = i18n.t("ai:context.path", { path: pathname });
  if (page.path === pathname && page.kind === "course" && page.title) {
    where = i18n.t("ai:context.course", { title: clip(page.title, 80), describe: clip(page.describe, 300) });
  } else if (page.path === pathname && page.kind === "blog" && page.title) {
    where = i18n.t("ai:context.blog", { title: clip(page.title, 80) });
  }

  return [list && `${i18n.t("ai:context.courses")} ${clip(list, 700)}`, `${i18n.t("ai:context.page")} ${where}`]
    .filter(Boolean)
    .join("\n");
};

const matchCourses = (answer, courses) => {
  const lower = answer.toLowerCase();
  return courses
    .filter((course) => course.title && course.title.length >= 3 && lower.includes(course.title.toLowerCase()))
    .slice(0, 3)
    .map((course) => ({ id: course.courseId, title: course.title }));
};

// ---------------------------- UI pieces ----------------------------
const icons = {
  mic: (
    <>
      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <line x1="12" x2="12" y1="19" y2="22" />
    </>
  ),
  headphones: <path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" />,
  volume: (
    <>
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </>
  ),
  volumeOff: (
    <>
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <line x1="22" x2="16" y1="9" y2="15" />
      <line x1="16" x2="22" y1="9" y2="15" />
    </>
  ),
  trash: (
    <>
      <path d="M3 6h18" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </>
  ),
  close: (
    <>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </>
  ),
  send: (
    <>
      <path d="m22 2-7 20-4-9-9-4Z" />
      <path d="M22 2 11 13" />
    </>
  ),
  stop: <rect x="6" y="6" width="12" height="12" rx="2" />,
};

const Icon = ({ name, className = "size-5" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    {icons[name]}
  </svg>
);

const IconButton = ({ icon, label, active, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    title={label}
    aria-label={label}
    aria-pressed={active}
    className={`flex size-8 cursor-pointer items-center justify-center rounded-full transition ${active ? "bg-white/30" : "hover:bg-white/20"}`}
  >
    <Icon name={icon} className="size-[18px]" />
  </button>
);

const Bars = () => (
  <span className="flex h-4 items-end gap-[3px]" aria-hidden="true">
    {[0, 150, 300, 150, 0].map((delay, index) => (
      <span key={index} style={{ animationDelay: `${delay}ms` }} className="h-full w-[3px] animate-bounce rounded-full bg-(color:--color-primary)" />
    ))}
  </span>
);

const renderInline = (line) =>
  line.split(/(\*\*[^*]+\*\*)/g).map((part, index) =>
    part.length > 4 && part.startsWith("**") && part.endsWith("**") ? <strong key={index}>{part.slice(2, -2)}</strong> : part
  );

const FormattedText = ({ text }) =>
  text.split("\n").map((raw, index) => {
    const line = raw.trim().replace(/^#{1,6}\s*/, "");
    if (!line) return <div key={index} className="h-1" />;

    const item = line.match(/^(?:[-*•]|\d+[.)])\s+(.*)$/);
    if (!item) return <div key={index}>{renderInline(line)}</div>;

    return (
      <div key={index} className="flex gap-2">
        <span>•</span>
        <span>{renderInline(item[1])}</span>
      </div>
    );
  });

// ---------------------------- Component ----------------------------
const AiAssistant = () => {
  const { t, i18n: i18nInstance } = useTranslation("ai");
  const rtl = i18nInstance.dir() === "rtl";
  const lang = i18nInstance.language;

  const [saved] = useState(loadChat);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [status, setStatus] = useState("idle"); // idle | listening | thinking | speaking
  const [messages, setMessages] = useState(saved.messages);
  const [notice, setNotice] = useState("");
  const [voiceMode, setVoiceMode] = useState(false);
  const [speakReplies, setSpeakReplies] = useState(false);

  const site = useSiteContext(open);

  const endRef = useRef(null);
  const convRef = useRef(saved.conversationId);
  const recRef = useRef(null);
  const abortRef = useRef(null);
  const speechRun = useRef(0);
  const silentRounds = useRef(0);
  const busyRef = useRef(false);
  const live = useRef({});

  // آخرین مقدارها برای callbackهای async (که نباید مقدار قدیمی ببینن)
  useEffect(() => {
    live.current = { open, voiceMode, speakReplies, site };
  });

  useEffect(() => {
    saveChat(messages, convRef.current);
  }, [messages]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open, status]);

  // ---------------------------- speaking ----------------------------
  const stopSpeaking = () => {
    speechRun.current += 1;
    if (canSpeak) window.speechSynthesis.cancel();
    setStatus((current) => (current === "speaking" ? "idle" : current));
  };

  // true یعنی نوبت بعدی می‌تونه شروع بشه (خونده شد، یا اصلاً صدایی نبود)
  // false یعنی کاربر وسطش قطعش کرد
  const speakAnswer = async (answer) => {
    const chunks = chunkText(toSpeech(answer));
    if (!canSpeak || !chunks.length) return true;

    const run = ++speechRun.current;
    const voice = await findVoice(lang);
    if (run !== speechRun.current) return false;

    if (!voice) {
      setNotice(t("voice.noVoice"));
      return true;
    }

    window.speechSynthesis.cancel();
    setStatus("speaking");
    await speakChunks(chunks, voice, lang);
    if (run !== speechRun.current) return false;

    setStatus("idle");
    return true;
  };

  // --------------------------- listening ----------------------------
  const stopListening = () => {
    const rec = recRef.current;
    if (!rec) return;

    rec.cancelled = true;
    recRef.current = null;
    rec.abort();
    setStatus((current) => (current === "listening" ? "idle" : current));
  };

  const startListening = () => {
    if (!SpeechRecognition) {
      setNotice(t("voice.unsupported"));
      setVoiceMode(false);
      return;
    }
    if (recRef.current || busyRef.current) return;

    stopSpeaking();
    setNotice("");

    const rec = new SpeechRecognition();
    rec.lang = SPEECH_LANG[lang] ?? "en-US";
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;
    recRef.current = rec;

    let finalText = "";
    let fatal = false;

    rec.onstart = () => setStatus("listening");

    rec.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        if (result.isFinal) finalText += result[0].transcript;
        else interim += result[0].transcript;
      }
      setText(`${finalText}${interim}`.trim());
    };

    rec.onerror = (event) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        fatal = true;
        setNotice(t("voice.denied"));
        setVoiceMode(false);
      } else if (event.error === "no-speech") {
        setNotice(t("voice.noSpeech"));
      }
    };

    rec.onend = () => {
      if (rec.cancelled) return;

      recRef.current = null;
      const spoken = finalText.trim();
      setStatus("idle");

      if (spoken) {
        silentRounds.current = 0;
        send(spoken, true);
        return;
      }

      setText("");
      if (fatal || !live.current.voiceMode) return;

      // گفتگوی دست‌آزاد: بعد از دو بار سکوت خودکار خاموش می‌شه
      silentRounds.current += 1;
      if (silentRounds.current >= 2) {
        silentRounds.current = 0;
        setVoiceMode(false);
        return;
      }
      setTimeout(() => live.current.voiceMode && live.current.open && startListening(), 300);
    };

    try {
      rec.start();
    } catch {
      recRef.current = null;
    }
  };

  // ----------------------------- sending -----------------------------
  const send = async (raw, fromVoice = false) => {
    const question = String(raw).trim();
    if (!question || busyRef.current) return;

    busyRef.current = true;
    stopSpeaking();
    stopListening();
    setNotice("");
    setText("");
    setMessages((prev) => [...prev, { role: "user", text: question }]);
    setStatus("thinking");

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const data = await askAI({
        question,
        conversationId: convRef.current,
        context: buildContext(live.current.site),
        voice: fromVoice || live.current.voiceMode,
        signal: controller.signal,
      });

      convRef.current = data.conversation_id || convRef.current;
      const answer = String(data.ai ?? "").trim();

      setMessages((prev) => [...prev, { role: "bot", text: answer, courses: matchCourses(answer, live.current.site.courses) }]);
      busyRef.current = false;
      setStatus("idle");

      const shouldSpeak = fromVoice || live.current.voiceMode || live.current.speakReplies;
      const proceed = shouldSpeak ? await speakAnswer(answer) : true;

      // گفتگوی دست‌آزاد: بعد از تموم شدن صحبت، دوباره گوش بده
      if (proceed && live.current.voiceMode && live.current.open) startListening();
    } catch (err) {
      if (err.name === "AbortError") return;
      setMessages((prev) => [...prev, { role: "bot", text: err.message, error: true }]);
      setStatus("idle");
      setVoiceMode(false);
    } finally {
      busyRef.current = false;
    }
  };

  // ---------------------------- controls ----------------------------
  const handleSubmit = (event) => {
    event.preventDefault();
    send(text);
  };

  const handleMic = () => {
    if (status !== "listening") return startListening();
    stopListening();
    setText("");
  };

  const toggleVoiceMode = () => {
    if (voiceMode) {
      setVoiceMode(false);
      stopListening();
      stopSpeaking();
      setNotice(t("voice.conversationOff"));
      return;
    }

    if (!SpeechRecognition) {
      setNotice(t("voice.unsupported"));
      return;
    }

    silentRounds.current = 0;
    live.current.voiceMode = true; // تا startListening بلافاصله حالت جدید رو ببینه
    setVoiceMode(true);
    setNotice(t("voice.conversationOn"));
    startListening();
  };

  const toggleSpeakReplies = () => {
    if (speakReplies) stopSpeaking();
    setSpeakReplies(!speakReplies);
  };

  const stopAll = () => {
    stopListening();
    stopSpeaking();
    setVoiceMode(false);
  };

  const cancelAll = () => {
    stopAll();
    abortRef.current?.abort();
    busyRef.current = false;
    setStatus("idle");
  };

  const closePanel = () => {
    cancelAll();
    setOpen(false);
  };

  const clearChat = () => {
    cancelAll();
    convRef.current = "";
    setMessages([]);
    setNotice("");
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (event) => event.key === "Escape" && closePanel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(
    () => () => {
      if (canSpeak) window.speechSynthesis.cancel();
      recRef.current?.abort();
      abortRef.current?.abort();
    },
    []
  );

  const userSide = rtl ? "self-start" : "self-end";
  const botSide = rtl ? "self-end" : "self-start";
  const bubble = "max-w-[88%] px-(--space-3) py-(--space-2) rounded-(--radius-md) text-(length:--font-size-sm) leading-7";
  const busy = status !== "idle";
  const showStatus = status === "listening" || status === "speaking";

  return (
    <>
      {open && (
        <div
          role="dialog"
          aria-label={t("title")}
          className="fixed bottom-24 right-4 z-40 flex h-[min(620px,calc(100dvh-120px))] w-[380px] max-w-[calc(100vw-32px)] flex-col overflow-hidden rounded-(--radius-lg) bg-(--color-bg-soft) shadow-(--shadow-dropdown) max-[700px]:right-2 max-[700px]:bottom-[150px] max-[700px]:h-[min(620px,calc(100dvh-190px))]"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 bg-(color:--color-primary) px-(--space-3) py-(--space-3) font-bold text-(color:--color-on-primary)">
            <span className="flex items-center gap-2">
              <span className={`size-2 rounded-full ${busy ? "animate-pulse bg-green-300" : "bg-white/60"}`} />
              {t("title")}
            </span>

            <div className="flex items-center gap-1">
              {SpeechRecognition && <IconButton icon="headphones" label={t("voice.conversation")} active={voiceMode} onClick={toggleVoiceMode} />}
              {canSpeak && (
                <IconButton
                  icon={speakReplies ? "volume" : "volumeOff"}
                  label={speakReplies ? t("voice.speakOn") : t("voice.speakOff")}
                  active={speakReplies}
                  onClick={toggleSpeakReplies}
                />
              )}
              <IconButton icon="trash" label={t("voice.clear")} onClick={clearChat} />
              <IconButton icon="close" label={t("voice.close")} onClick={closePanel} />
            </div>
          </div>

          {/* Messages */}
          <div className="flex flex-1 flex-col gap-(--space-2) overflow-y-auto p-(--space-3)">
            <div className={`${bubble} ${botSide} bg-(color:--color-bg-muted) text-(color:--color-text-primary)`}>{t("greeting")}</div>

            {messages.map((item, index) =>
              item.role === "user" ? (
                <div key={index} className={`${bubble} ${userSide} bg-(color:--color-primary) text-(color:--color-on-primary)`}>
                  <FormattedText text={item.text} />
                </div>
              ) : (
                <div key={index} className={`flex max-w-[88%] flex-col gap-2 ${botSide}`}>
                  <div className={`${bubble} max-w-full bg-(color:--color-bg-muted) text-(color:--color-text-primary) ${item.error ? "border border-red-400" : ""}`}>
                    <FormattedText text={item.text} />
                  </div>

                  {item.courses?.length > 0 && (
                    <div className="flex flex-col gap-1">
                      <span className="text-(length:--font-size-xs) text-(color:--color-text-secondary)">{t("relatedCourses")}</span>
                      <div className="flex flex-wrap gap-2">
                        {item.courses.map((course) => (
                          <Link
                            key={course.id}
                            to={courseUrl(course.id)}
                            onClick={() => window.innerWidth < 700 && setOpen(false)}
                            className="rounded-full bg-(color:--color-primary-soft) px-3 py-1 text-(length:--font-size-xs) font-bold text-(color:--color-primary-dark) hover:underline"
                          >
                            {course.title}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {canSpeak && !item.error && (
                    <button
                      type="button"
                      onClick={() => speakAnswer(item.text)}
                      aria-label={t("voice.listen")}
                      title={t("voice.listen")}
                      className="w-fit cursor-pointer text-(color:--color-text-secondary) hover:text-(color:--color-primary)"
                    >
                      <Icon name="volume" className="size-4" />
                    </button>
                  )}
                </div>
              )
            )}

            {status === "thinking" && <p className={`${botSide} text-(color:--color-text-secondary) text-(length:--font-size-xs)`}>{t("typing")}</p>}

            <div ref={endRef} />
          </div>

          {/* Status / notice */}
          {(showStatus || notice) && (
            <div className="flex items-center justify-between gap-2 border-t border-(color:--color-border) px-(--space-3) py-2 text-(length:--font-size-xs) text-(color:--color-text-secondary)">
              <span className="flex items-center gap-2">
                {showStatus && <Bars />}
                {status === "listening" ? t("listening") : status === "speaking" ? t("speaking") : notice}
              </span>

              {showStatus && (
                <button
                  type="button"
                  onClick={stopAll}
                  className="flex cursor-pointer items-center gap-1 rounded-full border border-(color:--color-border) px-2 py-[2px] hover:bg-(color:--color-bg-muted)"
                >
                  <Icon name="stop" className="size-3" />
                  {t("stop")}
                </button>
              )}
            </div>
          )}

          {/* Input */}
          <form onSubmit={handleSubmit} className="flex items-center gap-(--space-2) p-(--space-3)" dir={i18nInstance.dir()}>
            {SpeechRecognition && (
              <button
                type="button"
                onClick={handleMic}
                aria-label={status === "listening" ? t("voice.micStop") : t("voice.mic")}
                title={status === "listening" ? t("voice.micStop") : t("voice.mic")}
                className={`flex size-[45px] shrink-0 cursor-pointer items-center justify-center rounded-full transition ${
                  status === "listening"
                    ? "animate-pulse bg-red-500 text-white"
                    : "bg-(color:--color-bg-muted) text-(color:--color-primary) hover:bg-(color:--color-primary-soft)"
                }`}
              >
                <Icon name="mic" />
              </button>
            )}

            <input value={text} onChange={(event) => setText(event.target.value)} placeholder={t("placeholder")} className={`${fieldInput} min-w-0 flex-1`} />

            <button
              type="submit"
              disabled={!text.trim() || status === "thinking"}
              aria-label={t("send")}
              className={`${solidButton} flex size-[45px] shrink-0 items-center justify-center`}
            >
              <Icon name="send" className="size-5 rtl:-scale-x-100" />
            </button>
          </form>
        </div>
      )}

      <img
  src="/picture/chat (2).png"
  alt={t("title")}
  onClick={() => (open ? closePanel() : setOpen(true))}
  className={`fixed bottom-6 right-4 z-40 size-15 cursor-pointer object-contain transition hover:scale-110 max-[700px]:right-2 max-[700px]:bottom-[84px] ${
    open ? "" : busy ? "animate-pulse" : "animate-[attention_2.5s_ease-in-out_infinite] hover:[animation-play-state:paused]"
  }`}
/>
    </>
  );
};

export default AiAssistant;