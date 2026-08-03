const Anthropic = require("@anthropic-ai/sdk");
const { ANTHROPIC_API_KEY } = require("../../config/env");

const client = ANTHROPIC_API_KEY ? new Anthropic({ apiKey: ANTHROPIC_API_KEY }) : null;

// ---- Fallback: rule-based urgency detection (used if no API key or call fails) ----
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

// ---- Language detection: script-based heuristic, no API call needed ----
const SCRIPT_RANGES = {
  hi: /[\u0900-\u097F]/, // Devanagari
  ta: /[\u0B80-\u0BFF]/, // Tamil
  te: /[\u0C00-\u0C7F]/, // Telugu
  kn: /[\u0C80-\u0CFF]/, // Kannada
};

async function detectLanguage(text) {
  for (const [code, regex] of Object.entries(SCRIPT_RANGES)) {
    if (regex.test(text)) return code;
  }
  return "en";
}

// ---- Urgency classification via Claude, with rule-based fallback ----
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

// ---- Structured report generation from a chat conversation ----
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

// Fallback used when the Anthropic API is unavailable (no key, no billing, or a failed call)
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
    aiGenerated: false, // frontend can use this to show "basic summary" instead of "AI summary"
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

module.exports = { classifyUrgency, detectLanguage, generateComplaintSummary };