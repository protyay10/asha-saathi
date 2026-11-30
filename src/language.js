// Phrases the app speaks, intent words it listens for, and danger signs,
// in Hindi (hi), Bengali (bn), Tamil (ta) and English (en).
// To add a language: add one entry to each object below.

const LANGS = {
  hi: { name: 'हिन्दी', speech: 'hi-IN' },
  bn: { name: 'বাংলা', speech: 'bn-IN' },
  ta: { name: 'தமிழ்', speech: 'ta-IN' },
  en: { name: 'English', speech: 'en-IN' }
};

const PHRASES = {
  welcome: {
    hi: 'नमस्ते, मैं आशा साथी हूँ। माइक दबाइए और अपना सवाल पूछिए, या बोलिए "विज़िट लिखो" या "योजना समझाओ"।',
    bn: 'নমস্কার, আমি আশা সাথী। মাইক টিপে আপনার প্রশ্ন বলুন, অথবা বলুন "ভিজিট লেখো" বা "প্রকল্প বোঝাও"।',
    ta: 'வணக்கம், நான் ஆஷா சாத்தி. மைக்கை அழுத்தி உங்கள் கேள்வியைக் கேளுங்கள், அல்லது "வருகை எழுது" அல்லது "திட்டம் விளக்கு" என்று சொல்லுங்கள்.',
    en: 'Hello, I am ASHA Saathi. Tap the mic and ask your question, or say "log visit" or "explain scheme".'
  },
  source: {
    hi: 'यह जानकारी "{title}" से है।', bn: 'এই তথ্য "{title}" থেকে।', ta: 'இந்தத் தகவல் "{title}" இலிருந்து.', en: 'This is from "{title}".'
  },
  more: { hi: 'और कुछ पूछना है?', bn: 'আর কিছু জানতে চান?', ta: 'வேறு ஏதாவது கேட்க வேண்டுமா?', en: 'Anything else?' },
  dontKnow: {
    hi: 'मुझे इसका पक्का जवाब नहीं पता। मैं आपका सवाल सुपरवाइज़र को भेज रही हूँ।',
    bn: 'আমি এর নিশ্চিত উত্তর জানি না। আপনার প্রশ্ন সুপারভাইজারকে পাঠাচ্ছি।',
    ta: 'இதற்கு உறுதியான பதில் எனக்குத் தெரியாது. உங்கள் கேள்வியை மேற்பார்வையாளருக்கு அனுப்புகிறேன்.',
    en: 'I do not know this for sure. I am sending your question to your supervisor.'
  },
  danger: {
    hi: 'यह खतरे का संकेत हो सकता है। तुरंत PHC ले जाइए या 108 पर कॉल कीजिए। मैंने सुपरवाइज़र को भी बता दिया है।',
    bn: 'এটা বিপদের লক্ষণ হতে পারে। এখনই PHC-তে নিয়ে যান বা ১০৮-এ ফোন করুন। সুপারভাইজারকেও জানিয়েছি।',
    ta: 'இது ஆபத்து அறிகுறியாக இருக்கலாம். உடனே PHC-க்கு அழைத்துச் செல்லுங்கள் அல்லது 108-ஐ அழையுங்கள். மேற்பார்வையாளருக்கும் தெரிவித்துவிட்டேன்.',
    en: 'This may be a danger sign. Take her to the PHC now or call 108. I have also informed your supervisor.'
  },
  visitStart: {
    hi: 'ठीक है। मरीज़ का नाम, क्या देखा और क्या चाहिए, बोलिए।',
    bn: 'ঠিক আছে। রোগীর নাম, কী দেখলেন আর কী লাগবে, বলুন।',
    ta: 'சரி. நோயாளியின் பெயர், என்ன பார்த்தீர்கள், என்ன தேவை என்று சொல்லுங்கள்.',
    en: 'Okay. Tell me the name, what you observed and what is needed.'
  },
  visitConfirm: { hi: 'मैंने लिखा: {summary}। क्या यह सही है?', bn: 'আমি লিখেছি: {summary}। এটা কি ঠিক?', ta: 'நான் எழுதியது: {summary}. இது சரியா?', en: 'I wrote: {summary}. Is this correct?' },
  visitSaved: { hi: 'विज़िट सेव हो गई।', bn: 'ভিজিট সেভ হয়েছে।', ta: 'வருகை சேமிக்கப்பட்டது.', en: 'Visit saved.' },
  visitRetry: { hi: 'ठीक है, कृपया दोबारा बोलिए।', bn: 'ঠিক আছে, আবার বলুন।', ta: 'சரி, மீண்டும் சொல்லுங்கள்.', en: 'Okay, please say it again.' },
  schemeList: { hi: 'मैं ये योजनाएँ समझा सकती हूँ: {list}। नाम या नंबर बोलिए, जैसे "पहला"।', bn: 'আমি এই প্রকল্পগুলো বোঝাতে পারি: {list}। নাম বা নম্বর বলুন, যেমন "প্রথম"।', ta: 'நான் விளக்கக்கூடியவை: {list}. பெயர் அல்லது எண்ணைச் சொல்லுங்கள், உதாரணமாக "முதல்".', en: 'I can explain: {list}. Say the name or number, like "first".' },
  schemeNext: { hi: 'आगे के लिए "आगे" बोलिए।', bn: 'পরের ধাপের জন্য "পরের" বলুন।', ta: 'அடுத்த படிக்கு "அடுத்து" என்று சொல்லுங்கள்.', en: 'Say "next" to continue.' },
  schemeDone: { hi: 'सभी कदम पूरे हुए।', bn: 'সব ধাপ শেষ।', ta: 'எல்லா படிகளும் முடிந்தன.', en: 'That was the last step.' },
  docSummaryIntro: { hi: 'इस कागज़ में:', bn: 'এই কাগজে:', ta: 'இந்த ஆவணத்தில்:', en: 'This document says:' },
  notClear: {
    hi: 'आवाज़ साफ़ नहीं आई। फोन पास लेकर दोबारा बोलिए।', bn: 'আওয়াজ পরিষ্কার শোনা যায়নি। ফোন কাছে নিয়ে আবার বলুন।',
    ta: 'குரல் தெளிவாகக் கேட்கவில்லை. போனை அருகில் வைத்து மீண்டும் சொல்லுங்கள்.', en: 'I could not hear clearly. Hold the phone closer and say it again.'
  },
  confirmMeaning: { hi: 'क्या आप यह पूछ रही हैं: "{text}"?', bn: 'আপনি কি এটা জিজ্ঞেস করছেন: "{text}"?', ta: 'நீங்கள் கேட்பது இதுவா: "{text}"?', en: 'Are you asking: "{text}"?' },
  silence: { hi: 'जब तैयार हों, माइक दबाकर बोलिए।', bn: 'তৈরি হলে মাইক টিপে বলুন।', ta: 'தயாரானதும் மைக்கை அழுத்தி பேசுங்கள்.', en: 'When you are ready, tap the mic and speak.' },
  offline: { hi: 'इंटरनेट नहीं है। इंटरनेट आते ही भेज दिया जाएगा।', bn: 'ইন্টারনেট নেই। ইন্টারনেট এলেই পাঠানো হবে।', ta: 'இணையம் இல்லை. இணையம் வந்ததும் அனுப்பப்படும்.', en: 'No internet. It will be sent as soon as you are back online.' },
  blurry: { hi: 'फोटो साफ़ नहीं है। रोशनी में सीधी फोटो लीजिए।', bn: 'ছবি পরিষ্কার নয়। আলোতে সোজা করে ছবি তুলুন।', ta: 'புகைப்படம் தெளிவாக இல்லை. வெளிச்சத்தில் நேராக எடுங்கள்.', en: 'The photo is not clear. Take a straight photo in good light.' },
  supervisorReply: { hi: 'सुपरवाइज़र का जवाब: {reply}', bn: 'সুপারভাইজারের উত্তর: {reply}', ta: 'மேற்பார்வையாளரின் பதில்: {reply}', en: 'Your supervisor replied: {reply}' },
  goodbye: {
    hi: 'ठीक है, धन्यवाद! जब भी ज़रूरत हो, माइक दबाकर पूछिए।', bn: 'ঠিক আছে, ধন্যবাদ! যখন দরকার, মাইক টিপে জিজ্ঞেস করবেন।',
    ta: 'சரி, நன்றி! தேவைப்படும்போது மைக்கை அழுத்தி கேளுங்கள்.', en: 'Okay, thank you! Tap the mic whenever you need me.'
  },
  askAway: { hi: 'जी, पूछिए।', bn: 'হ্যাঁ, বলুন।', ta: 'சரி, கேளுங்கள்.', en: 'Sure, go ahead and ask.' },
  guideStopped: { hi: 'ठीक है, गाइड बंद कर दी। और कुछ पूछना है?', bn: 'ঠিক আছে, গাইড বন্ধ করলাম। আর কিছু জানতে চান?', ta: 'சரி, வழிகாட்டியை நிறுத்திவிட்டேன். வேறு ஏதாவது கேட்க வேண்டுமா?', en: 'Okay, I stopped the guide. Anything else?' },
  visitCancelled: { hi: 'ठीक है, यह विज़िट नहीं लिखी।', bn: 'ঠিক আছে, এই ভিজিট লেখা হলো না।', ta: 'சரி, இந்த வருகை பதிவு செய்யப்படவில்லை.', en: 'Okay, I did not save this visit.' },
  keyNotSet: {
    hi: 'फोटो पढ़ने के लिए AI key सेट नहीं है। अभी नमूना सर्कुलर चुनिए।',
    bn: 'ছবি পড়ার জন্য AI key সেট করা নেই। এখন নমুনা সার্কুলার বেছে নিন।',
    ta: 'புகைப்படம் படிக்க AI key அமைக்கப்படவில்லை. இப்போது மாதிரி சுற்றறிக்கையைத் தேர்ந்தெடுங்கள்.',
    en: 'AI key not set, so photos cannot be read yet. Please pick a sample circular instead.'
  }
};

