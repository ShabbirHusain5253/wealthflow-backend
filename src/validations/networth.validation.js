const Joi = require('joi');

const netWorthFilterSchema = Joi.object({
  filter: Joi.string().valid('1W', '1M', '6M', '1Y', 'YTD', 'MAX').optional()
});

module.exports = {
  netWorthFilterSchema
};
