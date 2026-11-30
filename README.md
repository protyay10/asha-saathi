# ASHA Saathi: a voice companion for India's ASHA workers

**Theme:** Healthcare access · *India Runs on Voice* hackathon (Scaler × Wispr Flow), Round 2 prototype

India has nearly one million ASHA (community health) workers. They carry every health programme and government scheme to rural doorsteps, but they are constantly handed papers they struggle to understand: fast-changing circulars, scheme registration rules, reports and registers. Today they call their supervisor again and again for basic answers.

**ASHA Saathi lets her do it by speaking, in her own language:**

| She says | ASHA Saathi does |
|---|---|
| "नए कार्ड के लिए कौन से कागज़ चाहिए?" | Answers in 1–3 simple spoken sentences **only from guideline documents**, and says which document the answer came from |
| 📄 Photo / sample circular + "ये क्या कह रहा है?" | Explains the document in 3 spoken points: what it is, what to do, by when |
| "योजना समझाओ" → "आयुष्मान कार्ड" → "आगे" | Step-by-step spoken scheme guide: eligibility, documents, process, common mistakes |
| "विज़िट लिखो, सुनीता देवी, सात महीने गर्भवती, आयरन की गोली खत्म" | Fills a register entry, **reads it back**, saves only after she says "हाँ" |
| "…खून बह रहा है…" | Danger sign → "Take her to the PHC now or call 108" + instant alert to the supervisor |
| A question it can't answer | Says so honestly and sends it to the supervisor's inbox; the supervisor's reply is **spoken back** on her phone |

Languages in this prototype: **Hindi, Bengali, Tamil, English**. Adding a language means adding one entry to each table in `src/language.js` and `src/knowledge.js`.

## Run it (one command)

```bash
docker compose up --build
```

Open **http://localhost:3000** (worker app) and **http://localhost:3000/supervisor.html** (supervisor inbox).

No keys or `.env` file needed. Use **Chrome** (Android or desktop) for voice input. You can also type in the box above the mic.

## Live demo (no install)

`docs/index.html` is the whole app in one file that runs fully in the browser: the same server code, with data kept in the browser. Open it in Chrome, or host it as a static page (GitHub Pages from the `docs/` folder, or drag the file onto Netlify Drop) to get a public HTTPS link where the microphone works. Rebuild it after changing the code with `node scripts/build-demo.js`.

## Environment variables and API keys

**None are required.** `docker compose up` starts the full app with no `.env` file and no keys. All variables below are optional; copy `.env.example` to `.env` to set them.

| Variable | Required? | Default | What it does |
|---|---|---|---|
| `PORT` | No | `3000` | Port the app listens on (docker-compose maps `3000:3000`) |
| `LLM_API_KEY` | No | *(empty)* | API key for any OpenAI-compatible AI service. Without it, the app uses built-in rules and sample guidelines, and photo reading shows "key not set" |
| `LLM_BASE_URL` | No | `https://api.openai.com/v1` | API address (e.g. Gemini's OpenAI endpoint, Groq, OpenRouter) |
| `LLM_MODEL` | No | `gpt-4o-mini` | Model name; must support images for photo reading |

Voice input and output use the browser's built-in Web Speech API: no key needed.

### Optional: turn on AI

Copy `.env.example` to `.env` and add a key for any OpenAI-compatible API (OpenAI, Gemini's OpenAI endpoint, Groq, OpenRouter). With a key you get natural answers from the same guidelines, photo reading (vision model) and smarter visit extraction. Without a key, everything runs on built-in rules, and photo reading shows a "key not set" message with sample circulars instead.

### Without Docker

```bash
npm install
npm start
```

## How it works

```
 Mic (Web Speech API, hi-IN / bn-IN / ta-IN / en-IN)
   → text → /api/talk
        1. Danger-sign check (fixed multilingual list) → urgent message + supervisor alert
        2. Conversation state: visit-narrate → visit-confirm → saved
                               scheme-pick → scheme-steps ("aage")
        3. Question → search guideline sections (keywords) → answer + source
                      (with AI key: LLM answers ONLY from guideline text, else NOT_FOUND)
        4. Not found → escalate to supervisor
   ← reply text → spoken with speechSynthesis (slow, clear) + shown on screen
```

- `src/server.js`: API and conversation state machine
- `src/knowledge.js`: **mock** guideline documents and scheme guides (clearly marked SAMPLE; not real circulars)
- `src/language.js`: spoken phrases, intent words and danger signs in 4 languages
- `src/visit.js`: spoken visit note → structured register entry (rules, or AI if a key is set)
- `src/llm.js`: optional OpenAI-compatible client with timeout; any failure falls back to rules
- `public/`: worker phone app and supervisor inbox (plain HTML/CSS/JS)

## When things go wrong

| Situation | What happens |
|---|---|
| Noisy / unclear speech | Low recognition confidence → "Did you mean: …?" and waits for yes/no; empty result → "I couldn't hear clearly, hold the phone closer" |
| Silence | After 8 s: "When you are ready, tap the mic and speak" |
| Mixed language (Hinglish etc.) | Keywords cover Devanagari and romanised words; English medical terms (BP, ORS, PHC) are kept as they are |
| Misheard visit details | Every entry is read back; "नहीं" → say it again; anything else is treated as a correction |
| No internet | Messages are queued on the phone and sent automatically when back online |
| AI key missing or AI service down | Falls back to built-in rules; the app never stops working |
| Blurry photo | "Photo is not clear, take a straight photo in good light" |
| Question outside the guidelines | Never guesses: escalates to the supervisor |

## Safety

ASHA Saathi never diagnoses and never suggests medicines or doses. It only explains documents, guidelines and next steps. Everything else goes to a human supervisor. All data in this prototype is mock data. Do not enter real patient information.
