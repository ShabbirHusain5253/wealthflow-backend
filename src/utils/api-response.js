function buildApiResponse(success, message, data = null) {
  return {
    success,
    message,
    data
  };
}

module.exports = {
  buildApiResponse
};
