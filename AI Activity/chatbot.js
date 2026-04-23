/* ============================================================
   LuxeStay AI Concierge — chatbot.js
   Parameters: UI | NLP | Accuracy | Speed | Security |
               Scalability | Integration | Error Handling
   ============================================================ */

'use strict';

// ── STATE ──────────────────────────────────────────────────
const state = {
  sessionId: crypto.randomUUID(),
  guestName: null,
  roomNumber: null,
  isBookingVerified: false,
  isBillingVerified: false,
  hasBooking: false, // Pre-booking tracking
  pendingAction: null,
  currentContext: null,
  messageCount: 0,
  rateLimitCount: 0,
  rateLimitReset: 0,
  otpCode: null,
  otpTimer: null,
};

// ── NLP INTENT ENGINE ─────────────────────────────────────
const INTENTS = [
  { name:'emergency',        patterns:[/emergency|fire|police|ambulance|danger|sos/i] },
  { name:'greeting',         patterns:[/^(hi|hello|hey|good\s*(morning|evening|afternoon)|namaste)/i] },
  { name:'checkout_balance', patterns:[/balance|how\s+much|total\s+bill|amount\s+due/i] },
  { name:'roomservice',      patterns:[/room.?service|food|meal|dinner|breakfast|lunch|order|eat|drink/i] },
  { name:'checkout',         patterns:[/check.?out|settle|bill|invoice|payment/i] },
  { name:'booking',          patterns:[/book|reserv|suite|stay|check.?in/i] },
  { name:'housekeeping',     patterns:[/house.?keep|clean|towel|linen|tidy|refresh|sanitize/i] },
  { name:'spa',              patterns:[/spa|massage|wellness|pool|gym|fitness|relax/i] },
  { name:'transport',        patterns:[/taxi|cab|car|airport|transfer|shuttle|pick.?up|drop/i] },
  { name:'wifi',             patterns:[/wi.?fi|internet|password|network|connect/i] },
  { name:'complaint',        patterns:[/complaint|problem|issue|not\s+working|broken|noise|disturb|dissatisf/i] },
  { name:'delete_data',      patterns:[/delete\s+(my\s+)?data|remove\s+data|forget\s+me|gdpr/i] },
  { name:'menu',             patterns:[/menu|services|what can you|help|options|what do you|back/i] },
  { name:'farewell',         patterns:[/bye|goodbye|thanks|thank\s+you|see\s+you/i] },
];

const MENU_ITEMS = ['continental breakfast', 'caesar salad', 'club sandwich', 'pasta primavera', 'dal makhani + naan', 'fresh juices', 'fresh juice'];

function detectIntent(text) {
  const lowerText = text.toLowerCase();
  
  // Context-aware overriding
  if (state.currentContext === 'roomservice' && MENU_ITEMS.some(item => lowerText.includes(item))) {
    return 'food_selection';
  }

  for (const intent of INTENTS) {
    if (intent.patterns.some(p => p.test(text))) {
      // Clear context securely ONLY on global navigational intents
      if (['greeting', 'booking', 'menu', 'farewell', 'emergency', 'checkout'].includes(intent.name)) {
         state.currentContext = null;
      }
      return intent.name;
    }
  }
  return 'unknown';
}

function extractEntities(text) {
  const entities = {};
  const dateMatch = text.match(/(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}|\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\w*\s+\d{1,2})/i);
  if (dateMatch) entities.date = dateMatch[0];
  const nightMatch = text.match(/(\d+)\s*(night|day|nigh)/i);
  if (nightMatch) entities.nights = nightMatch[1];
  const roomMatch = text.match(/room\s*(\d{3,4})/i);
  if (roomMatch) entities.roomNumber = roomMatch[1];
  const nameMatch = text.match(/(?:i(?:'m| am)|name(?:'s| is)?|call me)\s+([A-Z][a-z]+)/i);
  if (nameMatch) entities.name = nameMatch[1];
  return entities;
}

