# Marché Éclair ⚡

**Learn Bitcoin's Lightning Network behind a market stall.**  
*Apprendre le réseau Bitcoin Lightning derrière un étal au marché.*

<<<<<<< HEAD
Players run a stall and work through six short lessons on receiving payments, invoice expiry, fees and speed, channel liquidity, routing, and scams. Each lesson pairs an interactive scenario with a two-question check. The game includes a glossary, a Friendly Coach, and a progress screen.
## Run locally with one command
=======
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

---
>>>>>>> 6d0aa4a (Add QR code, session isolation, countdown timer, certificate, and PWA polish)

## 1. The Problem & Primary User

### The Problem
Most Bitcoin and Lightning Network learning tools are built around financial trading charts, command-line wallets, or English-only technical manuals. For someone encountering digital sats for the first time, concepts like *invoices*, *expiry*, *inbound channel liquidity*, *multi-hop routing*, and *phishing scams* feel abstract and intimidating—leading either to fear of trying or costly mistakes when moving straight to real wallets.

### Primary User
A young adult or small market vendor in West Africa using a **mid-range Android phone** on **slow, expensive mobile data**, who has **never used Bitcoin** before.

- **Languages:** Bilingual **French (default)** and **English** toggle across every screen, lesson, quiz, glossary tip, and error message.
- **Plain Language First:** Zero assumed jargon; every technical term (*sats*, *invoice*, *expiry*, *fees*, *confirmation*, *channels*, *liquidity*, *routing*, *safety/keys*) is explained the first time it appears using everyday market analogies.
- **Zero Financial Risk:** Starts in deterministic **Practice Mode** with play-money sats before ever offering an optional **Real Mode (test network only)**.

---

## 2. What the App Does

**Marché Éclair** turns Lightning concepts into 6 hands-on market scenarios behind your choice of three stalls (**Fruit**, **Fabric**, or **Phone Credit**):

1. **Lesson 1 — Get Paid (`Invoice`, `Sats`):** Create a Lightning invoice (QR code + BOLT11 string), show it to customer Amina, watch her pay, and see your sats purse update with animated coins.
2. **Lesson 2 — Expired Invoice (`Expiry`):** Moussa waits too long to pay; trigger expiration and see how expiry protects your stall without losing funds.
3. **Lesson 3 — Fees & Speed (`Fees`, `Confirmation`):** Compare a Lightning payment (instant, 1 sat fee) side-by-side with an on-chain Bitcoin transaction (~30 min, high fee) using two comparison bars.
4. **Lesson 4 — Channels & Liquidity (`Channels`, `Liquidity`):** Ibrahim tries to pay 600 sats when your channel only has 300 sats of inbound receiving capacity; resolve it by topping up the channel (+500 sats) or issuing a smaller 300-sat invoice.
5. **Lesson 5 — Routing (`Routing`):** Watch Koffi's payment hop across two intermediate nodes with an animated path showing the tiny fee earned at each hop.
6. **Lesson 6 — Scams (`Safety`, `Keys`):** Spot 3 counter scams (wrong-amount fake invoice, "pay first to receive" trick, phishing link) and learn the red flags before touching real funds.

**Game & Learning Loop Features:**
- **Market Street Progress Map:** 6 stall nodes (`locked`, `unlocked`, `completed`) awarding **1–3 stars** based on 2-question check scores and hints used.
- **Lesson Card & Progress:** Each lesson ends with a 2-question comprehension check, a **"What You Learned"** takeaway card, and `localStorage` persistence (no database or sign-up required).
- **Gemini Customer & Friendly Coach (Server-Side):** Optional AI customer lines and a non-financial-advice Coach answering *"Why did that happen?"*—with an 8s timeout, bounded 429/5xx retries, instant deterministic scripted fallback, and a **Data Saver** toggle that keeps AI completely off.
- **Optional Synthesized Sound Effects:** WebAudio chime/coin SFX, **off by default**, zero audio file downloads.

---

## 3. Architecture Diagram

```mermaid
flowchart LR
    User["Vendor / Learner Browser<br/>(PWA · French / English · Offline SW)"]

    subgraph Client["React 19 + Vite Client (Code-Split)"]
        Home["Home Screen<br/>(Stall & Language)"]
        Market["Market Screen<br/>(Lessons 1–6 + SVG Stage)"]
        Fallback["Client SimWallet Fallback<br/>(Offline Practice Mode)"]
        SW["Service Worker (/sw.js)<br/>Caches App Shell & Chunks"]
    end

    subgraph Server["Express Backend (server.ts · Zod + Rate Limiter + CSP)"]
        API["/api/wallet/* · /api/nwc/* · /api/ai/*"]
        WalletIf["Wallet Interface<br/>{ createInvoice, lookupInvoice, getBalance }"]
        SimW["SimWallet<br/>(3-Node Deterministic Sim)"]
        NwcW["NwcWallet<br/>(NIP-47 · RAM Session Only)"]
        Gemini["Gemini Service<br/>(Customer + Friendly Coach)"]
    end

    Relay["Nostr Relay + Testnet Wallet<br/>(make_invoice, lookup_invoice, get_balance)"]
    LLM["Google Gemini API<br/>(Server-Side GEMINI_API_KEY)"]

    User --> Home
    Home --> Market
    Market -->|Online| API
    Market -->|Offline Data Drop| Fallback
    SW -.->|Caches| Client
    API --> WalletIf
    WalletIf --> SimW
    WalletIf --> NwcW
    API --> Gemini
    NwcW <-->|WSS Outbound| Relay
    Gemini <-->|HTTPS| LLM
```

