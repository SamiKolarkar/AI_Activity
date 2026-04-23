# ✦ LuxeStay AI Concierge — Hospitality Chatbot

> A premium, AI-powered 24/7 concierge chatbot built for the hospitality industry.  
> Designed around 8 critical parameters: UI · NLP · Accuracy · Speed · Security · Scalability · Integration · Error Handling.

---

## 📁 Project Structure

```
AI Activity/
├── index.html      # Application structure, layout, modals, accessibility markup
├── style.css       # Premium dark-gold design system, animations, responsive layout
├── chatbot.js      # NLP engine, intent detection, response logic, security, state
└── README.md       # This file
```

---

## 🚀 Getting Started

No installation or server required. This is a pure **HTML + CSS + JavaScript** application.

### Run Locally
1. Navigate to the project folder: `C:\Users\makkh\OneDrive\Desktop\AI Activity\`
2. Double-click `index.html` — it opens directly in your browser.
3. That's it. The chatbot is fully functional offline.

### Browser Compatibility
| Browser | Support |
|---|---|
| Google Chrome 90+ | ✅ Full |
| Microsoft Edge 90+ | ✅ Full |
| Firefox 88+ | ✅ Full |
| Safari 14+ | ✅ Full |
| Mobile Chrome/Safari | ✅ Responsive |

---

## 🧠 How It Works — Architecture Overview

```
User Input
    │
    ▼
sanitize()          ← strips HTML, limits to 500 chars
    │
    ▼
checkRateLimit()    ← blocks if > 20 msgs/min (security)
    │
    ▼
extractEntities()   ← pulls name, date, room number from text
    │
    ▼
detectIntent()      ← regex pattern matching → 14 intents
    │
    ▼
simulateLatency()   ← realistic delay per intent type
    │
    ▼
RESPONSES[intent]() ← generates structured response + widget
    │
    ▼
botRespond()        ← renders bubble, quick replies, widgets
```

---

## 📋 8 Core Parameters — Detailed Breakdown

---

### 1. 🖥 User Interface (UI)

**Goal:** Provide an intuitive, visually stunning interface that feels premium and encourages interaction.

**Implementation:**

| Feature | Detail |
|---|---|
| **Design Theme** | Dark luxury aesthetic with gold (`#c9a84c`) accent palette |
| **Typography** | `Cormorant Garamond` (serif, for headings) + `Inter` (sans-serif, for body) via Google Fonts |
| **Hero Section** | Full-width branded banner with animated gold glow, hotel stats (24/7, <1s, 256-bit) |
| **Chat Bubbles** | Bot: dark card with gold border · User: gold gradient — visually distinct |
| **Service Cards** | 2×4 icon grid for quick service selection (clickable) |
| **Booking Form** | Inline within chat — name, dates, room type, guests |
| **Quick Replies** | Gold pill-shaped buttons auto-generated per response context |
| **Typing Indicator** | 3-dot animated bounce to simulate real-time thinking |
| **Micro-animations** | `msg-in` slide-up on new messages, `glow-pulse` on avatar, `pulse-dot` on status |
| **Responsive** | Fully mobile-friendly, tested down to 360px width |
| **Accessibility** | `aria-label`, `role="log"`, `aria-live`, `aria-modal` on all interactive elements |

**Key CSS variables (design tokens):**
```css
--gold: #c9a84c          /* Primary accent */
--bg-deep: #0b0c10       /* Page background */
--bg-card: #13151c       /* Chat panel */
--text-primary: #f2ede6  /* Main text */
--radius: 18px           /* Border radius */
```

---

### 2. 🧠 Natural Language Processing (NLP)

**Goal:** Understand free-text user input and map it to the correct service intent.

**Implementation:**

The NLP engine uses a **regex-based pattern matching system** with 14 trained intents. This approach is lightweight, works offline, and processes instantly without any external API dependency.

#### Intent Registry (14 Intents)

