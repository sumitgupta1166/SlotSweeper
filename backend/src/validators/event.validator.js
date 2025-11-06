import Joi from "joi";

export const createEventSchema = Joi.object({
  title: Joi.string().min(1).max(200).required(),
  startTime: Joi.date().required(),
  endTime: Joi.date().required(),
  status: Joi.string().valid("BUSY", "SWAPPABLE", "SWAP_PENDING").optional()
});

export const updateEventSchema = Joi.object({
  title: Joi.string().min(1).max(200).optional(),
  startTime: Joi.date().optional(),
  endTime: Joi.date().optional(),
  status: Joi.string().valid("BUSY", "SWAPPABLE", "SWAP_PENDING").optional()
});