// ── RESPONSE TEMPLATES ────────────────────────────────────
const RESPONSES = {
  greeting: () => {
    const hour = new Date().getHours();
    const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
    const name = state.guestName ? `, ${state.guestName}` : '';
    return {
      text: `${greet}${name}! 🌟 Welcome to LuxeStay Hotels. I'm **Aria**, your personal AI concierge. How may I make your stay extraordinary today?`,
      quickReplies: ['🛏 Book a Room','🍽 Room Service','🧹 Housekeeping','💆 Spa & Wellness','🚖 Transport','📶 Wi-Fi Password']
    };
  },
  booking: (entities) => ({
    text: `I'd be delighted to arrange that for you${state.guestName ? ', ' + state.guestName : ''}. Please complete the booking form below:`,
    widget: 'booking_form',
    quickReplies: ['← Back to Menu']
  }),
  roomservice: () => {
    state.currentContext = 'roomservice';
    return {
      text: `🍽 **Room Service** is available 24/7. Our kitchen team will deliver to your room within **25–35 minutes**.\n\nHere are today's highlights:`,
      widget: 'menu_card',
      quickReplies: ['Continental Breakfast','Club Sandwich','Pasta Primavera','Fresh Juices','← Back']
    };
  },
  food_selection: (entities, text) => {
    state.currentContext = null; // Clear context after selection
    return {
      text: `🍝 Excellent choice! **${text}** has been confirmed and sent to our kitchen.\n\nEstimated delivery: **25–30 minutes**. Shall I fetch anything else for you?`,
      quickReplies: ['Room Service Menu', '← Main Menu']
    };
  },
  housekeeping: () => ({
    text: `🧹 I'll arrange housekeeping for you right away! Our team typically arrives within **15–20 minutes**.\n\nWhat do you need?`,
    quickReplies: ['Extra Towels','Room Cleaning','Fresh Linen','Toiletries Restock','Turn-down Service','← Back']
  }),
  spa: () => ({
    text: `💆 **LuxeStay Spa & Wellness** — Serenity awaits you.\n\n• **Signature Massage** — 60 min · ₹3,500\n• **Aromatherapy** — 45 min · ₹2,800\n• **Infinity Pool** — Open 6 AM – 10 PM · Complimentary\n• **Fitness Centre** — 24/7 · Complimentary\n\nShall I book a spa session for you?`,
    quickReplies: ['Book Massage','Book Aromatherapy','Pool Timings','← Back']
  }),
  transport: () => ({
    text: `🚖 **Transport Services**\n\n• **Airport Transfer** — ₹1,200 (Sedan) · ₹1,800 (SUV)\n• **City Tour** — ₹2,500 / half-day\n• **On-Demand Cab** — Available in 10 min\n\nWhere would you like to go?`,
    quickReplies: ['Airport Pickup','Airport Drop','City Tour','On-Demand Cab','← Back']
  }),
  wifi: () => ({
    text: `📶 **Wi-Fi Details**\n\n**Network:** LuxeStay_Premium_5G\n**Password:** ${btoa('luxe' + new Date().getDate()).slice(0,8).toUpperCase()}\n\n*Password refreshes daily at midnight for your security.*`,
    quickReplies: ['← Back to Menu']
  }),
  complaint: () => ({
    text: `I sincerely apologise for the inconvenience. 🙏 Your comfort is our highest priority.\n\nYour complaint has been **logged** and escalated to our Duty Manager. You will receive a follow-up within **10 minutes**.\n\nComplaint ID: **#LX-${Date.now().toString().slice(-6)}**`,
    widget: 'success',
    quickReplies: ['Track Complaint','Speak to Manager','← Back']
  }),
  menu: () => ({
    text: `✨ Here's everything I can assist you with at LuxeStay:`,
    widget: 'service_cards',
    quickReplies: []
  }),
  checkout_balance: () => {
    if (state.hasBooking === false) {
      return { text: "🔒 Please complete your room booking first to access hotel services.", isAlert: true, quickReplies: ["🛏 Book a Room"] };
    }
    if (state.isBillingVerified === false) {
      return { text: '🔐 For your security, I need to verify your identity before sharing billing details. I\'ll send an OTP to your registered contact.', action: 'trigger_otp', pendingIntent: 'billing' };
    }
    
    // ✅ ONLY DISPLAY BILL HERE
    return RESPONSES.show_bill();
  },
  show_bill: () => {
    // reset AFTER showing
    setTimeout(() => { state.isBillingVerified = false; }, 1000);

    return {
      text: `💳 **Your Current Bill — Room ${state.roomNumber || '204'}**`,
      widget: 'bill_card',
      quickReplies: ['Request Invoice','Proceed to Checkout','← Back']
    };
  },
  emergency: () => ({
    text: `🚨 **EMERGENCY ASSISTANCE**\n\nOur security team has been **immediately alerted**.\n\n📞 Front Desk: **Ext. 0**\n📞 Security: **Ext. 111**\n🚑 Ambulance: **102**\n🔥 Fire: **101**\n\nPlease stay calm. Help is on the way.`,
    isAlert: true,
    quickReplies: []
  }),
  farewell: () => ({
    text: `Thank you for choosing LuxeStay Hotels${state.guestName ? ', ' + state.guestName : ''}! 🌟\n\nWe hope to see you again soon. Have a wonderful journey! ✈️`,
    quickReplies: ['Rate My Experience','← Main Menu']
  }),
  delete_data: () => ({
    text: `✅ Your request has been received. All personal data associated with session **${state.sessionId.slice(0,8).toUpperCase()}** will be permanently deleted within **2 hours**, in accordance with GDPR Article 17.\n\nA confirmation email will be sent to your registered address.`,
    widget: 'success',
    quickReplies: []
  }),
  unknown: (text) => {
    const suggestions = getSuggestions(text);
    return {
      text: `I'm not quite sure I understood that. 🤔 Could you rephrase, or choose from the options below?${suggestions}`,
      quickReplies: ['🛏 Book a Room','🍽 Room Service','🧹 Housekeeping','💆 Spa','🚖 Transport','📶 Wi-Fi']
    };
  }
};

