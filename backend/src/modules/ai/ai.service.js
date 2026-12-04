const Anthropic = require("@anthropic-ai/sdk");
const { ANTHROPIC_API_KEY } = require("../../config/env");

const client = ANTHROPIC_API_KEY ? new Anthropic({ apiKey: ANTHROPIC_API_KEY }) : null;

// ---- Fallback: rule-based urgency detection ----
const EMERGENCY_KEYWORDS = [
  "fire", "attack", "assault", "bleeding", "unconscious", "weapon", "kidnap",
  "murder", "rape", "explosion", "life threat", "dying", "emergency",
];
const HIGH_KEYWORDS = [
  "urgent", "danger", "threat", "injured", "accident", "stolen", "robbery",
  "harassment", "missing child", "violence",
];

function ruleBasedUrgency(text) {
  const lower = text.toLowerCase();
  if (EMERGENCY_KEYWORDS.some((k) => lower.includes(k))) return "EMERGENCY";
  if (HIGH_KEYWORDS.some((k) => lower.includes(k))) return "HIGH";
  return "MEDIUM";
}

// ---- Language detection ----
const SCRIPT_RANGES = {
  hi: /[\u0900-\u097F]/,
  ta: /[\u0B80-\u0BFF]/,
  te: /[\u0C00-\u0C7F]/,
  kn: /[\u0C80-\u0CFF]/,
};

async function detectLanguage(text) {
  for (const [code, regex] of Object.entries(SCRIPT_RANGES)) {
    if (regex.test(text)) return code;
  }
  return "en";
}

// ---- Urgency classification ----
async function classifyUrgency(text, language = "en") {
  if (!client) {
    return ruleBasedUrgency(text);
  }

  try {
    const response = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 20,
      messages: [
        {
          role: "user",
          content: `You are classifying the urgency of a civic complaint filed by a citizen. The complaint may be in any Indian language. Read the text and respond with ONLY one word, no punctuation, no explanation: EMERGENCY, HIGH, MEDIUM, or LOW.

EMERGENCY = immediate danger to life (violence in progress, fire, medical crisis)
HIGH = serious but not immediately life-threatening (theft, harassment, accident just occurred)
MEDIUM = standard civic issue needing timely attention (broken infrastructure, ongoing nuisance)
LOW = minor or non-time-sensitive issue

Complaint text: "${text}"`,
        },
      ],
    });

    const raw = response.content[0]?.text?.trim().toUpperCase();
    const valid = ["EMERGENCY", "HIGH", "MEDIUM", "LOW"];
    return valid.includes(raw) ? raw : ruleBasedUrgency(text);
  } catch (err) {
    console.error("AI classification failed, falling back to rule-based:", err.message);
    return ruleBasedUrgency(text);
  }
}

// ---- Category inference (used by both summary and intake fallbacks) ----
const CATEGORY_KEYWORDS = {
  Police: ["theft", "robbery", "assault", "crime", "stolen", "attack"],
  "Women Safety": ["harassment", "stalk", "unsafe", "woman", "women"],
  "Cyber Crime": ["hack", "phishing", "fraud", "online", "otp", "scam"],
  Municipal: ["garbage", "waste", "water supply", "road", "streetlight", "drainage"],
  Sanitation: ["sewage", "trash", "sanitation", "dirty", "clog"],
};

function ruleBasedCategory(text) {
  const lower = text.toLowerCase();
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some((k) => lower.includes(k))) return category;
  }
  return "General";
}

// ---- Chat-to-report summary ----
function ruleBasedSummary(chatMessages) {
  const citizenMessages = chatMessages
    .filter((m) => m.sender?.role === "CITIZEN")
    .map((m) => m.message);

  const fullText = citizenMessages.join(" ");
  const summary = fullText.length > 280 ? fullText.slice(0, 280) + "..." : fullText || "No details provided yet.";

  return {
    summary,
    category: ruleBasedCategory(fullText),
    urgency: ruleBasedUrgency(fullText),
    keyDetails: citizenMessages.slice(0, 4),
    aiGenerated: false,
  };
}

