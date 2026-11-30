// ASHA Saathi - voice-first companion for ASHA workers (prototype).
const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const llm = require('./llm');
const kb = require('./knowledge');
const lang = require('./language');
const visit = require('./visit');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, '..', 'data', 'db.json');

app.use(express.json({ limit: '8mb' }));
app.use(express.static(path.join(__dirname, '..', 'public')));

// ---------- tiny JSON storage (mock data only) ----------
let db = { escalations: [], visits: [] };
try { db = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); } catch (e) { /* first run */ }
function save() {
  try {
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
  } catch (e) { console.warn('[db] could not save:', e.message); }
}

// Conversation state per phone/browser session.
const sessions = new Map();
function getSession(id) {
  if (!sessions.has(id)) sessions.set(id, { mode: 'idle', docContext: null, pendingVisit: null, scheme: null, step: 0 });
  return sessions.get(id);
}

const id = () => crypto.randomBytes(4).toString('hex');
const LANG_NAMES = { hi: 'Hindi', bn: 'Bengali', ta: 'Tamil', en: 'English' };

// ---------- helpers ----------
async function escalate({ sessionId, workerName, language, question, type }) {
  let summary = question;
  if (llm.isConfigured()) {
    const s = await llm.chat([
      { role: 'system', content: 'Summarise this ASHA worker question for her supervisor in one short English sentence.' },
      { role: 'user', content: question }
    ]);
    if (s) summary = s;
  }
  const item = { id: id(), sessionId, workerName: workerName || 'ASHA worker', lang: language, question, summary, type,
    createdAt: new Date().toISOString(), reply: null, repliedAt: null, delivered: false };
  db.escalations.unshift(item);
  save();
  return item;
}

async function answerQuestion(session, text, l) {
  const hits = kb.searchSections(text).slice(0, 3);

  if (llm.isConfigured()) {
    const context = [
      session.docContext ? `DOCUMENT THE WORKER IS HOLDING:\n${session.docContext}` : '',
      ...kb.DOCUMENTS.map(d => `GUIDELINE "${d.title.en}":\n${d.text}`)
    ].filter(Boolean).join('\n\n');
    const system =
      `You are ASHA Saathi, helping an ASHA health worker in India. Answer ONLY from the context below. ` +
      `Reply in ${LANG_NAMES[l]} in at most 3 short, simple sentences, the way she speaks. ` +
      `Never diagnose and never suggest medicines or doses. If the answer is not in the context, reply exactly NOT_FOUND.\n\n${context}`;
    const out = await llm.chat([{ role: 'system', content: system }, { role: 'user', content: text }]);
    if (out && !out.includes('NOT_FOUND')) {
      const title = hits[0] ? hits[0].doc.title[l] : (session.docContext ? 'document' : kb.DOCUMENTS[0].title[l]);
      return { found: true, text: out, source: title };
    }
    if (out) return { found: false };
    // AI call failed: fall through to rules
  }

  // Prefer the document she just opened, if the question fits it.
  const openDoc = session.docId ? kb.DOCUMENTS.find(d => d.id === session.docId) : null;
  if (hits.length) {
    const best = (openDoc && hits.find(h => h.doc.id === openDoc.id)) || hits[0];
    return { found: true, text: best.section.answer[l] || best.section.answer.en, source: best.doc.title[l] };
  }
  // "What does this say?" about the open document: explain it again.
  if (openDoc) return { found: true, text: sampleSummary(openDoc, l), source: openDoc.title[l] };
  return { found: false };
}

function sampleSummary(doc, l) {
  return doc.sections.slice(0, 3).map((s, i) => `${i + 1}. ${s.answer[l] || s.answer.en}`).join(' ');
}

// ---------- API ----------
app.get('/api/status', (req, res) => {
  res.json({
    aiConfigured: llm.isConfigured(),
    model: llm.isConfigured() ? llm.MODEL : null,
    languages: lang.LANGS,
    phrases: lang.PHRASES,
    samples: kb.DOCUMENTS.map(d => ({ id: d.id, title: d.title }))
  });
});

