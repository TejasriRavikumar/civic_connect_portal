const prisma = require("../../config/db");

async function postItem(userId, data) {
  const { type, description, location, contactInfo, imageUrl } = data;
  return prisma.lostFoundItem.create({
    data: { type, description, location, contactInfo, imageUrl, postedById: userId },
  });
}

async function listItems(filters = {}) {
  return prisma.lostFoundItem.findMany({
    where: filters,
    orderBy: { createdAt: "desc" },
    include: { postedBy: { select: { name: true, phone: true } } },
  });
}

// Claims are only included in the response for the item's poster —
// a claimant's proof text/image is private between them and the poster.
async function getItemById(id, requestingUserId) {
  const item = await prisma.lostFoundItem.findUnique({
    where: { id },
    include: {
      postedBy: { select: { id: true, name: true, phone: true } },
      claims: {
        include: { claimant: { select: { id: true, name: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!item) return null;

 const isOwner = item.postedById === requestingUserId;
  if (!isOwner) {
    // Non-owners only see their OWN claim (if any) — never anyone else's
    const myClaim = item.claims.find((c) => c.claimantId === requestingUserId);
    return { ...item, claims: myClaim ? [myClaim] : [] };
  }

  return item;
}

async function submitClaim(userId, itemId, data) {
  const { proofText, proofImage } = data;
  return prisma.claim.create({
    data: { itemId, claimantId: userId, proofText, proofImage },
  });
}

// Only the person who POSTED the item may approve/reject claims on it
async function decideClaim(claimId, decision, requestingUserId) {
  const claim = await prisma.claim.findUnique({
    where: { id: claimId },
    include: { item: true },
  });

  if (!claim) {
    const err = new Error("Claim not found");
    err.statusCode = 404;
    throw err;
  }

  if (claim.item.postedById !== requestingUserId) {
    const err = new Error("Only the item's poster can decide this claim");
    err.statusCode = 403;
    throw err;
  }

  if (claim.status !== "PENDING") {
    const err = new Error("This claim has already been decided");
    err.statusCode = 409;
    throw err;
  }

  const updatedClaim = await prisma.claim.update({
    where: { id: claimId },
    data: { status: decision },
  });

  if (decision === "APPROVED") {
    await prisma.lostFoundItem.update({
      where: { id: claim.itemId },
      data: { status: "CLAIMED" },
    });
  }

  return updatedClaim;
}

// Only the finder or the approved claimant may view exchange details
async function getExchangeDetails(claimId, requestingUserId) {
  const claim = await prisma.claim.findUnique({
    where: { id: claimId },
    include: {
      claimant: { select: { id: true, name: true, phone: true, email: true } },
      item: {
        include: { postedBy: { select: { id: true, name: true, phone: true, email: true } } },
      },
    },
  });

  if (!claim || claim.status !== "APPROVED") {
    const err = new Error("Claim not approved yet");
    err.statusCode = 400;
    throw err;
  }

  const isFinder = claim.item.postedBy.id === requestingUserId;
  const isClaimant = claim.claimant.id === requestingUserId;

  if (!isFinder && !isClaimant) {
    const err = new Error("Not authorized to view these details");
    err.statusCode = 403;
    throw err;
  }

  return {
    finder: claim.item.postedBy,
    claimant: claim.claimant,
    itemLocation: claim.item.location,
  };
}

module.exports = { postItem, listItems, getItemById, submitClaim, decideClaim, getExchangeDetails };