async function generateComplaintSummary(chatMessages) {
  if (!client) {
    return ruleBasedSummary(chatMessages);
  }

  const transcript = chatMessages
    .map((m) => `${m.sender?.role || "user"}: ${m.message}`)
    .join("\n");

  try {
    const response = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 400,
      messages: [
        {
          role: "user",
          content: `Below is a chat conversation between a citizen and an assistant gathering details about a civic complaint. Read it and produce a structured report for the authority who will handle it.

Respond with ONLY valid JSON, no markdown formatting, no explanation, in exactly this shape:
{"summary": "2-3 sentence plain-language summary", "category": "best-guess category", "urgency": "EMERGENCY|HIGH|MEDIUM|LOW", "keyDetails": ["short bullet point", "short bullet point"]}

Conversation:
${transcript}`,
        },
      ],
    });

    const raw = response.content[0]?.text?.trim();
    const cleaned = raw.replace(/^```json\s*/i, "").replace(/```\s*$/, "").trim();
    const parsed = JSON.parse(cleaned);
    return { ...parsed, aiGenerated: true };
  } catch (err) {
    console.error("AI summary failed, falling back to rule-based:", err.message);
    return ruleBasedSummary(chatMessages);
  }
}

// ---- Conversational complaint intake (voice/chat assistant) ----
const INTAKE_CATEGORIES = ["Municipal", "Police", "Women Safety", "Cyber Crime", "Public Works", "Sanitation"];

function ruleBasedIntake(conversation) {
  const userTurns = conversation.filter((m) => m.role === "user").map((m) => m.text);

  if (userTurns.length === 0) {
    return { done: false, reply: "Please tell me what happened." };
  }
  if (userTurns.length === 1) {
    return { done: false, reply: "Where did this happen, and is anyone in immediate danger?" };
  }

  const fullText = userTurns.join(" ");
  return {
    done: true,
    title: fullText.slice(0, 60),
    description: fullText,
    category: ruleBasedCategory(fullText),
    reply: "Thank you. I've prepared your complaint — please review it before submitting.",
  };
}

async function conductIntake(conversation) {
  if (!client) {
    return ruleBasedIntake(conversation);
  }

  const transcript = conversation.map((m) => `${m.role}: ${m.text}`).join("\n");

  try {
    const response = await client.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 300,
      messages: [
        {
          role: "user",
          content: `You are a calm, patient assistant helping a citizen file a civic complaint by conversation. This is especially for emergencies or citizens who struggle with forms — keep questions extremely short and simple, ONE at a time, and respond in the SAME language the citizen is using (any Indian language or English). Never ask more than 4 questions total.

Once you have enough information (what happened, where, how urgent), respond with ONLY this JSON, no explanation, no markdown fences:
{"done": true, "title": "short title", "description": "1-3 sentence description", "category": "one of exactly: Municipal, Police, Women Safety, Cyber Crime, Public Works, Sanitation", "reply": "a short reassuring closing message in the citizen's language"}

If you still need more information, respond with ONLY this JSON:
{"done": false, "reply": "your next short question, in the citizen's language"}

Conversation so far:
${transcript}

Respond with ONLY the JSON.`,
        },
      ],
    });

    const raw = response.content[0]?.text?.trim();
    const cleaned = raw.replace(/^```json\s*/i, "").replace(/```\s*$/, "").trim();
    const parsed = JSON.parse(cleaned);

    if (parsed.done && !INTAKE_CATEGORIES.includes(parsed.category)) {
      parsed.category = ruleBasedCategory(parsed.description || "");
    }

    return parsed;
  } catch (err) {
    console.error("AI intake failed, falling back to rule-based:", err.message);
    return ruleBasedIntake(conversation);
  }
}

module.exports = {
  classifyUrgency,
  detectLanguage,
  generateComplaintSummary,
  conductIntake,
};