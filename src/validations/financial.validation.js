const Joi = require('joi');

const createFinancialEntrySchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  amount: Joi.number().precision(2).min(0).required()
});

const updateFinancialEntrySchema = Joi.object({
  name: Joi.string().trim().min(2).max(100),
  amount: Joi.number().precision(2).min(0)
}).min(1);

module.exports = {
  createFinancialEntrySchema,
  updateFinancialEntrySchema
};
