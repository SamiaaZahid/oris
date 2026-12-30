-- Oris AI Translation SaaS - PostgreSQL Schema & Row Level Security (RLS)
-- Run this in your Supabase SQL Editor.

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. PLANS
create table if not exists public.plans (
  id text primary key, -- 'guest', 'free', 'premium'
  name text not null,
  daily_limit integer not null default 10,
  max_chars integer not null default 1500,
  can_upload_files boolean not null default false,
  price_monthly numeric(10, 2) not null default 0,
  updated_at timestamptz not null default now()
);

insert into public.plans (id, name, daily_limit, max_chars, can_upload_files, price_monthly)
values
  ('guest', 'Guest', 5, 1000, false, 0.00),
  ('free', 'Free', 25, 2500, false, 0.00),
  ('premium', 'Premium', 500, 12000, true, 19.00)
on conflict (id) do nothing;

-- 2. PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text not null default '',
  role text not null default 'user' check (role in ('user', 'premium', 'admin')),
  is_blocked boolean not null default false,
  default_lang text not null default 'es',
  default_tone text not null default 'Standard',
  theme text not null default 'light' check (theme in ('light', 'dark')),
  created_at timestamptz not null default now()
);

-- Trigger to auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    'user'
  )
  on conflict (id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Helper function to check admin role without RLS recursion
create or replace function public.is_admin()
returns boolean as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$ language sql security definer stable;

-- 3. TRANSLATIONS
create table if not exists public.translations (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade,
  source_lang text not null default 'auto',
  target_lang text not null,
  tone text not null default 'Standard',
  mode text not null default 'translate' check (mode in ('translate', 'grammar', 'rewrite', 'summarize', 'file')),
  input_text text not null,
  output_text text not null,
  is_favorite boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_translations_user_created on public.translations(user_id, created_at desc);

-- 4. PAYMENTS (Test Mode Only)
create table if not exists public.payments (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan_id text not null references public.plans(id),
  amount numeric(10, 2) not null,
  currency text not null default 'USD',
  status text not null default 'succeeded',
  mode text not null default 'test' check (mode = 'test'),
  created_at timestamptz not null default now()
);

-- 5. MESSAGES (Contact & Feedback)
create table if not exists public.messages (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  email text not null,
  subject text not null,
  body text not null,
  type text not null default 'contact' check (type in ('contact', 'feedback')),
  created_at timestamptz not null default now()
);

-- 6. FAQS
create table if not exists public.faqs (
  id uuid primary key default uuid_generate_v4(),
  question text not null,
  answer text not null,
  sort_order integer not null default 0,
  is_published boolean not null default true
);

insert into public.faqs (question, answer, sort_order, is_published)
values
  ('How accurate are Oris translations?', 'Oris uses Google Gemini models with tone and context calibration to deliver natural, accurate translations across 30+ languages, including full right-to-left script support.', 1, true),
  ('What is included in the Guest tier?', 'Guests can run instant text and voice translations with a daily quota without creating an account. History saving and document scanning require a registered account.', 2, true),
  ('How does Document and Image Scan Translation work?', 'Premium and Admin accounts can upload JPG, PNG, WEBP, PDF, or TXT files. Oris extracts the source text server-side and translates it while preserving structure.', 3, true),
  ('Is billing live or in test mode?', 'All plan upgrades and subscription checkouts currently operate strictly in test mode so you can evaluate Premium features without real charges.', 4, true)
on conflict do nothing;

-- 7. SITE SETTINGS
create table if not exists public.site_settings (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

insert into public.site_settings (key, value)
values
  ('site_tagline', 'Precision multilingual translation, voice, and document intelligence.'),
  ('announcement_banner', ''),
  ('maintenance_mode', 'false'),
  ('about_copy', 'Oris was built for teams, travelers, and researchers who need fast, context-aware translation without visual clutter.')
on conflict (key) do nothing;

-- 8. ERROR LOGS
create table if not exists public.error_logs (
  id uuid primary key default uuid_generate_v4(),
  route text not null,
  message text not null,
  created_at timestamptz not null default now()
);

-- ==========================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================

alter table public.plans enable row level security;
alter table public.profiles enable row level security;
alter table public.translations enable row level security;
alter table public.payments enable row level security;
alter table public.messages enable row level security;
alter table public.faqs enable row level security;
alter table public.site_settings enable row level security;
alter table public.error_logs enable row level security;

-- PLANS: readable by everyone, writable by admin
create policy "Plans are publicly readable" on public.plans for select using (true);
create policy "Admins manage plans" on public.plans for all using (public.is_admin());

-- PROFILES: users read/update own profile (excluding role escalation), admins manage all
create policy "Users view own profile" on public.profiles for select using (auth.uid() = id or public.is_admin());
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id)
  with check (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()));
create policy "Admins manage profiles" on public.profiles for all using (public.is_admin());

-- TRANSLATIONS: users manage their own translations, admins view all
create policy "Users view own translations" on public.translations for select using (auth.uid() = user_id or public.is_admin());
create policy "Users insert own translations" on public.translations for insert with check (auth.uid() = user_id);
create policy "Users update own translations" on public.translations for update using (auth.uid() = user_id);
create policy "Users delete own translations" on public.translations for delete using (auth.uid() = user_id or public.is_admin());

-- PAYMENTS: users view own payments, admins manage all
create policy "Users view own payments" on public.payments for select using (auth.uid() = user_id or public.is_admin());
create policy "Admins manage payments" on public.payments for all using (public.is_admin());

-- MESSAGES: anyone can insert contact/feedback, admins can read/delete
create policy "Anyone can submit messages" on public.messages for insert with check (true);
create policy "Admins read messages" on public.messages for select using (public.is_admin());
create policy "Admins delete messages" on public.messages for delete using (public.is_admin());

-- FAQS: published FAQs readable by everyone, admins manage all
create policy "Published FAQs are public" on public.faqs for select using (is_published = true or public.is_admin());
create policy "Admins manage FAQs" on public.faqs for all using (public.is_admin());

-- SITE SETTINGS: readable by everyone, admins manage all
create policy "Site settings are public" on public.site_settings for select using (true);
create policy "Admins manage site settings" on public.site_settings for all using (public.is_admin());

-- ERROR LOGS: admins only
create policy "Admins read error logs" on public.error_logs for select using (public.is_admin());
create policy "Admins manage error logs" on public.error_logs for all using (public.is_admin());
