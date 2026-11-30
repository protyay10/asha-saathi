// Turns a spoken visit description into a structured register entry.
// Works without any AI key using simple rules; uses the LLM when a key is set.
const llm = require('./llm');

const NUMBER_WORDS = {
  ek: 1, do: 2, teen: 3, char: 4, chaar: 4, paanch: 5, panch: 5, chhe: 6, chhah: 6, saat: 7, aath: 8, nau: 9,
  'एक': 1, 'दो': 2, 'तीन': 3, 'चार': 4, 'पांच': 5, 'पाँच': 5, 'छह': 6, 'छः': 6, 'सात': 7, 'आठ': 8, 'नौ': 9,
  'এক': 1, 'দুই': 2, 'তিন': 3, 'চার': 4, 'পাঁচ': 5, 'ছয়': 6, 'সাত': 7, 'আট': 8, 'নয়': 9,
  'ஒன்று': 1, 'இரண்டு': 2, 'மூன்று': 3, 'நான்கு': 4, 'ஐந்து': 5, 'ஆறு': 6, 'ஏழு': 7, 'எட்டு': 8, 'ஒன்பது': 9,
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9
};
const MONTH_WORDS = ['mahine', 'mahina', 'month', 'months', 'महीने', 'महीना', 'মাস', 'மாதம்', 'மாத'];
const PREGNANT_WORDS = ['pregnant', 'garbhvati', 'गर्भवती', 'प्रेग्नेंट', 'गर्भ', 'গর্ভবতী', 'கர்ப்பிணி', 'கர்ப்ப'];
const CHILD_WORDS = ['baby', 'bachcha', 'baccha', 'child', 'बच्चा', 'बच्चे', 'शिशु', 'বাচ্চা', 'শিশু', 'குழந்தை'];
const MEDICINE_WORDS = ['iron', 'goli', 'tablet', 'ors', 'zinc', 'calcium', 'आयरन', 'गोली', 'दवा', 'कैल्शियम', 'আয়রন', 'ট্যাবলেট', 'ওষুধ', 'மாத்திரை', 'இரும்பு', 'மருந்து'];
const NEED_WORDS = ['khatam', 'chahiye', 'nahi hai', 'खत्म', 'ख़त्म', 'चाहिए', 'নেই', 'শেষ', 'লাগবে', 'தீர்ந்து', 'வேண்டும்', 'இல்லை', 'finished', 'needed', 'out of'];

function tokens(text) {
  return text.replace(/[,.।!?]/g, ' , ').split(/\s+/).filter(Boolean);
}

function findMonth(words) {
  for (let i = 0; i < words.length; i++) {
    const w = words[i].toLowerCase();
    if (MONTH_WORDS.some(m => w.startsWith(m)) && i > 0) {
      const prev = words[i - 1].toLowerCase();
      if (/^\d+$/.test(prev)) return Number(prev);
      if (NUMBER_WORDS[prev]) return NUMBER_WORDS[prev];
    }
  }
  return null;
}

// Speech recognition often returns no punctuation. Split the sentence into
// pieces: the pregnancy phrase, each "medicine ... finished" phrase, and the rest.
function splitWithoutCommas(words) {
  const pieces = [];
  let current = [];
  const flush = () => { if (current.length) pieces.push(current.join(' ')); current = []; };
  for (const w of words) {
    const lw = w.toLowerCase();
    const startsMedicine = MEDICINE_WORDS.some(m => lw.startsWith(m));
    const pieceHasMedicine = current.some(c => MEDICINE_WORDS.some(m => c.toLowerCase().startsWith(m)));
    if (startsMedicine && !pieceHasMedicine) flush();
    current.push(w);
    const endsPiece = PREGNANT_WORDS.some(p => lw.startsWith(p)) || NEED_WORDS.some(n => !n.includes(' ') && lw.startsWith(n));
    if (endsPiece) flush();
  }
  flush();
  return pieces;
}

function ruleBasedExtract(text) {
  const words = tokens(text);
  const lower = text.toLowerCase();
  // Name = words before the first comma (how most workers start: "Sunita Devi, ...").
  const commaIdx = words.indexOf(',');
  const name = commaIdx > 0 && commaIdx <= 4 ? words.slice(0, commaIdx).join(' ') : words.slice(0, 2).join(' ');
  const isPregnant = PREGNANT_WORDS.some(w => lower.includes(w));
  const isChild = CHILD_WORDS.some(w => lower.includes(w));
  const visitType = isPregnant ? 'Pregnancy (ANC) visit' : isChild ? 'Child visit' : 'General visit';
  let parts = text.split(/[,।]/).map(s => s.trim()).filter(Boolean).slice(1);
  if (!parts.length) parts = splitWithoutCommas(words.slice(2));
  const medicinesNeeded = parts.filter(p => MEDICINE_WORDS.some(m => p.toLowerCase().includes(m)) && NEED_WORDS.some(n => p.toLowerCase().includes(n)));
  const observations = parts.filter(p => !medicinesNeeded.includes(p) && !PREGNANT_WORDS.some(w => p.toLowerCase().includes(w) && p.split(/\s+/).length <= 4));
  const followUp = new Date(Date.now() + (isPregnant ? 14 : 7) * 86400000).toISOString().slice(0, 10);
  return {
    name,
    visitType,
    pregnancyMonth: isPregnant ? findMonth(words) : null,
    observations,
    medicinesNeeded,
    followUpDate: followUp
  };
}

async function extractVisit(text, lang) {
  if (llm.isConfigured()) {
    const system =
      'You convert an ASHA health worker\'s spoken visit note into JSON with keys: name (string), visitType (string), ' +
      'pregnancyMonth (number or null), observations (array of short strings in the original language), ' +
      'medicinesNeeded (array of strings), followUpDate (YYYY-MM-DD, 14 days from today for pregnancy, else 7). ' +
      `Today is ${new Date().toISOString().slice(0, 10)}. Never add facts that were not said. Reply with JSON only.`;
    const out = await llm.chat([{ role: 'system', content: system }, { role: 'user', content: text }], { json: true });
    if (out) {
      try { return { ...ruleBasedExtract(text), ...JSON.parse(out), source: 'ai' }; } catch (e) { /* fall back below */ }
    }
  }
  return { ...ruleBasedExtract(text), source: 'rules' };
}

function summarise(entry) {
  const bits = [entry.name, entry.visitType];
  if (entry.pregnancyMonth) bits.push(`month ${entry.pregnancyMonth}`);
  if (entry.observations.length) bits.push(entry.observations.join(', '));
  if (entry.medicinesNeeded.length) bits.push('needs: ' + entry.medicinesNeeded.join(', '));
  bits.push('follow-up ' + entry.followUpDate);
  return bits.join('; ');
}

module.exports = { extractVisit, ruleBasedExtract, summarise };
