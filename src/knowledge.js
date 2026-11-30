// MOCK knowledge base for the prototype.
// All content below is SAMPLE data written for this demo. It is NOT an official
// government circular. In production this would be loaded from official, dated
// guideline documents uploaded by the health department.

const DOCUMENTS = [
  {
    id: 'card-drive',
    title: {
      en: 'Health Card Enrolment Drive (SAMPLE circular)',
      hi: 'हेल्थ कार्ड पंजीकरण अभियान (नमूना सर्कुलर)',
      bn: 'হেলথ কার্ড নথিভুক্তি অভিযান (নমুনা সার্কুলার)',
      ta: 'சுகாதார அட்டை பதிவு இயக்கம் (மாதிரி சுற்றறிக்கை)'
    },
    text:
      'SAMPLE CIRCULAR - Health Card Enrolment Drive. All ASHA workers must help eligible families get their health card by 31 December. ' +
      'Eligible: families listed in the beneficiary list shared by the PHC. Documents: Aadhaar card of each member and ration card. ' +
      'If the name on Aadhaar and ration card do not match, send the family to the PHC help desk. Report daily enrolment numbers to the ANM every evening.',
    sections: [
      {
        id: 'card-documents',
        keywords: ['document', 'documents', 'kagaz', 'kaagaz', 'card', 'aadhaar', 'ration', 'दस्तावेज', 'कागज', 'कार्ड', 'आधार', 'राशन',
          'নথি', 'কাগজ', 'কার্ড', 'আধার', 'ரேஷன்', 'ஆவணம்', 'ஆவணங்கள்', 'அட்டை', 'ஆதார்'],
        answer: {
          en: 'For the health card, each family member needs an Aadhaar card, and the family needs its ration card.',
          hi: 'हेल्थ कार्ड के लिए परिवार के हर सदस्य का आधार कार्ड और परिवार का राशन कार्ड चाहिए।',
          bn: 'হেলথ কার্ডের জন্য পরিবারের প্রত্যেক সদস্যের আধার কার্ড আর পরিবারের রেশন কার্ড লাগবে।',
          ta: 'சுகாதார அட்டைக்கு, குடும்பத்தின் ஒவ்வொரு உறுப்பினரின் ஆதார் அட்டையும், குடும்ப ரேஷன் அட்டையும் தேவை.'
        }
      },
      {
        id: 'card-eligibility',
        keywords: ['किसका बनेगा', 'किसको मिलेगा', 'किसे मिलेगा', 'kiska banega', 'কে পাবে', 'কারা পাবে', 'யாருக்கு கிடைக்கும்', 'who gets', 'who can get', 'eligible', 'eligibility', 'banega', 'milega', 'kaun', 'list', 'पात्र', 'बनेगा', 'मिलेगा', 'कौन', 'सूची', 'लिस्ट',
          'যোগ্য', 'পাবে', 'তালিকা', 'தகுதி', 'கிடைக்கும்', 'பட்டியல்'],
        answer: {
          en: 'A family is eligible only if its name is in the beneficiary list shared by your PHC. Check the list first.',
          hi: 'परिवार तभी पात्र है जब उसका नाम PHC की लाभार्थी सूची में हो। पहले सूची में नाम देखिए।',
          bn: 'পরিবারের নাম PHC-র সুবিধাভোগী তালিকায় থাকলে তবেই তারা যোগ্য। আগে তালিকায় নাম দেখুন।',
          ta: 'PHC வழங்கிய பயனாளர் பட்டியலில் பெயர் இருந்தால் மட்டுமே குடும்பம் தகுதியானது. முதலில் பட்டியலைப் பாருங்கள்.'
        }
      },
      {
        id: 'card-mismatch',
        keywords: ['नाम अलग', 'नाम मेल नहीं', 'नाम गलत', 'naam alag', 'নাম আলাদা', 'নাম মিলছে না', 'নাম মেলে না', 'பெயர் பொருந்தவில்லை', 'பெயர் வேறு', 'does not match', 'not matching', 'name mismatch', 'different name', 'match', 'mismatch', 'galat', 'naam', 'alag', 'गलत', 'नाम', 'अलग', 'मेल', 'ভুল', 'নাম', 'আলাদা', 'பெயர்', 'தவறு', 'வேறு'],
        answer: {
          en: 'If the name on the Aadhaar and ration card do not match, send the family to the PHC help desk. Do not fill the form yourself.',
          hi: 'अगर आधार और राशन कार्ड पर नाम अलग है, तो परिवार को PHC हेल्प डेस्क भेजिए। फॉर्म खुद मत भरिए।',
          bn: 'আধার আর রেশন কার্ডে নাম না মিললে পরিবারকে PHC হেল্প ডেস্কে পাঠান। নিজে ফর্ম ভরবেন না।',
          ta: 'ஆதார் மற்றும் ரேஷன் அட்டையில் பெயர் பொருந்தவில்லை என்றால், குடும்பத்தை PHC உதவி மையத்திற்கு அனுப்புங்கள்.'
        }
      },
      {
        id: 'card-deadline',
        keywords: ['deadline', 'last date', 'kab tak', 'tarikh', 'report', 'कब तक', 'तारीख', 'आखिरी', 'रिपोर्ट', 'কবে', 'শেষ তারিখ', 'கடைசி தேதி', 'எப்போது'],
        answer: {
          en: 'The drive runs until 31 December. Tell your ANM the number of families enrolled every evening.',
          hi: 'यह अभियान 31 दिसंबर तक है। हर शाम ANM को बताइए कि कितने परिवारों का पंजीकरण हुआ।',
          bn: 'এই অভিযান ৩১ ডিসেম্বর পর্যন্ত। প্রতিদিন সন্ধ্যায় ANM-কে নথিভুক্ত পরিবারের সংখ্যা জানান।',
          ta: 'இந்த இயக்கம் டிசம்பர் 31 வரை. ஒவ்வொரு மாலையும் பதிவான குடும்பங்களின் எண்ணிக்கையை ANM-இடம் சொல்லுங்கள்.'
        }
      }
    ]
  },
  {
    id: 'vaccination',
    title: {
      en: 'Child Vaccination Schedule (SAMPLE)',
      hi: 'बच्चों का टीकाकरण कार्यक्रम (नमूना)',
      bn: 'শিশুদের টিকাকরণ সূচি (নমুনা)',
      ta: 'குழந்தை தடுப்பூசி அட்டவணை (மாதிரி)'
    },
    text:
      'SAMPLE - Child vaccination schedule. At birth: BCG, OPV-0, Hepatitis B. At 6, 10 and 14 weeks: OPV, Pentavalent, Rotavirus. ' +
      'At 9 months: Measles-Rubella first dose. Mobilise families one day before the village health day.',
    sections: [
      {
        id: 'vacc-schedule',
        keywords: ['tika', 'teeka', 'vaccine', 'vaccination', 'injection', 'टीका', 'टीकाकरण', 'वैक्सीन', 'টিকা', 'தடுப்பூசி'],
        answer: {
          en: 'At birth: BCG, polio and Hepatitis B. At 6, 10 and 14 weeks: polio, pentavalent and rotavirus. At 9 months: measles-rubella.',
          hi: 'जन्म पर: BCG, पोलियो और हेपेटाइटिस B। 6, 10 और 14 हफ्ते पर: पोलियो, पेंटावैलेंट और रोटावायरस। 9 महीने पर: खसरा-रूबेला।',
          bn: 'জন্মের সময়: BCG, পোলিও আর হেপাটাইটিস B। ৬, ১০ আর ১৪ সপ্তাহে: পোলিও, পেন্টাভ্যালেন্ট আর রোটাভাইরাস। ৯ মাসে: হাম-রুবেলা।',
          ta: 'பிறந்தவுடன்: BCG, போலியோ, ஹெபடைடிஸ் B. 6, 10, 14 வாரங்களில்: போலியோ, பென்டாவேலண்ட், ரோட்டாவைரஸ். 9 மாதத்தில்: தட்டம்மை-ரூபெல்லா.'
        }
      }
    ]
  },
  {
    id: 'pregnancy',
    title: {
      en: 'Pregnancy Care Checklist (SAMPLE)',
      hi: 'गर्भावस्था देखभाल सूची (नमूना)',
      bn: 'গর্ভাবস্থা যত্ন তালিকা (নমুনা)',
      ta: 'கர்ப்பகால பராமரிப்பு பட்டியல் (மாதிரி)'
    },
    text:
      'SAMPLE - Pregnancy care checklist. Register the pregnancy early. Ensure at least 4 check-ups at the health centre. ' +
      'Iron tablets daily from the fourth month. Danger signs (bleeding, severe headache, swelling, fits, high fever) need immediate referral to the PHC or a 108 ambulance.',
    sections: [
      {
        id: 'preg-checkups',
        keywords: ['checkup', 'check-up', 'janch', 'pregnant', 'garbh', 'जांच', 'जाँच', 'गर्भ', 'गर्भवती', 'प्रेग्नेंट',
          'চেকআপ', 'গর্ভবতী', 'পরীক্ষা', 'கர்ப்பிணி', 'பரிசோதனை'],
        answer: {
          en: 'Register the pregnancy early and make sure she has at least 4 check-ups at the health centre.',
          hi: 'गर्भावस्था का पंजीकरण जल्दी कराइए और कम से कम 4 जांच स्वास्थ्य केंद्र पर करवाइए।',
          bn: 'গর্ভাবস্থা তাড়াতাড়ি নথিভুক্ত করান আর স্বাস্থ্যকেন্দ্রে অন্তত ৪টি চেকআপ করান।',
          ta: 'கர்ப்பத்தை சீக்கிரம் பதிவு செய்து, சுகாதார நிலையத்தில் குறைந்தது 4 பரிசோதனைகள் செய்யுங்கள்.'
        }
      },
      {
        id: 'preg-iron',
        keywords: ['iron', 'goli', 'tablet', 'khoon', 'आयरन', 'गोली', 'खून', 'আয়রন', 'ট্যাবলেট', 'রক্ত', 'இரும்பு', 'மாத்திரை'],
        answer: {
          en: 'Iron tablets are given daily from the fourth month of pregnancy, as per the checklist. If tablets have run out, inform your ANM.',
          hi: 'चेकलिस्ट के अनुसार चौथे महीने से रोज़ आयरन की गोली दी जाती है। गोली खत्म हो गई हो तो ANM को बताइए।',
          bn: 'তালিকা অনুযায়ী চতুর্থ মাস থেকে রোজ আয়রন ট্যাবলেট দেওয়া হয়। ট্যাবলেট শেষ হলে ANM-কে জানান।',
          ta: 'பட்டியலின்படி நான்காம் மாதத்திலிருந்து தினமும் இரும்புச் சத்து மாத்திரை கொடுக்கப்படும். தீர்ந்துவிட்டால் ANM-இடம் சொல்லுங்கள்.'
        }
      }
    ]
  }
];