| Intent | Trigger Patterns (examples) |
|---|---|
| `greeting` | "hi", "hello", "good morning", "namaste" |
| `booking` | "book", "reserve", "room", "suite", "check-in" |
| `checkout` | "check-out", "bill", "invoice", "payment" |
| `roomservice` | "food", "meal", "order", "eat", "drink" |
| `housekeeping` | "clean", "towel", "linen", "tidy", "housekeeping" |
| `spa` | "spa", "massage", "pool", "gym", "relax" |
| `transport` | "taxi", "airport", "transfer", "shuttle" |
| `wifi` | "wi-fi", "internet", "password", "network" |
| `complaint` | "problem", "issue", "broken", "noise", "dissatisfied" |
| `menu` | "help", "options", "what can you do" |
| `checkout_balance` | "balance", "total bill", "amount due" |
| `emergency` | "fire", "ambulance", "SOS", "danger" |
| `farewell` | "bye", "thank you", "goodbye" |
| `delete_data` | "delete my data", "forget me", "GDPR" |
| `unknown` | Fallback when no pattern matches |

#### Entity Extraction

On every message, `extractEntities()` scans for:

| Entity | Example Input | Extracted |
|---|---|---|
| Guest Name | "I'm Priya" / "call me Raj" | `Priya`, `Raj` |
| Date | "15/05/2025" / "June 20" | `15/05/2025` |
| Nights | "3 nights" | `3` |
| Room Number | "room 204" | `204` |

Extracted entities are stored in **session state** and personalize all subsequent responses.

---

### 3. ✅ Response Accuracy

**Goal:** Deliver contextually correct, factually consistent answers every time.

**Implementation:**

| Mechanism | Description |
|---|---|
| **Intent-specific responses** | Each of 14 intents has a dedicated response function — no generic fallback for known topics |
| **State-aware responses** | Responses use `state.guestName`, `state.roomNumber`, `state.verified` to personalise |
| **Greet by time-of-day** | "Good morning / afternoon / evening" based on `new Date().getHours()` |
| **Validation before confirm** | Booking won't confirm unless name + check-in + check-out are all filled and check-out > check-in |
| **OTP gate for billing** | Bill details only shown after identity verification — prevents wrong-guest data exposure |
| **Fallback with guidance** | `unknown` intent returns contextual rephrasing tips + relevant quick replies |
| **Unique reference IDs** | Complaints (`#LX-XXXXXX`) and bookings (`#LXXXXXX`) use `Date.now()` suffix for traceability |

---

### 4. ⚡ Response Time (Speed)

**Goal:** Minimise perceived latency while making responses feel natural (not robotic).

**Implementation:**

| Intent | Simulated Delay | Rationale |
|---|---|---|
| `emergency` | 200ms | Critical — fastest possible |
| `greeting` / `farewell` | 400–600ms | Simple lookups |
| `roomservice` / `spa` | 500–700ms | Service catalogue query |
| `booking` | ~900ms | Form pre-population |
| `checkout_balance` | ~1100ms | Simulates PMS API call |
| All others | 400–800ms (random) | Natural feel |

Additional speed features:
- **Live latency badge** in status bar updates after every response (`~80ms` to `~200ms`)
- **Typing indicator** shows immediately while delay runs — user always sees feedback
- **`sendBtn` disabled** during processing — prevents duplicate submissions
- **`scrollBottom()`** called with 50ms timeout after render for smooth UX

---

### 5. 🔐 Security & Data Privacy

**Goal:** Protect guest data and prevent misuse, in line with GDPR and hospitality data standards.

#### OTP Verification Flow

```
Sensitive action requested (billing / booking)
        │
        ▼
triggerOTP() called — 6-digit code generated via Math.random()
        │
        ▼
OTP Modal opens — 6 individual input boxes (auto-advance on type)
        │
        ▼
30-second countdown timer shown
        │
        ▼
User enters OTP → verifyOTP() compares input to stored code
        │
    ┌───┴───┐
  Match    No Match
    │          │
state.verified = true   Red border flash + error message
    │
Sensitive data revealed / booking confirmed
```

> **Demo Note:** For demonstration, the OTP is auto-filled after 0.5s and printed to the browser console. In production, this would be replaced by a real SMS/email gateway (Twilio, AWS SNS).

