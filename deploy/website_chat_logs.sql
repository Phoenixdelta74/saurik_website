-- Chat conversation & analytics log table for the SAURIK IT website assistant (api/chat.js).
-- Run this in Supabase SQL Editor alongside deploy/website_callbacks.sql.

create table if not exists public.website_chat_logs (
  id uuid primary key,
  created_at timestamptz not null default now(),
  session_id uuid,
  page_mode text not null default 'general',
  source_page text not null default 'other',
  source text not null check (source in ('text', 'voice')),
  lang text,
  turn_index integer not null default 1,
  user_message text not null,
  assistant_reply text not null,
  reply_source text not null check (reply_source in ('faq', 'llm'))
);

create index if not exists idx_website_chat_logs_created_at
  on public.website_chat_logs (created_at desc);

create index if not exists idx_website_chat_logs_session_id
  on public.website_chat_logs (session_id);

alter table public.website_chat_logs enable row level security;
revoke all on public.website_chat_logs from public, anon, authenticated;
grant insert, select on public.website_chat_logs to service_role;

-- Daily chat analytics summary (unique sessions, total questions, text vs voice).
create or replace view public.website_chat_daily_stats as
select
  date_trunc('day', created_at)::date as day,
  count(distinct session_id) as unique_chat_sessions,
  count(*) as total_questions,
  count(*) filter (where source = 'text') as text_questions,
  count(*) filter (where source = 'voice') as voice_questions,
  count(*) filter (where reply_source = 'faq') as faq_answers,
  count(*) filter (where reply_source = 'llm') as llm_answers
from public.website_chat_logs
group by 1
order by 1 desc;