---

## 4. Quick Setup (Single Command)

### Option A: Docker Compose (Recommended for Judges)
```bash
docker compose up --build
```
Then open **[http://localhost:3000](http://localhost:3000)**.

### Option B: Single `npm` Command (Local Node.js 20+)
```bash
npm install && npm run play
```
*(Or run `npm run dev` for development mode with Vite middleware on port 3000, or run unit tests with `npm test`.)*

---

## 5. Environment Variables

Copy `.env.example` to `.env` if needed (none are mandatory for Practice Mode):

| Variable | Required? | Purpose |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | Optional | Enables server-side AI Customer dialogue & Friendly Coach. When omitted or in **Data Saver** mode, the app falls back instantaneously to bilingual scripted dialogues. |
| `APP_URL` | Optional | Hosted application URL (e.g. `http://localhost:3000` or Cloud Run URL) for self-reference. |
| `PORT` | Optional | HTTP server port (defaults to `3000`). |

> Never put secrets in `VITE_*` variables or client code. All API keys and NWC secrets stay strictly on the server.

---

## 6. Practice Mode vs Real Mode

| Feature | Practice Mode (`SimWallet`) | Real Mode (`NwcWallet` · Testnet Only) |
| :--- | :--- | :--- |
| **Underlying Engine** | Deterministic 3-node simulated Lightning network in memory | Nostr Wallet Connect (NIP-47) via `@getalby/sdk/nwc` |
| **Money Used** | Play-money sats (`1,200` initial balance) | **Test-network sats only** (Testnet / Signet / Mutinynet) |
| **Lessons Covered** | All 6 lessons (1–6) | **Lesson 1** (create real invoice, scan QR, poll `lookup_invoice`) |
| **Works Offline?** | Yes (Service Worker + browser `SimWallet` fallback) | No (requires outbound `wss://` to Nostr relay) |
| **Allowed Methods** | Full simulation (expiry, capacity, multi-hop) | **Least privilege only:** `make_invoice`, `lookup_invoice`, `get_balance` (`pay_invoice` is disabled and never requested) |

---

## 7. How to Test Real Mode Safely

1. Create a wallet on a **Bitcoin test network** (such as Mutinynet, Signet, or Bitcoin Testnet—for example via an Alby/Mutinynet test faucet) with a **tiny test balance**. **Never use a Mainnet wallet or real savings.**
2. Mint an NWC connection URI restricted to **read/receive permissions only** (`make_invoice`, `lookup_invoice`, `get_balance`)—do **not** grant `pay_invoice` or spending budget.
3. Click **`⚡ Mode Réel (Réseau de test uniquement · NWC)`** in the footer or Market top bar.
4. Paste the `nostr+walletconnect://...` string and click **Run connection check** to verify connectivity without saving, or connect for the current server RAM session.
5. Open **Lesson 1**, create an invoice (e.g., `25 sats`), scan the QR or copy the BOLT11 string into a **second test wallet**, and pay it. Marché Éclair polls `lookup_invoice` every 3 seconds and celebrates with coins dropping into your stall purse when settled.
6. **If outbound WebSockets are blocked by a sandboxed host:** The connection check detects blocked `wss://` relay traffic explicitly and displays instructions to run locally (`npm run play` / `docker compose up`) or deploy to Google Cloud Run.

---

## 8. Design for Low Bandwidth & Mid-Range Android Phones

- **Small First-Load Bundle:**
  - Critical path for the initial Home view is **111.84 KB gzipped** (`375.90 KB` raw across HTML, CSS, React 19 production runtime, icons, and app shell).
  - Heavy modules (`MarketScreen`, `LessonCardScreen`, `ProgressScreen`, `NwcRealModeDialog`, `Lesson6ScamPanel`, `LessonVisuals`, SVG illustrations, and `zod` AI schemas) are code-split with `React.lazy` and loaded on demand.
- **Zero Photos, Zero Heavy Libraries:** All stall scenes, customer characters, QR codes, and routing diagrams are inline SVGs and pure CSS transforms (`< 600ms`, respecting `prefers-reduced-motion`). No Phaser, Three.js, or video/audio downloads.
- **Offline-First Practice Mode:** Service Worker (`/sw.js`) caches the shell and lesson chunks after the first visit, paired with a client-side `SimWallet` fallback so mobile data drops never interrupt learning.
- **Data Saver Mode:** One toggle disables all Gemini API calls immediately and switches to zero-byte local scripted dialogues.
- **Accessibility:** `17px+` body text, `48px+` tap targets, AA contrast warm palette (`#FFF6E5`, `#1F2A6B`, `#D9582B`, `#F2B01E`, `#2E7D4F`), skip-to-main-content link, `:focus-visible` rings, `Escape`-dismissible dialogs, and icon + text badges (never color alone).

---

## 9. Security Summary

A full security review is documented in **[`THREAT_MODEL.md`](./THREAT_MODEL.md)**. Key controls enforced in code:

- **Strict `.strict()` Zod Validation** on every API route (`server.ts`) rejecting unexpected keys, oversized memos, and PII patterns (phone numbers / emails).
- **Mainnet Refusal Guardrails:** Refuses NWC strings, relay network info (`bitcoin`/`mainnet`), and returned invoices starting with `lnbc` (disconnected immediately with `MAINNET_REFUSED`).
- **Session-RAM NWC Secret Handling:** Connection strings live only in server RAM during the session—never in `localStorage`, browser storage, logs, or Gemini prompts.
- **Global Log Scrubber:** Intercepts stdout/stderr logging to redact `nostr+walletconnect://`, `secret=`, hex keys, `nsec1`, `AIza`, BOLT11 strings, emails, and phone numbers.
- **Per-IP Rate Limiting & Security Headers:** Sliding-window per-IP limiters (`429 Retry-After`), restrictive `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `COOP`, and `no-store` cache control on API routes.

---

## 10. Honest Limitations

1. **Single-Container Session Memory for NWC:** Because there is no database, an active Real Mode NWC session resides in Node.js process RAM. For multi-user public hosting of Real Mode simultaneously, users should run isolated container instances or run locally; Practice Mode requires zero server secrets and scales statelessly.
2. **Testnet Confirmation vs. Real Lightning Edge Cases:** Practice Mode deterministically teaches core mechanics (expiry, inbound liquidity, multi-hop fees), whereas live Lightning channels can also fail due to temporary routing path outages or offline mobile nodes.
3. **No Cryptographic BOLT11 Verification in Browser:** In Real Mode Lesson 1, the learner's second external test wallet is responsible for decoding and confirming invoice amount and destination before payment.
4. **LLM Availability & Nuance:** When `GEMINI_API_KEY` is absent, throttled, or Data Saver is active, dialogue falls back to curated scripted lines; AI responses are display-only and never execute wallet actions.

---

## 11. Metrics to Track (For Pilot Rollout)

*(Note: No pilot telemetry has been invented or collected in this offline-friendly prototype; these are the privacy-preserving, non-PII metrics designed for a field pilot with West African vendor cohorts.)*

- **Lesson Completion Funnel (`lesson_started` -> `lesson_completed`):** Track drop-off per lesson (Lessons 1 through 6) to spot where explanations—such as Lesson 4 inbound liquidity or Lesson 5 routing—need clearer analogies.
- **Scam-Quiz & Counter-Scene Accuracy (`scam_scene_first_try_correct`, `quiz_score`):** Measure first-attempt detection rate across the 3 scams (wrong amount, "pay first to receive", phishing link) and 2-question checks.
- **Hint & Coach Reliance (`hints_used_per_lesson`, `coach_questions_by_topic`):** Identify which concepts trigger the most *"Why did that happen?"* questions so core lesson copy can be improved.
- **Data Saver & Offline Usage Rate (`data_saver_enabled_pct`, `offline_practice_sessions`):** Track how often learners rely on Data Saver or Service Worker offline mode to guide future asset budgets.
- **Language Split (`lang_fr` vs `lang_en`):** Guide prioritization of future West African local language translations (e.g., Wolof, Hausa, Yoruba, Bambara).

---

## 12. Next Iteration

1. **West African Local Languages & Audio Voiceovers:** Add optional compressed voice packs for Wolof, Bambara, Hausa, and Yoruba alongside French and English for vendors with lower literacy in colonial languages.
2. **Guided Real-Mode Onboarding Wizard:** Step-by-step Mutinynet faucet helper + pre-scoped read/receive NWC link generator inside an educational sandbox.
3. **Merchant Receipt & Daily Tally Mini-Game:** Let learners run a 5-customer rush-hour market shift mixing normal sales, expired invoices, low-liquidity channels, and scam attempts in a timed round.
4. **Anonymous Opt-In Cohort Telemetry:** Lightweight beacon endpoint (zero PII, zero wallet data) so local Bitcoin educator meetups can measure lesson drop-off and quiz accuracy across workshops.

---

## Credits & License

- **Credits:** The concept for **Marché Éclair** was inspired by the idea of making complex payment systems understandable through a familiar market game. All application code, market SVG illustrations, simulated wallet engine, bilingual scripts, and security architecture were written originally from scratch for this project, with **no code reused** from other projects.
- **License:** Released under the [MIT License](./LICENSE).