// Words that switch the app into a mode.
const INTENTS = {
  visit: ['visit', 'विज़िट', 'विजिट', 'ভিজিট', 'வருகை', 'विज़िट लिखो'],
  scheme: ['scheme', 'yojana', 'योजना', 'स्कीम', 'প্রকল্প', 'স্কিম', 'যোজনা', 'திட்டம்', 'ஸ்கீம்'],
  next: ['next', 'aage', 'आगे', 'পরের', 'அடுத்து', 'அடுத்தது'],
  yes: ['yes', 'haan', 'han', 'हाँ', 'हां', 'हा', 'सही', 'হ্যাঁ', 'হাঁ', 'ঠিক', 'ஆம்', 'ஆமாம்', 'சரி'],
  no: ['no', 'nahi', 'नहीं', 'नही', 'না', 'இல்லை'],
  cancel: ['cancel', 'रहने दो', 'रहने दीजिए', 'छोड़ो', 'छोड़ दो', 'बंद करो', 'rehne do', 'বাতিল', 'থাক', 'বাদ দাও', 'வேண்டாம்', 'ரத்து', 'விடுங்கள்']
};

// Short replies that are not questions ("no", "thanks", "hello"...).
const SMALL_TALK = {
  greet: ['hello', 'hi', 'hey', 'namaste', 'namaskar', 'नमस्ते', 'नमस्कार', 'हेलो', 'हैलो', 'हाय', 'নমস্কার', 'হ্যালো', 'வணக்கம்', 'ஹலோ'],
  done: ['no', 'nahi', 'nahin', 'नहीं', 'नही', 'ना', 'bas', 'बस', 'dhanyavad', 'धन्यवाद', 'शुक्रिया', 'thanks', 'thank', 'bye', 'अलविदा', 'nothing',
    'না', 'ধন্যবাদ', 'বুঝেছি', 'இல்லை', 'நன்றி', 'புரிந்தது', 'போதும்'],
  yes: ['yes', 'haan', 'han', 'हाँ', 'हां', 'हा', 'जी', 'ji', 'sure', 'হ্যাঁ', 'হাঁ', 'ஆம்', 'ஆமாம்'],
  filler: ['ok', 'okay', 'ठीक', 'theek', 'है', 'hai', 'समझ', 'गई', 'गया', 'got', 'it', 'you', 'और', 'कुछ', 'आपका', 'जी', 'done', 'fine', 'good',
    'ঠিক', 'আছে', 'আর', 'কিছু', 'আপনাকে', 'சரி', 'வேறு', 'எதுவும்', 'ரொம்ப', 'அவ்வளவுதான்']
};


