function startOfDay(date = new Date()) {
  const normalized = new Date(date);
  normalized.setHours(0, 0, 0, 0);
  return normalized;
}

function startOfYear(date = new Date()) {
  return new Date(date.getFullYear(), 0, 1);
}

module.exports = {
  startOfDay,
  startOfYear
};
