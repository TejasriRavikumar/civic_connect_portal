// Given a category/urgency, returns the SLA deadline (3–5 days as per requirement)
function calculateSlaDeadline(urgency = "MEDIUM") {
  const now = new Date();
  const daysMap = {
    EMERGENCY: 1,
    HIGH: 3,
    MEDIUM: 4,
    LOW: 5,
  };
  const days = daysMap[urgency] || 4;
  now.setDate(now.getDate() + days);
  return now;
}

module.exports = { calculateSlaDeadline };