// Danger signs from a fixed list. Any match triggers an urgent referral message.
const DANGER_SIGNS = [
  'bleeding', 'convulsion', 'fits', 'unconscious', 'high fever', 'not breathing', 'breathing problem',
  'खून बह', 'रक्तस्राव', 'ब्लीडिंग', 'दौरा', 'दौरे', 'झटके', 'बेहोश', 'तेज बुखार', 'तेज़ बुखार', 'सांस नहीं', 'साँस नहीं',
  'রক্তপাত', 'রক্ত পড়', 'খিঁচুনি', 'অজ্ঞান', 'জোর জ্বর', 'শ্বাস নিতে',
  'இரத்தப்போக்கு', 'ரத்தப்போக்கு', 'வலிப்பு', 'மயக்கம்', 'அதிக காய்ச்சல்', 'மூச்சு'
];

function t(key, lang, vars = {}) {
  const set = PHRASES[key] || {};
  let s = set[lang] || set.en || key;
  for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, v);
  return s;
}

function hasAny(text, words) {
  const q = (text || '').toLowerCase();
  return words.some(w => q.includes(w.toLowerCase()));
}

// Match whole words only (so "han" does not match inside "khana").
function hasWord(text, words) {
  const tokens = (text || '').toLowerCase().replace(/[?.,!।]/g, ' ').split(/\s+/).filter(Boolean);
  return words.some(w => tokens.includes(w.toLowerCase()));
}