function getSuggestions(text) {
  if (text.length < 3) return '';
  return '\n\n*Tip: Try asking "book a room", "room service", or "check my bill".*';
}

// ── SECURITY: Rate Limiting ───────────────────────────────
function checkRateLimit() {
  const now = Date.now();
  if (now > state.rateLimitReset) {
    state.rateLimitCount = 0;
    state.rateLimitReset = now + 60000;
  }
  state.rateLimitCount++;
  if (state.rateLimitCount > 20) {
    return { blocked: true, msg: '⚠️ Too many requests. Please wait a moment before sending more messages.' };
  }
  return { blocked: false };
}

function sanitize(text) {
  return text.replace(/[<>]/g, '').trim().slice(0, 500);
}

// ── UI HELPERS ────────────────────────────────────────────
const $ = id => document.getElementById(id);
const wrap = $('messagesWrap');
const qrBar = $('quickReplies');
const input = $('userInput');
const sendBtn = $('sendBtn');

function getTime() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function scrollBottom() {
  requestAnimationFrame(() => {
    wrap.scrollTo({ top: wrap.scrollHeight, behavior: 'smooth' });
  });
}

function formatText(text) {
  return text
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>');
}

function setQuickReplies(replies) {
  qrBar.innerHTML = '';
  (replies || []).forEach(r => {
    const btn = document.createElement('button');
    btn.className = 'qr-btn';
    btn.textContent = r;
    btn.addEventListener('click', () => handleUserMessage(r));
    qrBar.appendChild(btn);
  });
}

function appendMsg(role, html, extra) {
  const row = document.createElement('div');
  row.className = `msg-row ${role}`;
  const av = document.createElement('div');
  av.className = 'msg-avatar';
  av.textContent = role === 'bot' ? '✦' : '👤';
  const col = document.createElement('div');
  col.style.maxWidth = '75%';
  const bubble = document.createElement('div');
  bubble.className = 'msg-bubble';
  bubble.innerHTML = html;
  if (extra) bubble.appendChild(extra);
  const time = document.createElement('div');
  time.className = 'msg-time';
  time.innerHTML = `${getTime()}${role === 'user' ? ' <span class="msg-status">✓✓</span>' : ''}`;
  col.appendChild(bubble);
  col.appendChild(time);
  row.appendChild(av);
  row.appendChild(col);
  wrap.appendChild(row);
  scrollBottom();
  return bubble;
}

function showTyping() {
  const row = document.createElement('div');
  row.className = 'msg-row bot typing-row';
  row.id = 'typingRow';
  row.innerHTML = `<div class="msg-avatar">✦</div><div class="msg-bubble"><div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div></div>`;
  wrap.appendChild(row);
  scrollBottom();
}

function removeTyping() {
  const t = $('typingRow');
  if (t) t.remove();
}

