"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Database,
  Edit3,
  FileText,
  Lock,
  MessageSquare,
  Plus,
  Save,
  Trash2,
  Wrench,
} from "lucide-react";
import { MotionProvider } from "@/components/MotionProvider";
import { formatUzPhoneInput, formatUzs } from "@/lib/format";
import type { FeedbackMessageItem, QaKnowledgeItem, ServiceItem, SiteContentMap } from "@/types";

type AdminTab = "content" | "qa" | "messages";

interface AdminDashboardProps {
  initialContent: SiteContentMap;
  initialServices: ServiceItem[];
  initialQa: QaKnowledgeItem[];
  initialMessages: FeedbackMessageItem[];
  initiallyAuthenticated?: boolean;
}

const CONTENT_LABELS: Array<{ key: keyof SiteContentMap; label: string; multiline?: boolean }> = [
  { key: "brand_name", label: "Название сервиса" },
  { key: "hero_title", label: "Главный заголовок (Hero)" },
  { key: "hero_subtitle", label: "Подзаголовок Hero", multiline: true },
  { key: "promo_text", label: "Текст плашки акции" },
  { key: "phone", label: "Телефон приёмки (+998)" },
  { key: "address", label: "Адрес техцентра" },
  { key: "work_hours", label: "График работы" },
  { key: "warranty_label", label: "Условия гарантии" },
];