// Step-by-step scheme guide (used by "scheme samjhao").
const SCHEME_GUIDES = [
  {
    id: 'card-drive',
    names: ['card', 'health card', 'ayushman', 'कार्ड', 'आयुष्मान', 'হেলথ কার্ড', 'কার্ড', 'அட்டை', 'ஆயுஷ்மான்'],
    steps: {
      en: ['Step 1: Check if the family is in the PHC beneficiary list.', 'Step 2: Collect the Aadhaar card of every member and the ration card.', 'Step 3: Check that names match on both. If not, send them to the PHC help desk.', 'Step 4: Help them enrol and tell your ANM the count every evening. Common mistake: missing Aadhaar of children.'],
      hi: ['पहला कदम: देखिए परिवार PHC की लाभार्थी सूची में है या नहीं।', 'दूसरा कदम: हर सदस्य का आधार और परिवार का राशन कार्ड लीजिए।', 'तीसरा कदम: दोनों पर नाम मिलाइए। अलग हो तो PHC हेल्प डेस्क भेजिए।', 'चौथा कदम: पंजीकरण कराइए और हर शाम ANM को संख्या बताइए। आम गलती: बच्चों का आधार छूट जाना।'],
      bn: ['প্রথম ধাপ: পরিবার PHC-র তালিকায় আছে কিনা দেখুন।', 'দ্বিতীয় ধাপ: প্রত্যেকের আধার আর রেশন কার্ড নিন।', 'তৃতীয় ধাপ: দুটোতে নাম মেলান। না মিললে PHC হেল্প ডেস্কে পাঠান।', 'চতুর্থ ধাপ: নথিভুক্ত করান আর প্রতি সন্ধ্যায় ANM-কে সংখ্যা জানান। সাধারণ ভুল: শিশুদের আধার বাদ পড়া।'],
      ta: ['படி 1: குடும்பம் PHC பட்டியலில் உள்ளதா என்று பாருங்கள்.', 'படி 2: ஒவ்வொருவரின் ஆதார் மற்றும் ரேஷன் அட்டையைப் பெறுங்கள்.', 'படி 3: இரண்டிலும் பெயர் பொருந்துகிறதா பாருங்கள். இல்லையெனில் PHC உதவி மையத்திற்கு அனுப்புங்கள்.', 'படி 4: பதிவு செய்து, ஒவ்வொரு மாலையும் ANM-இடம் எண்ணிக்கையைச் சொல்லுங்கள். பொதுவான தவறு: குழந்தைகளின் ஆதார் விடுபடுவது.']
    }
  },
  {
    id: 'vaccination',
    names: ['vaccine', 'vaccination', 'tika', 'teeka', 'टीका', 'टीकाकरण', 'টিকা', 'টিকাকরণ', 'தடுப்பூசி'],
    steps: {
      en: ['Step 1: At birth: BCG, polio and Hepatitis B.', 'Step 2: At 6, 10 and 14 weeks: polio, pentavalent and rotavirus.', 'Step 3: At 9 months: first dose of measles-rubella.', 'Step 4: Tell families one day before the village health day.'],
      hi: ['पहला कदम: जन्म पर BCG, पोलियो और हेपेटाइटिस B का टीका।', 'दूसरा कदम: 6, 10 और 14 हफ्ते पर पोलियो, पेंटावैलेंट और रोटावायरस।', 'तीसरा कदम: 9 महीने पर खसरा-रूबेला की पहली खुराक।', 'चौथा कदम: ग्राम स्वास्थ्य दिवस से एक दिन पहले परिवारों को बताइए।'],
      bn: ['প্রথম ধাপ: জন্মের সময় BCG, পোলিও আর হেপাটাইটিস B টিকা।', 'দ্বিতীয় ধাপ: ৬, ১০ আর ১৪ সপ্তাহে পোলিও, পেন্টাভ্যালেন্ট আর রোটাভাইরাস।', 'তৃতীয় ধাপ: ৯ মাসে হাম-রুবেলার প্রথম ডোজ।', 'চতুর্থ ধাপ: গ্রাম স্বাস্থ্য দিবসের এক দিন আগে পরিবারগুলোকে জানান।'],
      ta: ['படி 1: பிறந்தவுடன் BCG, போலியோ, ஹெபடைடிஸ் B தடுப்பூசி.', 'படி 2: 6, 10, 14 வாரங்களில் போலியோ, பென்டாவேலண்ட், ரோட்டாவைரஸ்.', 'படி 3: 9 மாதத்தில் தட்டம்மை-ரூபெல்லா முதல் டோஸ்.', 'படி 4: கிராம சுகாதார தினத்திற்கு ஒரு நாள் முன்பு குடும்பங்களுக்குத் தெரிவியுங்கள்.']
    }
  },
  {
    id: 'pregnancy',
    names: ['pregnancy', 'pregnant', 'garbh', 'गर्भ', 'गर्भावस्था', 'गर्भवती', 'প্রেগন্যান্সি', 'গর্ভ', 'গর্ভাবস্থা', 'கர்ப்ப'],
    steps: {
      en: ['Step 1: Register the pregnancy early.', 'Step 2: Make sure she has at least 4 check-ups at the health centre.', 'Step 3: Iron tablets every day from the fourth month.', 'Step 4: Bleeding, severe headache, swelling, fits or high fever: take her to the PHC or call 108 immediately.'],
      hi: ['पहला कदम: गर्भावस्था का पंजीकरण जल्दी कराइए।', 'दूसरा कदम: स्वास्थ्य केंद्र पर कम से कम 4 जांच करवाइए।', 'तीसरा कदम: चौथे महीने से रोज़ आयरन की गोली।', 'चौथा कदम: खून बहना, तेज़ सिरदर्द, सूजन, दौरे या तेज़ बुखार हो तो तुरंत PHC ले जाइए या 108 पर कॉल कीजिए।'],
      bn: ['প্রথম ধাপ: গর্ভাবস্থা তাড়াতাড়ি নথিভুক্ত করান।', 'দ্বিতীয় ধাপ: স্বাস্থ্যকেন্দ্রে অন্তত ৪টি চেকআপ করান।', 'তৃতীয় ধাপ: চতুর্থ মাস থেকে রোজ আয়রন ট্যাবলেট।', 'চতুর্থ ধাপ: রক্তপাত, তীব্র মাথাব্যথা, ফোলা, খিঁচুনি বা জোর জ্বর হলে এখনই PHC-তে নিয়ে যান বা ১০৮-এ ফোন করুন।'],
      ta: ['படி 1: கர்ப்பத்தை சீக்கிரம் பதிவு செய்யுங்கள்.', 'படி 2: சுகாதார நிலையத்தில் குறைந்தது 4 பரிசோதனைகள் செய்யுங்கள்.', 'படி 3: நான்காம் மாதத்திலிருந்து தினமும் இரும்புச் சத்து மாத்திரை.', 'படி 4: இரத்தப்போக்கு, கடும் தலைவலி, வீக்கம், வலிப்பு அல்லது அதிக காய்ச்சல் இருந்தால் உடனே PHC-க்கு அழைத்துச் செல்லுங்கள் அல்லது 108-ஐ அழையுங்கள்.']
    }
  }
];