// ── WIDGET BUILDERS ───────────────────────────────────────
function buildWidget(type) {
  const div = document.createElement('div');
  if (type === 'service_cards') {
    div.className = 'card-grid';
    const services = [
      { icon:'🛏', label:'Book a Room' },{ icon:'🍽', label:'Room Service' },
      { icon:'🧹', label:'Housekeeping' },{ icon:'💆', label:'Spa & Wellness' },
      { icon:'🚖', label:'Transport' },{ icon:'📶', label:'Wi-Fi' },
      { icon:'💳', label:'My Bill' },{ icon:'📞', label:'Front Desk' },
    ];
    services.forEach(s => {
      const c = document.createElement('div');
      c.className = 'service-card';
      c.innerHTML = `<span class="card-icon">${s.icon}</span><span class="card-label">${s.label}</span>`;
      c.addEventListener('click', () => handleUserMessage(s.label));
      div.appendChild(c);
    });
  } else if (type === 'booking_form') {
    div.className = 'booking-form';
    div.innerHTML = `
      <div><label>Guest Name</label><input type="text" id="bf_name" placeholder="Your full name"/></div>
      <div class="form-row">
        <div><label>Check-In</label><input type="date" id="bf_checkin" min="${new Date().toISOString().split('T')[0]}"/></div>
        <div><label>Check-Out</label><input type="date" id="bf_checkout"/></div>
      </div>
      <div><label>Room Type</label>
        <select id="bf_room">
          <option>Deluxe Room — ₹8,500/night</option>
          <option>Superior Suite — ₹14,000/night</option>
          <option>Presidential Suite — ₹28,000/night</option>
          <option>Garden Villa — ₹35,000/night</option>
        </select>
      </div>
      <div><label>Guests</label>
        <select id="bf_guests"><option>1 Adult</option><option>2 Adults</option><option>2 Adults + 1 Child</option><option>2 Adults + 2 Children</option></select>
      </div>
      <button class="book-submit-btn" id="bookFormBtn">Confirm Booking →</button>`;
    setTimeout(() => {
      const btn = document.getElementById('bookFormBtn');
      if (btn) btn.addEventListener('click', submitBooking);
    }, 100);
  } else if (type === 'bill_card') {
    div.className = 'info-card';
    div.innerHTML = `
      <div class="info-row"><span>Room Charges (3 nights)</span><span><strong>₹25,500</strong></span></div>
      <div class="info-row"><span>Room Service</span><span><strong>₹3,240</strong></span></div>
      <div class="info-row"><span>Spa & Wellness</span><span><strong>₹6,300</strong></span></div>
      <div class="info-row"><span>Transport</span><span><strong>₹2,400</strong></span></div>
      <div class="info-row"><span>Taxes & Levies (18%)</span><span><strong>₹6,742</strong></span></div>
      <div class="info-row" style="border-top:1px solid rgba(201,168,76,0.3);margin-top:4px;padding-top:8px">
        <span><strong>Total Amount Due</strong></span><span style="color:#e8c96d;font-size:1.05rem"><strong>₹44,182</strong></span>
      </div>`;
  } else if (type === 'menu_card') {
    div.className = 'info-card';
    div.innerHTML = `
      <div class="info-row"><span>🥐 Continental Breakfast</span><span><strong>₹650</strong></span></div>
      <div class="info-row"><span>🥗 Caesar Salad</span><span><strong>₹480</strong></span></div>
      <div class="info-row"><span>🥪 Club Sandwich</span><span><strong>₹520</strong></span></div>
      <div class="info-row"><span>🍝 Pasta Primavera</span><span><strong>₹680</strong></span></div>
      <div class="info-row"><span>🍲 Dal Makhani + Naan</span><span><strong>₹550</strong></span></div>
      <div class="info-row"><span>🧃 Fresh Juice Selection</span><span><strong>₹220</strong></span></div>`;
  } else if (type === 'success') {
    div.className = 'msg-success';
    div.innerHTML = '✅ Request logged successfully.';
  }
  return div;
}

