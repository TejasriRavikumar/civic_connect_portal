const lostfoundService = require("./lostfound.service");

async function create(req, res, next) {
  try {
    const item = await lostfoundService.postItem(req.user.id, req.body);
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
}

async function list(req, res, next) {
  try {
    const { type, status } = req.query;
    const filters = {};
    if (type) filters.type = type;
    if (status) filters.status = status;
    const items = await lostfoundService.listItems(filters);
    res.json(items);
  } catch (err) {
    next(err);
  }
}

async function getOne(req, res, next) {
  try {
    const item = await lostfoundService.getItemById(req.params.itemId, req.user.id);
    if (!item) return res.status(404).json({ message: "Item not found" });
    res.json(item);
  } catch (err) {
    next(err);
  }
}

async function claim(req, res, next) {
  try {
    const claim = await lostfoundService.submitClaim(req.user.id, req.params.itemId, req.body);
    res.status(201).json(claim);
  } catch (err) {
    next(err);
  }
}

async function decide(req, res, next) {
  try {
    const claim = await lostfoundService.decideClaim(req.params.claimId, req.body.decision, req.user.id);
    res.json(claim);
  } catch (err) {
    next(err);
  }
}

async function exchangeDetails(req, res, next) {
  try {
    const details = await lostfoundService.getExchangeDetails(req.params.claimId, req.user.id);
    res.json(details);
  } catch (err) {
    next(err);
  }
}


module.exports = { create, list, getOne, claim, decide, exchangeDetails };