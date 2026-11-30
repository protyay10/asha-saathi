// ASHA Saathi - phone screen logic.
// Speech in: browser Web Speech API (free, no key). Speech out: browser speechSynthesis.
(() => {
  const $ = sel => document.querySelector(sel);
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem('asha.' + k)) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('asha.' + k, JSON.stringify(v)); } catch (e) { /* storage blocked */ } }
  };

  const UI = {
    hi: { visitBtn: 'विज़िट लिखो', schemeBtn: 'योजना समझाओ', docBtn: 'कागज़ पढ़ो', tap: 'बोलने के लिए दबाइए', listening: 'सुन रही हूँ…', thinking: 'सोच रही हूँ…', visitSay: 'विज़िट लिखो', schemeSay: 'योजना समझाओ' },
    bn: { visitBtn: 'ভিজিট লেখো', schemeBtn: 'প্রকল্প বোঝাও', docBtn: 'কাগজ পড়ো', tap: 'বলতে টিপুন', listening: 'শুনছি…', thinking: 'ভাবছি…', visitSay: 'ভিজিট লেখো', schemeSay: 'প্রকল্প বোঝাও' },
    ta: { visitBtn: 'வருகை எழுது', schemeBtn: 'திட்டம் விளக்கு', docBtn: 'ஆவணம் படி', tap: 'பேச அழுத்தவும்', listening: 'கேட்கிறேன்…', thinking: 'யோசிக்கிறேன்…', visitSay: 'வருகை எழுது', schemeSay: 'திட்டம் விளக்கு' },
    en: { visitBtn: 'Log visit', schemeBtn: 'Explain scheme', docBtn: 'Read document', tap: 'Tap to speak', listening: 'Listening…', thinking: 'Thinking…', visitSay: 'log visit', schemeSay: 'explain scheme' }
  };

  let status = null;               // from /api/status
  let lang = store.get('lang', null);
  let name = store.get('name', '');
  const sessionId = store.get('session', null) || (() => { const s = 'w-' + Math.random().toString(36).slice(2, 10); store.set('session', s); return s; })();
  let pendingLowConfidence = null; // text we were not sure we heard right
  const queue = store.get('queue', []); // offline queue

  const phrase = (key, vars = {}) => {
    let s = (status.phrases[key] || {})[lang] || (status.phrases[key] || {}).en || key;
    Object.entries(vars).forEach(([k, v]) => { s = s.replace(`{${k}}`, v); });
    return s;
  };

  // ---------- speaking ----------
  // Voices load asynchronously in Chrome, so keep the list fresh.
  let voices = [];
  const noVoiceWarned = {};
  function loadVoices() { if ('speechSynthesis' in window) voices = speechSynthesis.getVoices(); }
  loadVoices();
  if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = loadVoices;

  function voiceFor(l) {
    const code = status.languages[l].speech.toLowerCase();
    const norm = v => v.lang.replace('_', '-').toLowerCase();
    return voices.find(v => norm(v) === code) || voices.find(v => norm(v).startsWith(l + '-') || norm(v) === l) || null;
  }

  function speak(text) {
    if (!('speechSynthesis' in window) || !text) return;
    loadVoices();
    const voice = voiceFor(lang);
    if (!voice) {
      // Never let a wrong-language voice read this script; show text instead.
      if (voices.length && !noVoiceWarned[lang]) {
        noVoiceWarned[lang] = true;
        const name = status.languages[lang].name;
        addMsg(`🔇 This device has no ${name} voice, so replies are shown as text. Android phones with Google speech services usually read ${name} aloud. Listening (mic) still works.`, 'note');
      }
      return;
    }
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = 0.9; // slow and clear
    speechSynthesis.speak(u);
  }

  // ---------- chat log ----------
  function addMsg(text, who, opts = {}) {
    const div = document.createElement('div');
    div.className = `msg ${who}` + (opts.danger ? ' danger' : '') + (opts.sup ? ' sup' : '');
    div.textContent = text;
    if (who === 'bot') {
      const play = document.createElement('button');
      play.className = 'play';
      play.textContent = '🔊';
      play.title = 'Play again';
      play.onclick = () => speak(text);
      div.appendChild(play);
    }
    if (opts.meta) {
      const m = document.createElement('span');
      m.className = 'meta';
      m.textContent = opts.meta;
      div.appendChild(m);
    }
    $('#chat').appendChild(div);
    div.scrollIntoView({ behavior: 'smooth' });
  }

  function botSay(text, opts) { addMsg(text, 'bot', opts); speak(text); }

  // ---------- server calls (with offline queue) ----------
  async function post(url, body) {
    const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  }

  async function send(text) {
    addMsg(text, 'me');
    $('#micHint').textContent = UI[lang].thinking;
    const body = { sessionId, workerName: name, lang, text };
    if (!navigator.onLine) {
      queue.push(body); store.set('queue', queue);
      botSay(phrase('offline'));
      $('#micHint').textContent = UI[lang].tap;
      return;
    }
    try {
      const out = await post('/api/talk', body);
      let meta = '';
      if (out.escalated) meta = '↗ Sent to supervisor';
      if (out.data && out.data.name) meta = (meta ? meta + ' · ' : '') + `${out.data.visitType}${out.data.source === 'ai' ? ' · AI' : ''}`;
      botSay(out.reply, { danger: out.danger, meta });
    } catch (e) {
      queue.push(body); store.set('queue', queue);
      botSay(phrase('offline'));
    }
    $('#micHint').textContent = UI[lang].tap;
  }

  async function flushQueue() {
    while (queue.length && navigator.onLine) {
      const body = queue[0];
      try {
        const out = await post('/api/talk', body);
        queue.shift(); store.set('queue', queue);
        botSay(out.reply, { danger: out.danger, meta: 'Sent after reconnecting' });
      } catch (e) { break; }
    }
  }
  window.addEventListener('online', flushQueue);

  // ---------- listening ----------
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null;
  let listening = false;
  let silenceTimer = null;
  let heardSomething = false;

  function stopListening() {
    clearTimeout(silenceTimer);
    listening = false;
    $('#micBtn').classList.remove('listening');
    $('#micHint').textContent = UI[lang].tap;
    if (rec) try { rec.stop(); } catch (e) { /* already stopped */ }
  }

  function handleHeard(text, confidence) {
    // If we already asked "did you mean...?", treat this as her yes/no.
    if (pendingLowConfidence) {
      const t = text.toLowerCase();
      const yes = ['haan', 'han', 'हाँ', 'हां', 'yes', 'হ্যাঁ', 'ஆம்', 'சரி', 'ঠিক', 'सही'].some(w => t.includes(w));
      const said = pendingLowConfidence;
      pendingLowConfidence = null;
      if (yes) return send(said);
      return botSay(phrase('notClear'));
    }
    // Chrome reports 0 when it does not know; only act on a real low score.
    if (confidence > 0 && confidence < 0.45) {
      addMsg(text, 'me', { meta: 'not sure I heard this right' });
      pendingLowConfidence = text;
      return botSay(phrase('confirmMeaning', { text }));
    }
    send(text);
  }

  function startListening() {
    if (!SR) {
      botSay('This browser cannot listen. Please use Chrome on Android or desktop, or type below.');
      return;
    }
    speechSynthesis.cancel();
    rec = new SR();
    rec.lang = status.languages[lang].speech;
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    heardSomething = false;
    rec.onresult = e => {
      heardSomething = true;
      const r = e.results[0][0];
      stopListening();
      if (!r.transcript.trim()) return botSay(phrase('notClear'));
      handleHeard(r.transcript.trim(), r.confidence);
    };
    rec.onerror = e => {
      stopListening();
      if (e.error === 'no-speech') botSay(phrase('silence'));
      else if (e.error === 'network') botSay(phrase('offline'));
      else if (e.error === 'not-allowed') botSay('Please allow microphone access, or type below.');
      else if (e.error === 'language-not-supported') addMsg(`Speech recognition for ${status.languages[lang].name} is not available in this browser. Please type below.`, 'note');
      else botSay(phrase('notClear'));
    };
    rec.onend = () => { if (listening && !heardSomething) stopListening(); };
    rec.start();
    listening = true;
    $('#micBtn').classList.add('listening');
    $('#micHint').textContent = UI[lang].listening;
    // Stop after 8 seconds of silence.
    silenceTimer = setTimeout(() => { if (!heardSomething) { stopListening(); botSay(phrase('silence')); } }, 8000);
  }

  $('#micBtn').onclick = () => (listening ? stopListening() : startListening());
  $('#typeForm').onsubmit = e => {
    e.preventDefault();
    const v = $('#typeInput').value.trim();
    if (v) { $('#typeInput').value = ''; send(v); }
  };
  document.querySelectorAll('[data-say]').forEach(b => {
    b.onclick = () => send(UI[lang][b.dataset.say + 'Say']);
  });

  // ---------- documents ----------
  $('#docBtn').onclick = () => $('#docPanel').classList.toggle('hidden');

  async function readDoc(body, label) {
    addMsg(label, 'me');
    $('#docPanel').classList.add('hidden');
    try {
      const out = await post('/api/read-doc', { sessionId, lang, ...body });
      botSay(out.reply);
      if (out.keyNotSet) $('#docPanel').classList.remove('hidden');
    } catch (e) { botSay(phrase('offline')); }
  }

  $('#photoInput').onchange = e => {
    const file = e.target.files[0];
    if (!file) return;
    const img = new Image();
    const reader = new FileReader();
    reader.onload = () => {
      img.onload = () => {
        // Shrink big phone photos before sending (saves data on slow networks).
        const scale = Math.min(1, 1400 / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = img.width * scale; c.height = img.height * scale;
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        readDoc({ image: c.toDataURL('image/jpeg', 0.8) }, '📷 Photo');
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  function renderSamples() {
    $('#sampleList').innerHTML = '';
    status.samples.forEach(s => {
      const b = document.createElement('button');
      b.className = 'chip';
      b.textContent = '📄 ' + (s.title[lang] || s.title.en);
      b.onclick = () => readDoc({ sampleId: s.id }, '📄 ' + (s.title[lang] || s.title.en));
      $('#sampleList').appendChild(b);
    });
  }

  // ---------- supervisor replies ----------
  async function pollMessages() {
    try {
      const res = await fetch('/api/messages?sessionId=' + encodeURIComponent(sessionId));
      const msgs = await res.json();
      msgs.forEach(m => botSay(phrase('supervisorReply', { reply: m.reply }), { sup: true, meta: 'Re: ' + m.question }));
    } catch (e) { /* offline, try later */ }
  }

  // ---------- setup & language ----------
  function applyLang() {
    document.documentElement.lang = lang;
    $('#langBtn').textContent = status.languages[lang].name;
    document.querySelectorAll('[data-k]').forEach(el => { el.textContent = UI[lang][el.dataset.k]; });
    $('#micHint').textContent = UI[lang].tap;
    renderSamples();
  }

  function showSetup() {
    $('#main').classList.add('hidden');
    $('#setup').classList.remove('hidden');
    $('#nameInput').value = name;
    const grid = $('#langGrid');
    grid.innerHTML = '';
    Object.entries(status.languages).forEach(([code, info]) => {
      const b = document.createElement('button');
      b.textContent = info.name;
      if (code === lang) b.classList.add('sel');
      b.onclick = () => {
        lang = code;
        grid.querySelectorAll('button').forEach(x => x.classList.remove('sel'));
        b.classList.add('sel');
        speak(phrase('welcome'));
      };
      grid.appendChild(b);
    });
  }

  $('#startBtn').onclick = () => {
    if (!lang) lang = 'hi';
    name = $('#nameInput').value.trim() || 'ASHA';
    store.set('lang', lang); store.set('name', name);
    $('#setup').classList.add('hidden');
    $('#main').classList.remove('hidden');
    applyLang();
    $('#chat').innerHTML = '';
    botSay(phrase('welcome'));
  };
  $('#langBtn').onclick = showSetup;

  async function init() {
    status = await (await fetch('/api/status')).json();
    const banner = $('#aiBanner');
    if (status.aiConfigured) {
      banner.textContent = '✨ AI on · answers only from official guidelines';
      banner.classList.add('on');
    } else {
      banner.textContent = '✓ Works without internet AI · answers only from official guidelines (sample data)';
      banner.classList.add('on');
    }
    if (!lang || !status.languages[lang]) { showSetup(); return; }
    $('#main').classList.remove('hidden');
    applyLang();
    botSay(phrase('welcome'));
    flushQueue();
  }

  init();
  setInterval(pollMessages, 8000);
})();