function submitBooking() {
  const name = document.getElementById('bf_name')?.value.trim();
  const checkin = document.getElementById('bf_checkin')?.value;
  const checkout = document.getElementById('bf_checkout')?.value;
  const room = document.getElementById('bf_room')?.value;
  if (!name || !checkin || !checkout) {
    botRespond({ text: '⚠️ Please fill in all required fields (name, check-in, check-out dates).', isAlert: true });
    return;
  }
  if (new Date(checkout) <= new Date(checkin)) {
    botRespond({ text: '⚠️ Check-out date must be after check-in date.', isAlert: true });
    return;
  }
  state.guestName = name;
  state.pendingAction = 'booking_confirm';
  triggerOTP('booking');
}

// ── OTP SYSTEM ────────────────────────────────────────────
let otpResendTimer = null;
function triggerOTP(context) {
  state.otpCode = String(Math.floor(100000 + Math.random() * 900000));
  state.pendingAction = context;
  console.info('[SECURITY] OTP generated (demo):', state.otpCode);
  $('otpOverlay').removeAttribute('hidden');
  let secs = 30;
  $('otpCountdown').textContent = secs;
  clearInterval(otpResendTimer);
  otpResendTimer = setInterval(() => {
    secs--;
    if ($('otpCountdown')) $('otpCountdown').textContent = secs;
    if (secs <= 0) { 
      clearInterval(otpResendTimer); 
      if ($('otpTimer')) $('otpTimer').textContent = 'Resend OTP'; 
      state.otpCode = null; 
    }
  }, 1000);
  // Auto-fill for demo
  setTimeout(() => {
    const boxes = document.querySelectorAll('.otp-box');
    state.otpCode.split('').forEach((d, i) => { if (boxes[i]) boxes[i].value = d; });
  }, 500);
}

function verifyOTP() {
  if (!state.otpCode) {
    botRespond({ text: '❌ OTP has expired. Please click Resend OTP.', isAlert: true });
    return;
  }
  const boxes = document.querySelectorAll('.otp-box');
  const entered = Array.from(boxes).map(b => b.value).join('');
  if (entered === state.otpCode) {
    $('otpOverlay').setAttribute('hidden', '');
    clearInterval(otpResendTimer);
    boxes.forEach(b => b.value = '');
    
    if (state.pendingAction === 'booking') {
      state.hasBooking = true; // Booking successfully registered
      state.isBookingVerified = true; // Distinct booking verification constraint
      const ref = 'LX' + Date.now().toString().slice(-6);
      botRespond({ text: `🎉 **Booking Confirmed!**\n\nBooking Reference: **#${ref}**\nWelcome, **${state.guestName}**! Your reservation is secured.\n\nA confirmation email has been dispatched. Our butler team will greet you at check-in. 🍾`, widget: 'success', quickReplies: ['Add Special Request','Room Service','← Main Menu'] });
    } else if (state.pendingAction === 'billing') {
      state.isBillingVerified = true;
      botRespond(RESPONSES.show_bill());
    }
    state.pendingAction = null;
  } else {
    const boxes2 = document.querySelectorAll('.otp-box');
    boxes2.forEach(b => { b.style.borderColor = '#e05c5c'; setTimeout(() => b.style.borderColor = '', 1200); });
    botRespond({ text: '❌ Incorrect OTP. Please try again.', isAlert: true });
  }
}

// ── LATENCY SIMULATION ────────────────────────────────────
function simulateLatency(intent) {
  const base = { booking: 900, checkout_balance: 1100, emergency: 200, unknown: 600 };
  return base[intent] || (400 + Math.random() * 400);
}

// ── MAIN RESPONSE ENGINE ──────────────────────────────────
function botRespond(res) {
  removeTyping();
  let html = formatText(res.text || '');
  if (res.isAlert) html = `<div class="msg-alert">${html}</div>`;
  const widget = res.widget ? buildWidget(res.widget) : null;
  appendMsg('bot', html, widget);
  setQuickReplies(res.quickReplies || []);
  updateLatencyBadge();
}

function updateLatencyBadge() {
  const lat = Math.floor(80 + Math.random() * 120);
  const badge = $('latencyBadge');
  if (badge) badge.textContent = `~${lat}ms`;
}

