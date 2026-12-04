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

// Citizen has 48 hours to confirm or dispute a resolution before it auto-confirms
function calculateConfirmationDeadline() {
  const now = new Date();
  now.setHours(now.getHours() + 48);
  return now;
}

module.exports = { calculateSlaDeadline, calculateConfirmationDeadline };