// Very small retrieval: score each section by keyword hits in the question.
function normalise(s) {
  return (s || '').toLowerCase().replace(/[?.,!।]/g, ' ');
}

function searchSections(question) {
  const q = normalise(question);
  const results = [];
  for (const doc of DOCUMENTS) {
    for (const section of doc.sections) {
      let score = 0;
      for (const kw of section.keywords) {
        if (q.includes(kw.toLowerCase())) score += kw.includes(" ") ? kw.length * 3 : kw.length; // phrases and longer words are more specific
      }
      if (score > 0) results.push({ doc, section, score });
    }
  }
  return results.sort((a, b) => b.score - a.score);
}

// "first / second / third" in any language picks a scheme from the spoken list.
const ORDINALS = [
  ['1', 'पहला', 'पहली', 'पहले', 'first', 'one', 'एक', 'ek', 'প্রথম', 'প্রথমটা', 'এক', 'முதல்', 'முதலாவது', 'ஒன்று'],
  ['2', 'दूसरा', 'दूसरी', 'दूसरे', 'second', 'two', 'दो', 'do', 'দ্বিতীয়', 'দুই', 'இரண்டாவது', 'இரண்டு'],
  ['3', 'तीसरा', 'तीसरी', 'तीसरे', 'third', 'three', 'तीन', 'teen', 'তৃতীয়', 'তিন', 'மூன்றாவது', 'மூன்று']
];

function findScheme(text, { allowOrdinal = false } = {}) {
  const q = normalise(text);
  const byName = SCHEME_GUIDES.find(g => g.names.some(n => q.includes(n.toLowerCase())));
  if (byName || !allowOrdinal) return byName || null;
  const tokens = q.split(/\s+/).filter(Boolean);
  const idx = ORDINALS.findIndex(words => words.some(w => tokens.includes(w.toLowerCase())));
  return idx >= 0 && SCHEME_GUIDES[idx] ? SCHEME_GUIDES[idx] : null;
}

module.exports = { DOCUMENTS, SCHEME_GUIDES, searchSections, findScheme };