// Main voice conversation endpoint: one spoken sentence in, one spoken reply out.
app.post('/api/talk', async (req, res) => {
  const { sessionId, workerName, text } = req.body || {};
  const l = lang.LANGS[req.body.lang] ? req.body.lang : 'hi';
  if (!sessionId || !text || !text.trim()) return res.status(400).json({ error: 'sessionId and text are required' });
  const s = getSession(sessionId);
  const out = { reply: '', mode: s.mode, danger: false, escalated: false, data: null };

  // 1. Danger signs always come first.
  const danger = lang.findDangerSigns(text);
  if (danger.length) {
    out.danger = true;
    out.escalated = true;
    await escalate({ sessionId, workerName, language: l, question: text, type: 'danger' });
    out.reply = lang.t('danger', l) + ' ';
  }

  const intent = lang.detectIntent(text);
  const talk = lang.smallTalk(text);           // 'greet' | 'done' | 'yes' | null
  const cancel = lang.hasAny(text, lang.INTENTS.cancel);
  const inVisit = s.mode === 'visit-narrate' || s.mode === 'visit-confirm';
  const inScheme = s.mode === 'scheme-pick' || s.mode === 'scheme-steps';

  // 2. Continue whatever flow she is in.
  if (inVisit && (cancel || (s.mode === 'visit-narrate' && talk === 'done'))) {
    s.mode = 'idle';
    s.pendingVisit = null;
    out.reply += lang.t('visitCancelled', l) + ' ' + lang.t('more', l);
  } else if (s.mode === 'visit-narrate') {
    s.pendingVisit = await visit.extractVisit(text, l);
    s.pendingVisit.raw = text;
    s.mode = 'visit-confirm';
    out.reply += lang.t('visitConfirm', l, { summary: visit.summarise(s.pendingVisit) });
    out.data = s.pendingVisit;
  } else if (s.mode === 'visit-confirm') {
    if (lang.hasWord(text, lang.INTENTS.yes)) {
      const entry = { id: id(), workerName, sessionId, ...s.pendingVisit, savedAt: new Date().toISOString() };
      db.visits.unshift(entry);
      save();
      s.mode = 'idle';
      s.pendingVisit = null;
      out.reply += lang.t('visitSaved', l) + ' ' + lang.t('more', l);
      out.data = entry;
    } else if (lang.hasWord(text, lang.INTENTS.no)) {
      s.mode = 'visit-narrate';
      out.reply += lang.t('visitRetry', l);
    } else {
      // Treat anything else as a corrected narration.
      s.pendingVisit = await visit.extractVisit(text, l);
      s.pendingVisit.raw = text;
      out.reply += lang.t('visitConfirm', l, { summary: visit.summarise(s.pendingVisit) });
      out.data = s.pendingVisit;
    }
  } else if (inScheme && (cancel || talk === 'done')) {
    s.mode = 'idle';
    out.reply += lang.t('guideStopped', l);
  } else if (s.mode === 'scheme-pick' || (intent === 'scheme' && s.mode !== 'scheme-steps')) {
    const guide = kb.findScheme(text, { allowOrdinal: s.mode === 'scheme-pick' });
    if (guide) {
      s.scheme = guide.id;
      s.step = 0;
      s.mode = 'scheme-steps';
      out.reply += guide.steps[l][0] + ' ' + lang.t('schemeNext', l);
    } else {
      s.mode = 'scheme-pick';
      const list = kb.SCHEME_GUIDES
        .map((g, i) => `${i + 1}. ${kb.DOCUMENTS.find(d => d.id === g.id).title[l]}`)
        .join(', ');
      out.reply += lang.t('schemeList', l, { list });
    }
  } else if (s.mode === 'scheme-steps' && (intent === 'next' || talk === 'yes')) {
    const guide = kb.SCHEME_GUIDES.find(g => g.id === s.scheme);
    s.step += 1;
    if (s.step < guide.steps[l].length) {
      out.reply += guide.steps[l][s.step] + (s.step < guide.steps[l].length - 1 ? ' ' + lang.t('schemeNext', l) : '');
    } else {
      s.mode = 'idle';
      out.reply += lang.t('schemeDone', l) + ' ' + lang.t('more', l);
    }
  } else if (intent === 'visit') {
    // "Visit likho, Sunita Devi, ..." in one breath: extract straight away.
    const rest = text
      .replace(/^.*?(log visit|visit|विज़िट|विजिट|ভিজিট|வருகை)\s*(likho|karo|लिखो|करो|লেখো|লিখুন|எழுது)?\s*[,।]?/i, '')
      .trim();
    if (rest.split(/\s+/).length >= 3) {
      s.pendingVisit = await visit.extractVisit(rest, l);
      s.pendingVisit.raw = rest;
      s.mode = 'visit-confirm';
      out.reply += lang.t('visitConfirm', l, { summary: visit.summarise(s.pendingVisit) });
      out.data = s.pendingVisit;
    } else {
      s.mode = 'visit-narrate';
      out.reply += lang.t('visitStart', l);
    }
  } else if (talk && !out.danger) {
    // 3. Not a question: hello / yes / no-thanks.
    s.mode = 'idle';
    out.reply += talk === 'greet' ? lang.t('welcome', l) : talk === 'yes' ? lang.t('askAway', l) : lang.t('goodbye', l);
  } else if (!out.danger) {
    // 4. A normal question.
    if (s.mode === 'scheme-steps') s.mode = 'idle';
    const ans = await answerQuestion(s, text, l);
    if (ans.found) {
      out.reply += `${ans.text} ${lang.t('source', l, { title: ans.source })} ${lang.t('more', l)}`;
      out.source = ans.source;
    } else {
      await escalate({ sessionId, workerName, language: l, question: text, type: 'question' });
      out.escalated = true;
      out.reply += lang.t('dontKnow', l);
    }
  }

  out.mode = s.mode;
  res.json(out);
});

