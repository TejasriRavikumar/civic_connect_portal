const creditService = require("./credit.service");

async function myCredits(req, res, next) {
  try {
    const credits = await creditService.getAuthorityCredits(req.user.id);
    res.json(credits);
  } catch (err) {
    next(err);
  }
}

async function leaderboard(req, res, next) {
  try {
    const board = await creditService.getDepartmentLeaderboard(req.user.departmentId);
    res.json(board);
  } catch (err) {
    next(err);
  }
}

module.exports = { myCredits, leaderboard };