import Joi from "joi";

export const createSwapRequestSchema = Joi.object({
  mySlotId: Joi.string().required(),
  theirSlotId: Joi.string().required()
});

export const respondSwapSchema = Joi.object({
  accepted: Joi.boolean().required()
});