// Read a document: either a photo (needs AI key) or one of the sample circulars.
app.post('/api/read-doc', async (req, res) => {
  const { sessionId, image, sampleId } = req.body || {};
  const l = lang.LANGS[req.body.lang] ? req.body.lang : 'hi';
  if (!sessionId) return res.status(400).json({ error: 'sessionId is required' });
  const s = getSession(sessionId);

  let text = null;
  let sampleDoc = null;
  if (sampleId) {
    sampleDoc = kb.DOCUMENTS.find(d => d.id === sampleId);
    if (!sampleDoc) return res.status(404).json({ error: 'sample not found' });
    text = sampleDoc.text;
  } else if (image) {
    if (!llm.isConfigured()) return res.json({ keyNotSet: true, reply: lang.t('keyNotSet', l) });
    text = await llm.readImage(image);
    if (!text || text.includes('UNREADABLE')) return res.json({ blurry: true, reply: lang.t('blurry', l) });
  } else {
    return res.status(400).json({ error: 'image or sampleId is required' });
  }

  s.docContext = text;
  s.docId = sampleDoc ? sampleDoc.id : null;
  let summary = null;
  if (llm.isConfigured()) {
    summary = await llm.chat([
      { role: 'system', content: `Explain this document to an ASHA worker in ${LANG_NAMES[l]} in exactly 3 short numbered points: 1) what it is, 2) what she must do, 3) by when. Simple words only. Never give medical advice beyond the document.` },
      { role: 'user', content: text }
    ]);
  }
  if (!summary && sampleDoc) summary = sampleSummary(sampleDoc, l);
  if (!summary) summary = text.slice(0, 300);
  res.json({ reply: `${lang.t('docSummaryIntro', l)} ${summary} ${lang.t('more', l)}`, title: sampleDoc ? sampleDoc.title[l] : null });
});

// Supervisor replies waiting for this worker (polled by the phone).
app.get('/api/messages', (req, res) => {
  const { sessionId } = req.query;
  const ready = db.escalations.filter(e => e.sessionId === sessionId && e.reply && !e.delivered);
  ready.forEach(e => { e.delivered = true; });
  if (ready.length) save();
  res.json(ready.map(e => ({ id: e.id, question: e.question, reply: e.reply, lang: e.lang })));
});

app.get('/api/escalations', (req, res) => res.json(db.escalations));
app.get('/api/visits', (req, res) => res.json(db.visits));

app.post('/api/escalations/:id/reply', (req, res) => {
  const item = db.escalations.find(e => e.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'not found' });
  const reply = (req.body.reply || '').trim();
  if (!reply) return res.status(400).json({ error: 'reply is required' });
  item.reply = reply;
  item.repliedAt = new Date().toISOString();
  item.delivered = false;
  save();
  res.json(item);
});

app.listen(PORT, () => {
  console.log(`ASHA Saathi running on http://localhost:${PORT}`);
  console.log(llm.isConfigured() ? `AI enabled (${llm.MODEL})` : 'AI key not set - running with built-in rules and sample guidelines');
});
