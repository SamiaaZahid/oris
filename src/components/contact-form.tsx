"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { PageTransition } from "@/components/page-transition";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [type, setType] = useState<"contact" | "feedback">("contact");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, subject, body, type }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Could not send message.");
      }

      setSent(true);
      setName("");
      setEmail("");
      setSubject("");
      setBody("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send message.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition className="mx-auto w-full max-w-3xl px-4 pt-10 pb-12">
      <div className="mb-8 space-y-2">
        <p className="font-mono text-xs uppercase tracking-wider text-[#63899A]">
          Support &amp; Feedback
        </p>
        <h1 className="font-serif text-4xl text-[#101C25] dark:text-[#E1EAEB]">
          Get in touch
        </h1>
        <p className="text-sm text-[#35586A] dark:text-[#A3BBC4]">
          Questions, partnership inquiries, or product feedback go directly to the Oris admin inbox.
        </p>
      </div>

      {sent ? (
        <div className="rounded-3xl bg-white dark:bg-[#203746] p-8 text-center space-y-4">
          <CheckCircle2 className="mx-auto h-9 w-9 text-[#63899A]" />
          <h2 className="font-serif text-2xl text-[#101C25] dark:text-[#E1EAEB]">
            Message received
          </h2>
          <p className="text-sm text-[#35586A] dark:text-[#A3BBC4]">
            Thank you for reaching out. Our team will review your note shortly.
          </p>
          <button
            type="button"
            onClick={() => setSent(false)}
            className="rounded-full bg-[#203746] dark:bg-[#35586A] px-5 py-2 text-sm font-medium text-[#E1EAEB] cursor-pointer"
          >
            Send another message
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl bg-white dark:bg-[#203746] p-6 sm:p-8 space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="font-mono text-xs text-[#35586A] dark:text-[#A3BBC4]">
                Name
              </label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl bg-[#E1EAEB] dark:bg-[#101C25] px-4 py-2.5 text-sm outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-xs text-[#35586A] dark:text-[#A3BBC4]">
                Email
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl bg-[#E1EAEB] dark:bg-[#101C25] px-4 py-2.5 text-sm outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="font-mono text-xs text-[#35586A] dark:text-[#A3BBC4]">
                Category
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as "contact" | "feedback")}
                className="w-full rounded-xl bg-[#E1EAEB] dark:bg-[#101C25] px-4 py-2.5 text-sm outline-none"
              >
                <option value="contact">General Contact</option>
                <option value="feedback">Product Feedback</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="font-mono text-xs text-[#35586A] dark:text-[#A3BBC4]">
                Subject
              </label>
              <input
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="How can we help?"
                className="w-full rounded-xl bg-[#E1EAEB] dark:bg-[#101C25] px-4 py-2.5 text-sm outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="font-mono text-xs text-[#35586A] dark:text-[#A3BBC4]">
              Message
            </label>
            <textarea
              required
              rows={5}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write your message..."
              className="w-full resize-none rounded-2xl bg-[#E1EAEB] dark:bg-[#101C25] p-4 text-sm outline-none"
            />
          </div>

          {error && (
            <div className="rounded-xl bg-[#203746] dark:bg-[#101C25] px-4 py-2.5 text-xs text-[#E1EAEB]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-full bg-[#203746] dark:bg-[#35586A] px-6 py-2.5 text-sm font-medium text-[#E1EAEB] hover:bg-[#35586A] dark:hover:bg-[#63899A] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Send Message
              </>
            )}
          </button>
        </form>
      )}
    </PageTransition>
  );
}
