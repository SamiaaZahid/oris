# Oris

[![License: MIT](https://img.shields.io/badge/License-MIT-35586A.svg)](LICENSE)
[![Framework: Next.js 15](https://img.shields.io/badge/Framework-Next.js%2015-101C25.svg)](https://nextjs.org/)
[![Language: TypeScript](https://img.shields.io/badge/Language-TypeScript-203746.svg)](https://www.typescriptlang.org/)
[![Database: Supabase](https://img.shields.io/badge/Database-Supabase-35586A.svg)](https://supabase.com/)
[![AI: Gemini API](https://img.shields.io/badge/AI-Gemini%20API-63899A.svg)](https://ai.google.dev/)
[![Live Demo: Vercel](https://img.shields.io/badge/Live%20Demo-Vercel-101C25.svg)](#)

**Oris** is a multi-role AI translation, live voice-to-voice dialogue, and multimodal document scanning workspace built with Next.js App Router, Supabase, and the Google Gemini API.

Live Demo: `https://oris-demo.vercel.app` (placeholder, update once deployed)

> Note: All AI translation, grammar, rewrite, summarization, and document OCR requests run server-side through the Google Gemini API (`GEMINI_API_KEY`). Subscription upgrades and checkout flows operate strictly in test mode without processing real charges.

## Why Oris exists

Most translation tools treat text, voice, and document workflows as separate utilities wrapped in noisy interfaces. Oris unifies them into a single monochromatic workspace with role-based access, automatic right-to-left (RTL) script rendering, and persistent translation history backed by PostgreSQL Row Level Security.

## Core Features

- **5-Second Multilingual Entry & Role Selection:** Cycles through greetings in 20 languages before routing visitors to Guest, Free User, Premium User, or Admin workflows.
- **AI Translator & Voice Studio (`/translator`):**
  - Side-by-side input and output panels with automatic `dir="rtl"` support for Urdu, Arabic, Persian, and Hebrew.
  - Tone calibration across `Standard`, `Formal`, `Casual`, `Professional`, and `Academic`.
  - Live voice-to-voice translation powered by the Web Speech API and Speech Synthesis.
  - Dedicated modes for **Translate**, **Grammar Correction**, **Rewrite**, and **Summarize**.
- **Document & Image Scan + Phrasebook (`/tools`):**
  - Multimodal OCR and translation for JPG, PNG, WEBP, PDF, and TXT files (gated to Premium and Admin roles).
  - Categorized travel phrasebook (`Airport`, `Hotel`, `Food`, `Emergency`, `Directions`) with one-click copy and audio playback.
- **User Portal (`/dashboard`):** Daily usage progress bar, searchable translation history, favourites, profile/theme preferences, and test-mode billing records.
- **Admin Portal (`/admin`):** Role-gated analytics with Recharts, user role/block management, plan limit configuration, test-mode payment logs, contact inbox, and FAQ/settings management.
- **Light & Dark Themes:** Monochromatic steel-blue tonal system persisted in `localStorage`.

## User Roles & Limits

| Role | Access | Daily Limit | Max Characters | Document Scan | History Saved |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Guest** | Instant `/translator` | 5 / day (cookie) | 1,000 | No | No |
| **Free User (`user`)** | `/dashboard` + `/translator` | 25 / day | 2,500 | No | Yes |
| **Premium User (`premium`)** | Full workspace + `/tools` | 500 / day | 12,000 | Yes | Yes |
| **Admin (`admin`)** | Full platform + `/admin` | 500 / day | 12,000 | Yes | Yes |

## Tech Stack

- **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS, Framer Motion, Lucide React, Recharts
- **AI Engine:** Google Gemini API (`@google/genai`) via server-side Route Handlers
- **Database & Auth:** Supabase (Auth, PostgreSQL with Row Level Security)
- **Validation & Security:** Zod input validation, IP rate limiting, and structured error logging (`error_logs`)

## Local Setup

1. **Clone the repository and install dependencies:**
   ```bash
   git clone https://github.com/SamiaaZahid/oris.git
   cd oris
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and add your keys:
   ```bash
   cp .env.example .env.local
   ```
   Required variables:
   - `GEMINI_API_KEY`: Server-side Google Gemini API key
   - `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your Supabase anon/public key
   - `SUPABASE_SERVICE_ROLE_KEY`: Your Supabase service role key (server-side only)

3. **Set up Supabase schema:**
   Run the SQL in `supabase/schema.sql` inside your Supabase SQL Editor to create all tables, triggers, default plans, FAQs, and RLS policies.

4. **Run the development server:**
   ```bash
   npm run dev
   ```

5. **Verify production build:**
   ```bash
   npm run lint
   npm run build
   ```

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE) for details.