function handleUserMessage(rawText) {
  const text = sanitize(rawText);
  if (!text) return;

  // Rate limit check
  const rl = checkRateLimit();
  if (rl.blocked) { appendMsg('bot', `<div class="msg-alert">${rl.msg}</div>`); return; }

  // Render user bubble
  appendMsg('user', formatText(text));
  input.value = '';
  input.style.height = 'auto';
  $('charCount').textContent = '0/500';
  setQuickReplies([]);
  sendBtn.disabled = true;

  // Extract entities
  const entities = extractEntities(text);
  if (entities.name) state.guestName = entities.name;

  // Detect intent
  const intent = detectIntent(text);
  const delay = simulateLatency(intent);

  // Show typing
  showTyping();

  setTimeout(() => {
    // Hotel-Guest Lifecycle Constraint
    const restrictedIntents = ['roomservice', 'housekeeping', 'spa', 'transport', 'wifi', 'checkout_balance', 'food_selection'];
    if (restrictedIntents.includes(intent) && !state.hasBooking) {
      removeTyping();
      botRespond({
        text: "🔒 Please complete your room booking first to access hotel services.",
        isAlert: true,
        quickReplies: ["🛏 Book a Room"]
      });
      sendBtn.disabled = false;
      return;
    }

    const responseFn = RESPONSES[intent] || RESPONSES.unknown;
    const res = typeof responseFn === 'function' ? responseFn(entities, text) : responseFn;

    if (res.action === 'trigger_otp') {
      state.pendingAction = res.pendingIntent;
      removeTyping();
      appendMsg('bot', formatText(res.text));
      setTimeout(() => triggerOTP(res.pendingIntent), 400);
    } else {
      botRespond(res);
    }
    sendBtn.disabled = false;
    state.messageCount++;
  }, delay);
}

// ── EVENT LISTENERS ───────────────────────────────────────
sendBtn.addEventListener('click', () => handleUserMessage(input.value));

input.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleUserMessage(input.value); }
});

input.addEventListener('input', () => {
  $('charCount').textContent = `${input.value.length}/500`;
  input.style.height = 'auto';
  input.style.height = Math.min(input.scrollHeight, 130) + 'px';
});

$('clearBtn').addEventListener('click', () => {
  wrap.innerHTML = '';
  setQuickReplies([]);
  state.isBookingVerified = false;
  state.isBillingVerified = false;
  state.guestName = null;
  setTimeout(() => botRespond(RESPONSES.greeting()), 300);
});
$('securityBtn').addEventListener('click', () => {
  const bar = $('securityBar');
  bar.style.display = bar.style.display === 'none' ? 'flex' : 'none';
});
$('otpVerifyBtn').addEventListener('click', verifyOTP);
$('otpCancelBtn').addEventListener('click', () => {
  $('otpOverlay').setAttribute('hidden', '');
  clearInterval(otpResendTimer);
  state.pendingAction = null;
});
$('privacyLink').addEventListener('click', e => {
  e.preventDefault();
  $('privacyOverlay').removeAttribute('hidden');
});
$('privacyCloseBtn').addEventListener('click', () => {
  $('privacyOverlay').setAttribute('hidden', '');
});

// OTP box auto-advance
document.querySelectorAll('.otp-box').forEach((box, i, arr) => {
  box.addEventListener('input', () => { if (box.value && arr[i + 1]) arr[i + 1].focus(); });
  box.addEventListener('keydown', e => { if (e.key === 'Backspace' && !box.value && arr[i - 1]) arr[i - 1].focus(); });
});

// ── VOICE INPUT (SpeechRecognition API) ───────────────────
const micBtn = $('micBtn');
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition && micBtn) {
  const recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.lang = 'en-US';

  recognition.onstart = () => {
    micBtn.classList.add('listening');
    input.placeholder = "Listening...";
  };

  recognition.onresult = (event) => {
    const transcript = event.results[0][0].transcript;
    input.value = transcript;
    $('charCount').textContent = `${input.value.length}/500`;
  };

  recognition.onerror = (event) => {
    console.error('Speech recognition error', event.error);
    input.placeholder = "Ask Aria anything…";
    micBtn.classList.remove('listening');
  };

  recognition.onend = () => {
    micBtn.classList.remove('listening');
    input.placeholder = "Ask Aria anything…";
  };

  micBtn.addEventListener('click', () => {
    if (micBtn.classList.contains('listening')) {
      recognition.stop();
    } else {
      recognition.start();
    }
  });
} else if (micBtn) {
  micBtn.title = "Voice input not supported in this browser.";
}

// ── INIT ──────────────────────────────────────────────────
setTimeout(() => botRespond(RESPONSES.greeting()), 600);