// Returns 'greet' | 'done' | 'yes' | null for short non-question replies.
function smallTalk(text) {
  const tokens = (text || '').toLowerCase().replace(/[?.,!।]/g, ' ').split(/\s+/).filter(Boolean);
  if (!tokens.length || tokens.length > 5) return null;
  const all = [...SMALL_TALK.greet, ...SMALL_TALK.done, ...SMALL_TALK.yes, ...SMALL_TALK.filler];
  if (!tokens.every(tk => all.includes(tk))) return null;
  if (tokens.some(tk => SMALL_TALK.greet.includes(tk))) return 'greet';
  if (tokens.some(tk => SMALL_TALK.done.includes(tk))) return 'done';
  if (tokens.every(tk => SMALL_TALK.yes.includes(tk))) return 'yes';
  return 'done'; // "ठीक है", "ok", "समझ गई"
}

function detectIntent(text) {
  if (hasAny(text, INTENTS.visit)) return 'visit';
  if (hasAny(text, INTENTS.scheme)) return 'scheme';
  if (hasWord(text, INTENTS.next)) return 'next';
  return 'ask';
}

function findDangerSigns(text) {
  const q = (text || '').toLowerCase();
  return DANGER_SIGNS.filter(w => q.includes(w.toLowerCase()));
}

module.exports = { LANGS, PHRASES, INTENTS, t, hasAny, hasWord, detectIntent, findDangerSigns, smallTalk };
