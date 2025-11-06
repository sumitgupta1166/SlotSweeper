import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
  createSwapRequest,
  respondSwapRequest,
  incomingRequests,
  outgoingRequests
} from "../controllers/swap.controller.js";
import { createSwapRequestSchema, respondSwapSchema } from "../validators/swap.validator.js";
import { ApiError } from "../utils/ApiError.js";

const router = Router();

const validateBody = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body);
  if (error) return next(new ApiError(400, error.details.map(d => d.message).join(", ")));
  next();
};

router.use(verifyJWT);

router.get("/swappable-slots", createSwapRequest); // Will not be used; swappable endpoint is in events. (left intentionally blank)
router.post("/swap-request", validateBody(createSwapRequestSchema), createSwapRequest);
router.post("/swap-response/:requestId", validateBody(respondSwapSchema), respondSwapRequest);

router.get("/incoming", incomingRequests);
router.get("/outgoing", outgoingRequests);

export default router;
