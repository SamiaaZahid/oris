"use client";

import React, { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  BarChart3,
  CreditCard,
  FileEdit,
  Loader2,
  Mail,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import { PageTransition } from "@/components/page-transition";

type AdminTab = "analytics" | "users" | "plans" | "messages" | "content";

interface OverviewData {
  metrics: {
    totalUsers: number;
    premiumUsers: number;
    totalTranslations: number;
    recentApiCalls: number;
  };
  chartData: { date: string; translations: number }[];
  errorLogs: { id: string; route: string; message: string; created_at: string }[];
}

interface AdminUser {
  id: string;
  email: string;
  full_name: string;
  role: "user" | "premium" | "admin";
  is_blocked: boolean;
  created_at: string;
}

interface AdminPlan {
  id: string;
  name: string;
  daily_limit: number;
  max_chars: number;
  can_upload_files: boolean;
  price_monthly: number;
}

interface AdminPayment {
  id: string;
  plan_id: string;
  amount: number;
  currency: string;
  status: string;
  mode: string;
  created_at: string;
  profiles?: { email?: string; full_name?: string } | null;
}

interface AdminMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  body: string;
  type: string;
  created_at: string;
}

interface AdminFaq {
  id: string;
  question: string;
  answer: string;
  is_published: boolean;
}

interface SiteSetting {
  key: string;
  value: string;
}

function formatLocal(iso: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(iso));
}

