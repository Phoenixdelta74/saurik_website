import { randomUUID } from 'node:crypto';
import { publicAnswer } from './_lib/publicFaq.js';
import {
  CHAT_SYSTEM_PROMPT,
  TRACK_CHAT_SYSTEM_PROMPT,
  ARTHOS_CHAT_SYSTEM_PROMPT,
  USE_CASES_CHAT_SYSTEM_PROMPT,
  AI_CHATBOT_CHAT_SYSTEM_PROMPT,
} from '../src/data/chatContext.js';
import { getChatReply, ProviderConfigError } from './_lib/llmProviders.js';
import { guardRequest } from './_lib/requestGuard.js';
import { getSupabaseConfig, insertSupabaseRow } from './_lib/supabaseStore.js';

const MAX_HISTORY_MESSAGES = 20;
const ALLOWED_SOURCES = ['text', 'voice'];
const ALLOWED_LANGS = ['en-IN', 'hi-IN', 'bn-IN', 'as-IN', 'gu-IN', 'ta-IN', 'te-IN'];
const ALLOWED_MODES = new Set(['track', 'arthos', 'use-cases', 'ai-chatbot']);
const UUID_REGEX = /^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i;
const ALLOWED_PAGES = new Set([
  '/', '/about', '/software', '/hardware', '/ai-chatbot', '/track', '/arthos', '/contact',
  '/privacy', '/terms', '/refund-policy', '/use-cases',
  '/use-cases/fmcg-demand-planning', '/use-cases/manufacturing-demand-planning', '/use-cases/apparel-demand-planning',
  '/services/cctv-installation', '/services/custom-software', '/services/website-development',
]);

const isValidMessage = (message) =>
  message &&
  (message.role === 'user' || message.role === 'assistant') &&
  typeof message.content === 'string' &&
  message.content.trim().length > 0 &&
  message.content.length <= 2000;

function normalizePage(page) {
  if (typeof page !== 'string') return 'other';
  const clean = page.replace(/\/$/, '') || '/';
  return ALLOWED_PAGES.has(clean) ? clean : 'other';
}

async function logChatTurn({ sessionId, mode, page, source, lang, messages, reply, replySource }) {
  if (!getSupabaseConfig()) return;
  const userMessages = messages.filter((m) => m.role === 'user');
  const latestUser = userMessages.at(-1)?.content?.trim();
  if (!latestUser) return;

  try {
    await insertSupabaseRow(
      'website_chat_logs',
      {
        id: randomUUID(),
        session_id: sessionId || null,
        page_mode: ALLOWED_MODES.has(mode) ? mode : 'general',
        source_page: normalizePage(page),
        source,
        lang: lang || null,
        turn_index: userMessages.length,
        user_message: latestUser.slice(0, 2000),
        assistant_reply: String(reply).slice(0, 4000),
        reply_source: replySource,
      },
      { timeoutMs: 2500 }
    );
  } catch (err) {
    // Logging failure must never break visitor chat responses.
    console.warn('Chat log insert skipped:', err?.message || 'unknown error');
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  if (!guardRequest(req, res, { name: 'chat', limit: 20 })) return undefined;

  const { messages, mode, source = 'text', lang, sessionId, page } = req.body || {};

  if (
    !Array.isArray(messages) ||
    messages.length === 0 ||
    messages.length > 50 ||
    !messages.every(isValidMessage) ||
    !ALLOWED_SOURCES.includes(source) ||
    (lang !== undefined && !ALLOWED_LANGS.includes(lang)) ||
    (sessionId !== undefined && !UUID_REGEX.test(sessionId))
  ) {
    return res.status(400).json({ error: 'Invalid request.' });
  }

  try {
    const faq = publicAnswer(messages, mode, lang);
    if (faq) {
      await logChatTurn({ sessionId, mode, page, source, lang, messages, reply: faq, replySource: 'faq' });
      return res.status(200).json({ reply: faq });
    }

    let systemPrompt = CHAT_SYSTEM_PROMPT;
    if (mode === 'track') {
      systemPrompt = TRACK_CHAT_SYSTEM_PROMPT;
    } else if (mode === 'arthos') {
      systemPrompt = ARTHOS_CHAT_SYSTEM_PROMPT;
    } else if (mode === 'use-cases') {
      systemPrompt = USE_CASES_CHAT_SYSTEM_PROMPT;
    } else if (mode === 'ai-chatbot') {
      systemPrompt = AI_CHATBOT_CHAT_SYSTEM_PROMPT;
    }

    const reply = await getChatReply(
      systemPrompt,
      messages.slice(-MAX_HISTORY_MESSAGES).map((m) => ({ role: m.role, content: m.content })),
      { source, lang }
    );

    if (!reply) {
      return res.status(502).json({ error: 'Chat assistant did not return a response.' });
    }

    await logChatTurn({ sessionId, mode, page, source, lang, messages, reply, replySource: 'llm' });
    return res.status(200).json({ reply });
  } catch (error) {
    if (error instanceof ProviderConfigError) {
      console.error('Chat assistant configuration error:', error.message);
      return res.status(503).json({ error: 'Chat assistant is not configured.' });
    }

    console.error('Chat assistant error:', error);
    return res.status(502).json({ error: 'Chat assistant is temporarily unavailable.' });
  }
}
