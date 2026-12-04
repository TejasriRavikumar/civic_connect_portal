const aiService = require("./ai.service");
const chatService = require("../chat/chat.service");

async function classify(req, res, next) {
  try {
    const { text, language } = req.body;
    const urgency = await aiService.classifyUrgency(text, language);
    res.json({ urgency });
  } catch (err) {
    next(err);
  }
}

async function summarize(req, res, next) {
  try {
    const messages = await chatService.getMessages(req.params.complaintId);
    if (!messages.length) {
      return res.status(400).json({ message: "No conversation to summarize yet" });
    }
    const report = await aiService.generateComplaintSummary(messages);
    res.json(report);
  } catch (err) {
    next(err);
  }
}

async function intake(req, res, next) {
  try {
    const { conversation } = req.body;
    if (!Array.isArray(conversation) || conversation.length === 0) {
      return res.status(400).json({ message: "Conversation is required" });
    }
    const result = await aiService.conductIntake(conversation);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = { classify, summarize, intake };