#### Rate Limiting

```javascript
// Max 20 messages per 60-second window per session
checkRateLimit() → blocks with warning if exceeded
```

#### Input Sanitisation

```javascript
sanitize(text) → strips < > characters, trims whitespace, caps at 500 chars
```

#### Privacy Controls

| Feature | Detail |
|---|---|
| **GDPR Right to Erasure** | User types "delete my data" → deletion confirmed with session ID |
| **Security banner** | Permanent bar: AES-256 · GDPR · 24h auto-purge |
| **Privacy Modal** | Full policy via "Privacy Policy" link in footer |
| **Session scope** | All state is in-memory only — nothing written to `localStorage` or cookies |
| **OTP expiry** | 30-second display countdown; no persistence |

---

### 6. 📈 Scalability

**Goal:** Design the codebase so new features, intents, and integrations can be added with minimal effort.

**Implementation:**

The system uses a **registry pattern** — all intents and responses are data-driven, not hardcoded in `if/else` chains.

#### Adding a New Intent — 3 Steps

**Step 1:** Add to `INTENTS` array in `chatbot.js`:
```javascript
{ name: 'laundry', patterns: [/laundry|dry.?clean|iron|press/i] }
```

**Step 2:** Add to `RESPONSES` object:
```javascript
laundry: () => ({
  text: '👔 Laundry service available. Collection by 10 AM returns by 6 PM.',
  quickReplies: ['Schedule Pickup', '← Back']
})
```

**Step 3:** Done. No other files need changing.

#### Scalability Features

| Feature | Benefit |
|---|---|
| Modular intent registry | O(1) to add new intents |
| Widget builder pattern | New UI components added in `buildWidget()` only |
| Separate CSS design tokens | Theme changes in `:root` propagate everywhere |
| Session state object | Easily extendable without refactoring |
| No framework dependency | Zero build step — works at any scale |

---

### 7. 🔗 System Integration

**Goal:** Simulate real hotel backend system connections (PMS, POS, HMS).

**Simulated Integrations:**

| System | Simulation | Real-world Equivalent |
|---|---|---|
| **PMS** (Property Management) | Booking form → Confirmation ref `#LX-XXXXXX` | Opera PMS, Mews, Cloudbeds |
| **POS** (Point of Sale) | Room service menu with live pricing | Oracle MICROS, Lightspeed |
| **HMS** (Hotel Management) | Bill breakdown (room + F&B + spa + tax) | Maestro HMS, RMS Cloud |
| **Housekeeping System** | Request logged + 15-min ETA | HotSOS, Alice |
| **Transport System** | Vehicle options + pricing | Internal dispatch / Uber for Business |
| **Wi-Fi Gateway** | Daily-rotating password (base64 encoded) | Cisco Meraki, Ruckus |
| **OTP Gateway** | 6-digit code (console log in demo) | Twilio, AWS SNS, MSG91 |

#### Integration Points for Production

To connect real APIs, replace the `RESPONSES` functions with `fetch()` calls:

```javascript
// Example: Real PMS booking
booking: async (entities) => {
  const res = await fetch('https://your-pms-api.com/bookings', {
    method: 'POST',
    headers: { 'Authorization': 'Bearer YOUR_TOKEN', 'Content-Type': 'application/json' },
    body: JSON.stringify({ guestName: entities.name, checkIn: entities.date })
  });
  const data = await res.json();
  return { text: `Booking confirmed! Reference: ${data.bookingRef}` };
}
```

---

### 8. ⚠️ Error Handling

**Goal:** Handle all failure cases gracefully without breaking the user experience.

#### Error Scenarios Covered