export function AdminDashboard({
  initialContent,
  initialServices,
  initialQa,
  initialMessages,
  initiallyAuthenticated = false,
}: AdminDashboardProps) {
  const [authenticated, setAuthenticated] = useState(initiallyAuthenticated);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [tab, setTab] = useState<AdminTab>("content");
  const [toast, setToast] = useState("");

  const [content, setContent] = useState<SiteContentMap>(initialContent);
  const [services, setServices] = useState<ServiceItem[]>(initialServices);
  const [qaList, setQaList] = useState<QaKnowledgeItem[]>(initialQa);
  const [messages, setMessages] = useState<FeedbackMessageItem[]>(initialMessages);

  // New Q&A state
  const [newQuestion, setNewQuestion] = useState("");
  const [newKeywords, setNewKeywords] = useState("");
  const [newAnswer, setNewAnswer] = useState("");

  // Edit Q&A modal/inline state
  const [editingQaId, setEditingQaId] = useState<number | null>(null);
  const [editQaDraft, setEditQaDraft] = useState({ question: "", keywords: "", answer: "" });

  // Edit Message state
  const [editingMsgId, setEditingMsgId] = useState<number | null>(null);
  const [editMsgDraft, setEditMsgDraft] = useState({
    status: "new" as FeedbackMessageItem["status"],
    message: "",
    adminNote: "",
  });

  function showToast(text: string) {
    setToast(text);
    setTimeout(() => setToast(""), 3500);
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setAuthError(data?.error || "Неверный пароль администратора");
        return;
      }
      const data = await res.json();
      setAuthenticated(true);
      if (data.content) setContent(data.content);
      if (data.services) setServices(data.services);
      if (data.qa) setQaList(data.qa);
      if (data.messages) setMessages(data.messages);
    } catch {
      setAuthError("Сервер авторизации недоступен");
    }
  }

  async function handleSaveContent() {
    const res = await fetch("/api/admin/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content, services }),
    });
    if (res.ok) {
      showToast("Контент сайта и прайс в сумах сохранены");
    } else {
      showToast("Ошибка при сохранении контента");
    }
  }

  async function handleCreateQa(e: React.FormEvent) {
    e.preventDefault();
    if (!newQuestion.trim() || !newAnswer.trim()) return;
    const res = await fetch("/api/admin/qa", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: newQuestion.trim(),
        keywords: newKeywords.trim(),
        answer: newAnswer.trim(),
      }),
    });
    if (res.ok) {
      const created = await res.json();
      setQaList((prev) => [created.item, ...prev]);
      setNewQuestion("");
      setNewKeywords("");
      setNewAnswer("");
      showToast("Вопрос и ответ добавлены в базу знаний");
    }
  }

  async function handleSaveEditQa(id: number) {
    const res = await fetch("/api/admin/qa", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...editQaDraft }),
    });
    if (res.ok) {
      const updated = await res.json();
      setQaList((prev) => prev.map((item) => (item.id === id ? updated.item : item)));
      setEditingQaId(null);
      showToast("Запись базы знаний обновлена");
    }
  }

  async function handleDeleteQa(id: number) {
    const res = await fetch(`/api/admin/qa?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setQaList((prev) => prev.filter((item) => item.id !== id));
      showToast("Вопрос удалён из базы");
    }
  }

  async function handleSaveEditMessage(id: number) {
    const res = await fetch("/api/admin/messages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...editMsgDraft }),
    });
    if (res.ok) {
      const updated = await res.json();
      setMessages((prev) => prev.map((m) => (m.id === id ? updated.item : m)));
      setEditingMsgId(null);
      showToast("Обращение клиента обновлено");
    }
  }

  async function handleDeleteMessage(id: number) {
    const res = await fetch(`/api/admin/messages?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setMessages((prev) => prev.filter((m) => m.id !== id));
      showToast("Сообщение удалено");
    }
  }

  return (
    <MotionProvider>
      <div className="precision-grid-bg min-h-screen bg-[#0B0D11] text-[#F2F4F7]">
        <header className="sticky top-0 z-30 border-b border-white/[0.08] bg-[#0B0D11]/85 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="glass-pill inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-[13px] text-[#A1A8B5] hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
                <span>На сайт</span>
              </Link>
              <span className="text-[15px] font-semibold">Админ-панель AvtoPulse</span>
            </div>

            {toast && (
              <div className="glass-panel inline-flex items-center gap-2 rounded-lg border-[#10B981]/30 px-3 py-1.5 text-[13px] text-[#A7F3D0]">
                <CheckCircle2 className="h-4 w-4 text-[#10B981]" strokeWidth={1.5} />
                <span>{toast}</span>
              </div>
            )}
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          {!authenticated ? (
            <div className="mx-auto mt-12 max-w-md">
              <form onSubmit={handleLogin} className="glass-panel-strong rounded-2xl p-6 sm:p-8" data-testid="admin-login-form">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E85D04]/15 text-[#E85D04]">
                  <Lock className="h-5 w-5" strokeWidth={1.5} />
                </div>
                <h1 className="mt-4 text-[22px] font-medium text-[#F2F4F7]">Вход в админ-панель</h1>
                <p className="mt-1.5 text-[14px] text-[#A1A8B5]">
                  Управление контентом сайта, базой знаний AI-ассистента и обращениями клиентов из Neon DB.
                </p>
                <div className="mt-5">
                  <label htmlFor="admin-password" className="mb-1.5 block text-[13px] text-[#A1A8B5]">
                    Пароль администратора
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Введите пароль"
                    className="h-11 w-full rounded-xl border border-white/[0.1] bg-[#0B0D11]/80 px-3.5 text-[14px] text-[#F2F4F7] focus:border-[#E85D04] focus:outline-none"
                  />
                </div>
                {authError && (
                  <p role="alert" className="mt-3 text-[13px] text-[#FCA5A5]">
                    {authError}
                  </p>
                )}
                <button
                  type="submit"
                  className="mt-5 inline-flex h-11 w-full items-center justify-center rounded-xl bg-[#E85D04] text-[14px] font-medium text-white hover:bg-[#CF5203]"
                >
                  Войти в панель
                </button>
              </form>
            </div>
          ) : (
            <div>
              {/* Navigation Tabs */}
              <div className="glass-panel mb-8 inline-flex flex-wrap gap-1.5 rounded-xl p-1.5">
                <button
                  type="button"
                  onClick={() => setTab("content")}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-[14px] font-medium transition-colors ${
                    tab === "content" ? "bg-[#E85D04] text-white" : "text-[#A1A8B5] hover:text-white"
                  }`}
                >
                  <FileText className="h-4 w-4" strokeWidth={1.5} />
                  <span>Контент и прайс</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab("qa")}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-[14px] font-medium transition-colors ${
                    tab === "qa" ? "bg-[#E85D04] text-white" : "text-[#A1A8B5] hover:text-white"
                  }`}
                >
                  <Database className="h-4 w-4" strokeWidth={1.5} />
                  <span>База вопросов AI ({qaList.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTab("messages")}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-[14px] font-medium transition-colors ${
                    tab === "messages" ? "bg-[#E85D04] text-white" : "text-[#A1A8B5] hover:text-white"
                  }`}
                >
                  <MessageSquare className="h-4 w-4" strokeWidth={1.5} />
                  <span>Сообщения и заявки ({messages.length})</span>
                </button>
              </div>

              {/* TAB 1: SITE CONTENT & SERVICES */}
              {tab === "content" && (
                <div className="space-y-8">
                  <section className="glass-panel rounded-2xl p-6">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-4">
                      <div>
                        <h2 className="text-[18px] font-medium">Тексты и контакты сайта</h2>
                        <p className="mt-0.5 text-[13px] text-[#A1A8B5]">
                          Изменения сохраняются в Neon и сразу отображаются на главной странице
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleSaveContent}
                        className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#E85D04] px-4 text-[14px] font-medium text-white hover:bg-[#CF5203]"
                      >
                        <Save className="h-4 w-4" strokeWidth={1.5} />
                        <span>Сохранить всё</span>
                      </button>
                    </div>

                    <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                      {CONTENT_LABELS.map((field) => (
                        <div key={field.key} className={field.multiline ? "md:col-span-2" : ""}>
                          <label className="mb-1.5 block text-[13px] text-[#A1A8B5]">{field.label}</label>
                          {field.multiline ? (
                            <textarea
                              rows={2}
                              value={content[field.key]}
                              onChange={(e) =>
                                setContent((prev) => ({ ...prev, [field.key]: e.target.value }))
                              }
                              className="w-full rounded-xl border border-white/[0.1] bg-[#0B0D11]/70 p-3 text-[14px] text-[#F2F4F7] focus:border-[#E85D04] focus:outline-none"
                            />
                          ) : (
                            <input
                              type="text"
                              value={content[field.key]}
                              onChange={(e) =>
                                setContent((prev) => ({
                                  ...prev,
                                  [field.key]:
                                    field.key === "phone"
                                      ? formatUzPhoneInput(e.target.value)
                                      : e.target.value,
                                }))
                              }
                              className="h-10 w-full rounded-xl border border-white/[0.1] bg-[#0B0D11]/70 px-3.5 text-[14px] text-[#F2F4F7] focus:border-[#E85D04] focus:outline-none"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="glass-panel rounded-2xl p-6">
                    <div className="flex items-center gap-2 border-b border-white/[0.08] pb-4">
                      <Wrench className="h-4 w-4 text-[#E85D04]" strokeWidth={1.5} />
                      <h2 className="text-[18px] font-medium">Прайс-лист услуг (Узбекские сумы)</h2>
                    </div>

                    <div className="mt-4 space-y-4">
                      {services.map((srv, idx) => (
                        <div
                          key={srv.id}
                          className="grid grid-cols-1 gap-3 rounded-xl border border-white/[0.08] bg-[#0B0D11]/50 p-4 md:grid-cols-12"
                        >
                          <div className="md:col-span-5">
                            <label className="mb-1 block text-[12px] text-[#6E7787]">Название ({srv.category})</label>
                            <input
                              type="text"
                              value={srv.title}
                              onChange={(e) => {
                                const val = e.target.value;
                                setServices((prev) =>
                                  prev.map((item, i) => (i === idx ? { ...item, title: val } : item))
                                );
                              }}
                              className="h-10 w-full rounded-lg border border-white/[0.1] bg-[#12161F] px-3 text-[13.5px] text-[#F2F4F7]"
                            />
                          </div>
                          <div className="md:col-span-3">
                            <label className="mb-1 block text-[12px] text-[#6E7787]">
                              Цена ({formatUzs(srv.priceUzs)})
                            </label>
                            <input
                              type="number"
                              min={0}
                              step={10000}
                              value={srv.priceUzs}
                              onChange={(e) => {
                                const val = Number(e.target.value) || 0;
                                setServices((prev) =>
                                  prev.map((item, i) => (i === idx ? { ...item, priceUzs: val } : item))
                                );
                              }}
                              className="h-10 w-full rounded-lg border border-white/[0.1] bg-[#12161F] px-3 font-mono-num text-[13.5px] text-[#F2F4F7]"
                            />
                          </div>
                          <div className="md:col-span-4">
                            <label className="mb-1 block text-[12px] text-[#6E7787]">Краткое описание</label>
                            <input
                              type="text"
                              value={srv.description}
                              onChange={(e) => {
                                const val = e.target.value;
                                setServices((prev) =>
                                  prev.map((item, i) => (i === idx ? { ...item, description: val } : item))
                                );
                              }}
                              className="h-10 w-full rounded-lg border border-white/[0.1] bg-[#12161F] px-3 text-[13px] text-[#A1A8B5]"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              )}

              {/* TAB 2: AI Q&A KNOWLEDGE BASE */}
              {tab === "qa" && (
                <div className="space-y-6">
                  <form onSubmit={handleCreateQa} className="glass-panel rounded-2xl p-6" data-testid="admin-qa-form">
                    <h2 className="text-[18px] font-medium">Добавить вопрос и эталонный ответ</h2>
                    <p className="mt-1 text-[13px] text-[#A1A8B5]">
                      Если вопрос есть в этой базе, AI-ассистент выдаст ваш точный ответ без вызова внешней нейросети.
                    </p>
                    <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-[13px] text-[#A1A8B5]">Вопрос клиента</label>
                        <input
                          type="text"
                          value={newQuestion}
                          onChange={(e) => setNewQuestion(e.target.value)}
                          placeholder="Например: Делаете ли вы диагностику BYD?"
                          className="h-10 w-full rounded-xl border border-white/[0.1] bg-[#0B0D11]/70 px-3.5 text-[14px]"
                        />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-[13px] text-[#A1A8B5]">Ключевые слова (через запятую)</label>
                        <input
                          type="text"
                          value={newKeywords}
                          onChange={(e) => setNewKeywords(e.target.value)}
                          placeholder="byd, гибрид, электромобиль, диагностика"
                          className="h-10 w-full rounded-xl border border-white/[0.1] bg-[#0B0D11]/70 px-3.5 text-[14px]"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="mb-1.5 block text-[13px] text-[#A1A8B5]">Ответ ассистента (в сумах)</label>
                        <textarea
                          rows={2}
                          value={newAnswer}
                          onChange={(e) => setNewAnswer(e.target.value)}
                          placeholder="Да, диагностируем гибриды и электромобили BYD, стоимость от 220 000 сум."
                          className="w-full rounded-xl border border-white/[0.1] bg-[#0B0D11]/70 p-3 text-[14px]"
                        />
                      </div>
                    </div>
                    <div className="mt-4 flex justify-end">
                      <button
                        type="submit"
                        className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#E85D04] px-4 text-[14px] font-medium text-white hover:bg-[#CF5203]"
                      >
                        <Plus className="h-4 w-4" strokeWidth={1.5} />
                        <span>Добавить в базу</span>
                      </button>
                    </div>
                  </form>

                  <div className="space-y-3">
                    {qaList.map((item) => {
                      const isEditing = editingQaId === item.id;
                      return (
                        <div key={item.id} className="glass-panel rounded-2xl p-5" data-testid={`qa-row-${item.id}`}>
                          {isEditing ? (
                            <div className="space-y-3">
                              <input
                                type="text"
                                value={editQaDraft.question}
                                onChange={(e) => setEditQaDraft((p) => ({ ...p, question: e.target.value }))}
                                className="h-10 w-full rounded-lg border border-white/[0.1] bg-[#0B0D11] px-3 text-[14px]"
                              />
                              <input
                                type="text"
                                value={editQaDraft.keywords}
                                onChange={(e) => setEditQaDraft((p) => ({ ...p, keywords: e.target.value }))}
                                placeholder="Ключевые слова"
                                className="h-9 w-full rounded-lg border border-white/[0.1] bg-[#0B0D11] px-3 text-[13px] text-[#A1A8B5]"
                              />
                              <textarea
                                rows={3}
                                value={editQaDraft.answer}
                                onChange={(e) => setEditQaDraft((p) => ({ ...p, answer: e.target.value }))}
                                className="w-full rounded-lg border border-white/[0.1] bg-[#0B0D11] p-3 text-[14px]"
                              />
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleSaveEditQa(item.id)}
                                  className="rounded-lg bg-[#E85D04] px-3.5 py-1.5 text-[13px] font-medium text-white"
                                >
                                  Сохранить
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingQaId(null)}
                                  className="rounded-lg bg-white/[0.06] px-3.5 py-1.5 text-[13px] text-[#A1A8B5]"
                                >
                                  Отмена
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                              <div className="space-y-1.5">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span
                                    className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                                      item.source === "admin"
                                        ? "bg-[#10B981]/15 text-[#34D399]"
                                        : "bg-[#E85D04]/15 text-[#FB923C]"
                                    }`}
                                  >
                                    {item.source === "admin" ? "Ответ админа" : `Автосохранено (${item.source})`}
                                  </span>
                                  <span className="font-mono-num text-[12px] text-[#6E7787]">
                                    Выдач: {item.hits}
                                  </span>
                                </div>
                                <h3 className="text-[15px] font-medium text-[#F2F4F7]">{item.question}</h3>
                                <p className="text-[14px] leading-[1.55] text-[#A1A8B5]">{item.answer}</p>
                              </div>

                              <div className="flex shrink-0 items-center gap-2">
                                <button
                                  type="button"
                                  aria-label="Редактировать вопрос"
                                  onClick={() => {
                                    setEditingQaId(item.id);
                                    setEditQaDraft({
                                      question: item.question,
                                      keywords: item.keywords,
                                      answer: item.answer,
                                    });
                                  }}
                                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 text-[13px] text-[#F2F4F7] hover:bg-white/[0.08]"
                                >
                                  <Edit3 className="h-3.5 w-3.5" strokeWidth={1.5} />
                                  <span>Изменить</span>
                                </button>
                                <button
                                  type="button"
                                  aria-label="Удалить вопрос"
                                  onClick={() => handleDeleteQa(item.id)}
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#EF4444]/25 bg-[#EF4444]/10 text-[#FCA5A5] hover:bg-[#EF4444]/20"
                                >
                                  <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 3: USER FEEDBACK MESSAGES */}
              {tab === "messages" && (
                <div className="space-y-4">
                  {messages.length === 0 ? (
                    <div className="glass-panel rounded-2xl p-8 text-center text-[14px] text-[#A1A8B5]">
                      Сообщений от пользователей пока нет.
                    </div>
                  ) : (
                    messages.map((msg) => {
                      const isEditing = editingMsgId === msg.id;
                      return (
                        <div key={msg.id} className="glass-panel rounded-2xl p-5" data-testid={`msg-row-${msg.id}`}>
                          {isEditing ? (
                            <div className="space-y-3">
                              <div className="flex flex-wrap items-center gap-2 text-[14px]">
                                <span className="font-medium text-[#F2F4F7]">{msg.clientName}</span>
                                <span className="font-mono-num text-[13px] text-[#E85D04]">{msg.phone}</span>
                              </div>
                              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <select
                                  value={editMsgDraft.status}
                                  onChange={(e) =>
                                    setEditMsgDraft((p) => ({
                                      ...p,
                                      status: e.target.value as FeedbackMessageItem["status"],
                                    }))
                                  }
                                  className="h-10 rounded-lg border border-white/[0.1] bg-[#0B0D11] px-3 text-[13.5px]"
                                >
                                  <option value="new">Новая заявка</option>
                                  <option value="in_progress">В работе</option>
                                  <option value="done">Выполнена</option>
                                </select>
                                <input
                                  type="text"
                                  value={editMsgDraft.adminNote}
                                  onChange={(e) => setEditMsgDraft((p) => ({ ...p, adminNote: e.target.value }))}
                                  placeholder="Заметка мастера (напр. Бокс 2, 14:00)"
                                  className="h-10 rounded-lg border border-white/[0.1] bg-[#0B0D11] px-3 text-[13.5px]"
                                />
                              </div>
                              <textarea
                                rows={2}
                                value={editMsgDraft.message}
                                onChange={(e) => setEditMsgDraft((p) => ({ ...p, message: e.target.value }))}
                                className="w-full rounded-lg border border-white/[0.1] bg-[#0B0D11] p-3 text-[14px]"
                              />
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleSaveEditMessage(msg.id)}
                                  className="rounded-lg bg-[#E85D04] px-3.5 py-1.5 text-[13px] font-medium text-white"
                                >
                                  Сохранить
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingMsgId(null)}
                                  className="rounded-lg bg-white/[0.06] px-3.5 py-1.5 text-[13px] text-[#A1A8B5]"
                                >
                                  Отмена
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                              <div className="space-y-1.5">
                                <div className="flex flex-wrap items-center gap-2.5">
                                  <span className="text-[15px] font-medium text-[#F2F4F7]">{msg.clientName}</span>
                                  <span className="font-mono-num text-[13px] text-[#E85D04]">{msg.phone}</span>
                                  <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-[11px] text-[#A1A8B5]">
                                    {msg.source === "telegram_mini_app" ? "Telegram Mini App" : "Сайт"}
                                  </span>
                                  <span
                                    className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                                      msg.status === "done"
                                        ? "bg-[#10B981]/15 text-[#34D399]"
                                        : msg.status === "in_progress"
                                          ? "bg-[#E85D04]/15 text-[#FB923C]"
                                          : "bg-white/[0.08] text-[#F2F4F7]"
                                    }`}
                                  >
                                    {msg.status === "done"
                                      ? "Выполнена"
                                      : msg.status === "in_progress"
                                        ? "В работе"
                                        : "Новая"}
                                  </span>
                                </div>
                                <p className="text-[13px] text-[#A1A8B5]">
                                  {msg.carModel ? `${msg.carModel} — ` : ""}
                                  {msg.serviceTitle}
                                </p>
                                <p className="text-[14px] text-[#F2F4F7]">{msg.message}</p>
                                {msg.adminNote && (
                                  <p className="text-[12px] text-[#10B981]">Заметка мастера: {msg.adminNote}</p>
                                )}
                              </div>

                              <div className="flex shrink-0 items-center gap-2">
                                <button
                                  type="button"
                                  aria-label="Редактировать сообщение"
                                  onClick={() => {
                                    setEditingMsgId(msg.id);
                                    setEditMsgDraft({
                                      status: msg.status,
                                      message: msg.message,
                                      adminNote: msg.adminNote,
                                    });
                                  }}
                                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 text-[13px] text-[#F2F4F7] hover:bg-white/[0.08]"
                                >
                                  <Edit3 className="h-3.5 w-3.5" strokeWidth={1.5} />
                                  <span>Редактировать</span>
                                </button>
                                <button
                                  type="button"
                                  aria-label="Удалить сообщение"
                                  onClick={() => handleDeleteMessage(msg.id)}
                                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#EF4444]/25 bg-[#EF4444]/10 text-[#FCA5A5] hover:bg-[#EF4444]/20"
                                >
                                  <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </MotionProvider>
  );
}
