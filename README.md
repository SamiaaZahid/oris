# oris. — Multilingual AI Translation SaaS

Oris is a multi-role AI Translation SaaS web application built with Next.js (App Router, TypeScript), Tailwind CSS, Framer Motion, Lucide React, Recharts, Supabase (Auth, PostgreSQL with RLS), and the Google Gemini API (`@google/genai`).

## Features

- **5-Second Multilingual Preloader & Role Selection:** Cycles through greetings in 20 languages before revealing the Guest, Free User, Premium User, and Admin entry tiles.
- **AI Translator & Voice Studio (`/translator`):**
  - Side-by-side input/output panels with automatic RTL support (`dir="rtl"`) for Urdu, Arabic, Persian, and Hebrew.
  - Tone calibration (`Standard`, `Formal`, `Casual`, `Professional`, `Academic`).
  - Live Voice-to-Voice translation using the Web Speech API and Speech Synthesis.
  - Modes for **Translate**, **Grammar Correction**, **Rewrite**, and **Summarize**.
- **Document & Image Scan + Phrasebook (`/tools`):**
  - Multimodal OCR & translation for JPG, PNG, WEBP, PDF, and TXT files (Premium & Admin).
  - Categorized travel phrases with one-click copy and audio playback.
- **User Dashboard (`/dashboard`):** Usage progress, searchable history, favourites, profile/theme preferences, and test-mode billing records.
- **Admin Portal (`/admin`):** Role-gated analytics with Recharts, user management, plan/limit editing, test-mode payment logs, contact inbox, and FAQ/settings editor.

## Setup Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your credentials:
   ```bash
   cp .env.example .env.local
   ```
   - `GEMINI_API_KEY`: Server-side Google Gemini API key.
   - `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase project URL.
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your Supabase anon/public key.
   - `SUPABASE_SERVICE_ROLE_KEY`: Your Supabase service role key (server-side only).

3. **Initialize Supabase Database:**
   Run the SQL in `supabase/schema.sql` inside your Supabase SQL Editor to create tables, triggers, seed plans/FAQs, and Row Level Security policies.

4. **Run locally:**
   ```bash
   npm run dev
   ```

5. **Production build:**
   ```bash
   npm run build
   ```