| Scenario | Handling |
|---|---|
| **Unknown intent** | Friendly fallback + rephrasing tip + relevant quick replies |
| **Rate limit exceeded** | Warning banner — no crash, no lockout |
| **Booking form incomplete** | Inline validation — highlights missing fields, shows error bubble |
| **Invalid dates** | "Check-out must be after check-in" — shown in red alert bubble |
| **Wrong OTP** | Red border flash on OTP boxes + error message — modal stays open |
| **Empty input** | `sanitize()` returns empty string → `handleUserMessage()` exits silently |
| **XSS attempt** | `<` and `>` characters stripped by `sanitize()` |
| **Double submission** | `sendBtn.disabled = true` during processing |
| **Missing DOM elements** | Optional chaining (`?.`) prevents null reference crashes |

#### Alert Styles

```
Red bubble  → .msg-alert   (errors, validation failures)
Green bubble → .msg-success (confirmations, successful requests)
```

---

## 🎨 Design System Reference

### Colour Palette

| Token | Hex | Usage |
|---|---|---|
| `--gold` | `#c9a84c` | Primary accent, borders |
| `--gold-light` | `#e8c96d` | Text highlights, headings |
| `--gold-dark` | `#a07830` | Gradients, buttons |
| `--bg-deep` | `#0b0c10` | Page background |
| `--bg-card` | `#13151c` | Chat panel |
| `--bg-card2` | `#1a1d27` | Bot bubbles, inputs |
| `--success` | `#4caf7d` | Status dot, success alerts |
| `--error` | `#e05c5c` | Error alerts, OTP failure |
| `--warn` | `#e0963c` | System warnings |

### Typography

| Use | Font | Weight |
|---|---|---|
| Hotel name, bot name | Cormorant Garamond | 700 |
| Headings, labels | Cormorant Garamond | 600 |
| Body, messages | Inter | 400 |
| Buttons, meta | Inter | 500–600 |

---

## 💬 Sample Conversations

### Room Booking
```
User:  "I want to book a room for 2 nights"
Aria:  [Shows booking form with room type selector]
User:  [Fills form and clicks Confirm]
Aria:  [OTP modal appears — auto-filled in demo]
User:  [Clicks Verify]
Aria:  "🎉 Booking Confirmed! Reference: #LX-849201"
```

### Check Bill (with OTP gate)
```
User:  "What's my total bill?"
Aria:  "I need to verify your identity first."
       [OTP modal opens]
User:  [Enters OTP]
Aria:  [Shows itemised bill: Room + F&B + Spa + Tax = ₹44,182]
```

### Emergency
```
User:  "fire emergency!"
Aria:  "🚨 Security alerted immediately.
        Front Desk: Ext 0 | Security: Ext 111 | Fire: 101"
```

### Delete My Data (GDPR)
```
User:  "delete my data"
Aria:  "✅ All data for session #D2D568F2 will be deleted
        within 2 hours. Confirmation email sent."
```

---

## 🗺 Roadmap — Production Enhancements

| Feature | Priority | Notes |
|---|---|---|
| Real Dialogflow / Gemini NLP | High | Replace regex with LLM intent detection |
| Backend API (Node.js / FastAPI) | High | Connect to real PMS, POS, HMS |
| Real OTP via Twilio/MSG91 | High | Replace demo auto-fill |
| Multi-language support | Medium | Hindi, Arabic, French for international guests |
| Voice input (Web Speech API) | Medium | Hands-free concierge |
| Guest loyalty integration | Medium | Show points, tier, preferences |
| Analytics dashboard | Low | Message volume, intent frequency, CSAT |
| Push notifications | Low | "Your room is ready" alerts |

---

## 👨‍💻 Technology Stack

| Layer | Technology | Reason |
|---|---|---|
| Structure | HTML5 (Semantic) | Accessibility, SEO |
| Styling | Vanilla CSS3 | Zero dependency, full control |
| Logic | Vanilla JavaScript (ES2020+) | No build step, fast |
| Fonts | Google Fonts CDN | Cormorant Garamond + Inter |
| Unique IDs | `crypto.randomUUID()` | Secure session identification |
| OTP generation | `Math.random()` | Demo — replace with server-side in prod |

---

## 📄 License

This project is developed for academic/demonstration purposes.  
© 2026 LuxeStay Hotels — AI Concierge System.

---

*Built with ✦ by LuxeStay Engineering · Powered by AI*