export function AdminPortal() {
  const [tab, setTab] = useState<AdminTab>("analytics");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);

  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [plans, setPlans] = useState<AdminPlan[]>([]);
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [messages, setMessages] = useState<AdminMessage[]>([]);
  const [faqs, setFaqs] = useState<AdminFaq[]>([]);
  const [settings, setSettings] = useState<SiteSetting[]>([]);

  const [newFaqQ, setNewFaqQ] = useState("");
  const [newFaqA, setNewFaqA] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function fetchInitial() {
      try {
        const [ovRes, uRes, pRes, mRes, cRes] = await Promise.all([
          fetch("/api/admin/overview"),
          fetch("/api/admin/users"),
          fetch("/api/admin/plans"),
          fetch("/api/admin/messages"),
          fetch("/api/admin/content"),
        ]);

        if (cancelled) return;
        if (ovRes.ok) setOverview((await ovRes.json()) as OverviewData);
        if (uRes.ok) setUsers(((await uRes.json()) as { users: AdminUser[] }).users);
        if (pRes.ok) {
          const pd = (await pRes.json()) as {
            plans: AdminPlan[];
            payments: AdminPayment[];
          };
          setPlans(pd.plans);
          setPayments(pd.payments);
        }
        if (mRes.ok)
          setMessages(((await mRes.json()) as { messages: AdminMessage[] }).messages);
        if (cRes.ok) {
          const cd = (await cRes.json()) as {
            faqs: AdminFaq[];
            settings: SiteSetting[];
          };
          setFaqs(cd.faqs);
          setSettings(cd.settings);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void fetchInitial();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleUpdateUser = async (
    id: string,
    updates: { role?: "user" | "premium" | "admin"; is_blocked?: boolean }
  ) => {
    await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...updates }),
    });
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, ...updates } : u))
    );
    setNotice("User updated.");
  };

  const handleDeleteUser = async (id: string) => {
    const res = await fetch(`/api/admin/users?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setUsers((prev) => prev.filter((u) => u.id !== id));
      setNotice("User deleted.");
    }
  };

  const handleSavePlan = async (plan: AdminPlan) => {
    const res = await fetch("/api/admin/plans", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(plan),
    });
    if (res.ok) setNotice(`Updated ${plan.name} plan.`);
  };

  const handleDeleteMessage = async (id: string) => {
    await fetch(`/api/admin/messages?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    setMessages((prev) => prev.filter((m) => m.id !== id));
  };

  const handleAddFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFaqQ.trim() || !newFaqA.trim()) return;
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: "faq",
        question: newFaqQ.trim(),
        answer: newFaqA.trim(),
        sort_order: faqs.length + 1,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { faq: AdminFaq };
      setFaqs((prev) => [...prev, data.faq]);
      setNewFaqQ("");
      setNewFaqA("");
      setNotice("FAQ added.");
    }
  };

  const handleDeleteFaq = async (id: string) => {
    await fetch(`/api/admin/content?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    setFaqs((prev) => prev.filter((f) => f.id !== id));
  };

  const handleSaveSetting = async (key: string, value: string) => {
    await fetch("/api/admin/content", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "setting", key, value }),
    });
    setNotice(`Saved setting "${key}".`);
  };

  const tabs: { id: AdminTab; label: string; icon: React.ElementType }[] = [
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "users", label: "Users", icon: Users },
    { id: "plans", label: "Plans & Payments", icon: CreditCard },
    { id: "messages", label: "Messages", icon: Mail },
    { id: "content", label: "FAQs & Settings", icon: FileEdit },
  ];

  return (
    <PageTransition className="mx-auto w-full max-w-6xl px-4 pt-8 pb-12 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-wider text-[#63899A]">
            Platform Administration
          </p>
          <h1 className="mt-1 font-serif text-4xl text-[#101C25] dark:text-[#E1EAEB]">
            Admin Portal
          </h1>
        </div>
        {notice && (
          <span className="rounded-full bg-[#203746] px-4 py-1.5 text-xs font-medium text-[#E1EAEB]">
            {notice}
          </span>
        )}
      </div>

      {/* Tab Bar */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? "bg-[#203746] dark:bg-[#35586A] text-[#E1EAEB]"
                  : "bg-white dark:bg-[#203746] text-[#203746] dark:text-[#A3BBC4]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-3xl bg-white dark:bg-[#203746] p-16">
          <Loader2 className="h-6 w-6 animate-spin text-[#63899A]" />
        </div>
      ) : (
        <>
          {tab === "analytics" && overview && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: "Total Users", value: overview.metrics.totalUsers },
                  { label: "Premium Users", value: overview.metrics.premiumUsers },
                  {
                    label: "Total Translations",
                    value: overview.metrics.totalTranslations,
                  },
                  {
                    label: "7-Day API Usage",
                    value: overview.metrics.recentApiCalls,
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-3xl bg-white dark:bg-[#203746] p-6"
                  >
                    <p className="font-mono text-xs uppercase tracking-wider text-[#63899A]">
                      {stat.label}
                    </p>
                    <p className="mt-2 font-serif text-4xl text-[#101C25] dark:text-[#E1EAEB]">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-3xl bg-white dark:bg-[#203746] p-6 space-y-4">
                <h2 className="font-serif text-2xl text-[#101C25] dark:text-[#E1EAEB]">
                  7-Day Translation Volume
                </h2>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={overview.chartData}>
                      <XAxis dataKey="date" stroke="#63899A" fontSize={12} />
                      <YAxis stroke="#63899A" fontSize={12} allowDecimals={false} />
                      <Tooltip />
                      <Bar
                        dataKey="translations"
                        fill="#63899A"
                        radius={[8, 8, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-3xl bg-white dark:bg-[#203746] p-6 space-y-3">
                <h2 className="font-serif text-2xl text-[#101C25] dark:text-[#E1EAEB]">
                  Recent Error Logs
                </h2>
                {overview.errorLogs.length === 0 ? (
                  <p className="text-sm text-[#35586A] dark:text-[#A3BBC4]">
                    No server errors recorded.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {overview.errorLogs.map((log) => (
                      <div
                        key={log.id}
                        className="rounded-2xl bg-[#E1EAEB] dark:bg-[#101C25] p-3 font-mono text-xs"
                      >
                        <span className="text-[#63899A]">{log.route}</span> &middot;{" "}
                        <span>{formatLocal(log.created_at)}</span>
                        <p className="mt-1 text-[#101C25] dark:text-[#E1EAEB]">
                          {log.message}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === "users" && (
            <div className="rounded-3xl bg-white dark:bg-[#203746] p-6 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#A3BBC4]/40 dark:border-[#35586A] font-mono text-xs text-[#63899A]">
                  <tr>
                    <th className="py-2 pr-4">User</th>
                    <th className="py-2 pr-4">Role</th>
                    <th className="py-2 pr-4">Status</th>
                    <th className="py-2 pr-4">Joined</th>
                    <th className="py-2">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#A3BBC4]/20 dark:divide-[#35586A]">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 pr-4">
                        <p className="font-medium">{u.full_name || "Unnamed"}</p>
                        <p className="font-mono text-xs text-[#63899A]">{u.email}</p>
                      </td>
                      <td className="py-3 pr-4">
                        <select
                          value={u.role}
                          onChange={(e) =>
                            void handleUpdateUser(u.id, {
                              role: e.target.value as "user" | "premium" | "admin",
                            })
                          }
                          className="rounded-xl bg-[#E1EAEB] dark:bg-[#101C25] px-3 py-1.5 text-xs font-medium outline-none"
                        >
                          <option value="user">user</option>
                          <option value="premium">premium</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td className="py-3 pr-4">
                        <button
                          type="button"
                          onClick={() =>
                            void handleUpdateUser(u.id, {
                              is_blocked: !u.is_blocked,
                            })
                          }
                          className={`rounded-full px-3 py-1 font-mono text-xs cursor-pointer ${
                            u.is_blocked
                              ? "bg-[#203746] text-[#E1EAEB]"
                              : "bg-[#E1EAEB] dark:bg-[#101C25] text-[#35586A] dark:text-[#A3BBC4]"
                          }`}
                        >
                          {u.is_blocked ? "Blocked" : "Active"}
                        </button>
                      </td>
                      <td className="py-3 pr-4 font-mono text-xs">
                        {formatLocal(u.created_at)}
                      </td>
                      <td className="py-3">
                        <button
                          type="button"
                          onClick={() => void handleDeleteUser(u.id)}
                          aria-label="Delete user"
                          className="rounded-full p-1.5 text-[#35586A] dark:text-[#A3BBC4] hover:text-[#101C25] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === "plans" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {plans.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-3xl bg-white dark:bg-[#203746] p-6 space-y-3"
                  >
                    <h3 className="font-serif text-2xl">{p.name}</h3>
                    <div className="space-y-2 text-xs font-mono">
                      <label className="block">
                        Daily Limit
                        <input
                          type="number"
                          value={p.daily_limit}
                          onChange={(e) =>
                            setPlans((prev) =>
                              prev.map((row) =>
                                row.id === p.id
                                  ? { ...row, daily_limit: Number(e.target.value) }
                                  : row
                              )
                            )
                          }
                          className="mt-1 w-full rounded-xl bg-[#E1EAEB] dark:bg-[#101C25] px-3 py-2 outline-none"
                        />
                      </label>
                      <label className="block">
                        Max Chars
                        <input
                          type="number"
                          value={p.max_chars}
                          onChange={(e) =>
                            setPlans((prev) =>
                              prev.map((row) =>
                                row.id === p.id
                                  ? { ...row, max_chars: Number(e.target.value) }
                                  : row
                              )
                            )
                          }
                          className="mt-1 w-full rounded-xl bg-[#E1EAEB] dark:bg-[#101C25] px-3 py-2 outline-none"
                        />
                      </label>
                      <label className="block">
                        Monthly Price ($)
                        <input
                          type="number"
                          value={p.price_monthly}
                          onChange={(e) =>
                            setPlans((prev) =>
                              prev.map((row) =>
                                row.id === p.id
                                  ? { ...row, price_monthly: Number(e.target.value) }
                                  : row
                              )
                            )
                          }
                          className="mt-1 w-full rounded-xl bg-[#E1EAEB] dark:bg-[#101C25] px-3 py-2 outline-none"
                        />
                      </label>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleSavePlan(p)}
                      className="w-full rounded-full bg-[#203746] dark:bg-[#35586A] py-2 text-xs font-medium text-[#E1EAEB] cursor-pointer"
                    >
                      Save Plan
                    </button>
                  </div>
                ))}
              </div>

              <div className="rounded-3xl bg-white dark:bg-[#203746] p-6 space-y-3 overflow-x-auto">
                <h2 className="font-serif text-2xl">Test-Mode Payment Logs</h2>
                {payments.length === 0 ? (
                  <p className="text-sm text-[#35586A] dark:text-[#A3BBC4]">
                    No test-mode payments recorded yet.
                  </p>
                ) : (
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[#A3BBC4]/40 dark:border-[#35586A] font-mono text-xs text-[#63899A]">
                      <tr>
                        <th className="py-2 pr-4">User</th>
                        <th className="py-2 pr-4">Plan</th>
                        <th className="py-2 pr-4">Amount</th>
                        <th className="py-2 pr-4">Mode</th>
                        <th className="py-2">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#A3BBC4]/20 dark:divide-[#35586A]">
                      {payments.map((pay) => (
                        <tr key={pay.id}>
                          <td className="py-2.5 pr-4 font-mono text-xs">
                            {pay.profiles?.email || "User"}
                          </td>
                          <td className="py-2.5 pr-4 capitalize">{pay.plan_id}</td>
                          <td className="py-2.5 pr-4 font-mono">
                            ${Number(pay.amount).toFixed(2)} {pay.currency}
                          </td>
                          <td className="py-2.5 pr-4 font-mono text-xs">{pay.mode}</td>
                          <td className="py-2.5 font-mono text-xs">
                            {formatLocal(pay.created_at)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}

          {tab === "messages" && (
            <div className="rounded-3xl bg-white dark:bg-[#203746] p-6 space-y-4">
              <h2 className="font-serif text-2xl">Contact &amp; Feedback Inbox</h2>
              {messages.length === 0 ? (
                <p className="text-sm text-[#35586A] dark:text-[#A3BBC4]">
                  Inbox is empty.
                </p>
              ) : (
                <div className="space-y-3">
                  {messages.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-2xl bg-[#E1EAEB] dark:bg-[#101C25] p-4 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs text-[#63899A]">
                          {m.type.toUpperCase()} &middot; {m.name} ({m.email}) &middot;{" "}
                          {formatLocal(m.created_at)}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleDeleteMessage(m.id)}
                          aria-label="Delete message"
                          className="rounded-full p-1 text-[#35586A] dark:text-[#A3BBC4] cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="font-semibold text-sm">{m.subject}</p>
                      <p className="text-sm text-[#35586A] dark:text-[#A3BBC4]">
                        {m.body}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "content" && (
            <div className="space-y-6">
              <div className="rounded-3xl bg-white dark:bg-[#203746] p-6 space-y-4">
                <h2 className="font-serif text-2xl">Site Settings</h2>
                <div className="space-y-3">
                  {settings.map((s) => (
                    <div
                      key={s.key}
                      className="flex flex-col gap-2 sm:flex-row sm:items-center"
                    >
                      <span className="w-48 shrink-0 font-mono text-xs text-[#63899A]">
                        {s.key}
                      </span>
                      <input
                        value={s.value}
                        onChange={(e) =>
                          setSettings((prev) =>
                            prev.map((row) =>
                              row.key === s.key
                                ? { ...row, value: e.target.value }
                                : row
                            )
                          )
                        }
                        className="flex-1 rounded-xl bg-[#E1EAEB] dark:bg-[#101C25] px-3.5 py-2 text-sm outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => void handleSaveSetting(s.key, s.value)}
                        className="rounded-full bg-[#203746] dark:bg-[#35586A] px-4 py-2 text-xs font-medium text-[#E1EAEB] cursor-pointer"
                      >
                        Save
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl bg-white dark:bg-[#203746] p-6 space-y-4">
                <h2 className="font-serif text-2xl">Manage FAQs</h2>
                <form onSubmit={handleAddFaq} className="space-y-3">
                  <input
                    required
                    value={newFaqQ}
                    onChange={(e) => setNewFaqQ(e.target.value)}
                    placeholder="New FAQ question..."
                    className="w-full rounded-xl bg-[#E1EAEB] dark:bg-[#101C25] px-4 py-2.5 text-sm outline-none"
                  />
                  <textarea
                    required
                    rows={2}
                    value={newFaqA}
                    onChange={(e) => setNewFaqA(e.target.value)}
                    placeholder="Answer..."
                    className="w-full rounded-xl bg-[#E1EAEB] dark:bg-[#101C25] px-4 py-2.5 text-sm outline-none"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#203746] dark:bg-[#35586A] px-4 py-2 text-xs font-medium text-[#E1EAEB] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add FAQ
                  </button>
                </form>

                <div className="space-y-2 pt-2">
                  {faqs.map((f) => (
                    <div
                      key={f.id}
                      className="flex items-start justify-between gap-4 rounded-2xl bg-[#E1EAEB] dark:bg-[#101C25] p-4"
                    >
                      <div>
                        <p className="font-medium text-sm">{f.question}</p>
                        <p className="mt-1 text-xs text-[#35586A] dark:text-[#A3BBC4]">
                          {f.answer}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleDeleteFaq(f.id)}
                        aria-label="Delete FAQ"
                        className="rounded-full p-1 text-[#35586A] dark:text-[#A3BBC4] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </PageTransition>
  );
}
