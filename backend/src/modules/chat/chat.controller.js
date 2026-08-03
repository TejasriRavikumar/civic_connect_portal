const chatService = require("./chat.service");

async function history(req, res, next) {
  try {
    const messages = await chatService.getMessages(req.params.complaintId);
    res.json(messages);
  } catch (err) {
    next(err);
  }
}

module.exports = { history };