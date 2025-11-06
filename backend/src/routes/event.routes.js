import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { createEvent, myEvents, updateEvent, deleteEvent, getSwappableSlots } from "../controllers/event.controller.js";
import { createEventSchema, updateEventSchema } from "../validators/event.validator.js";
import { ApiError } from "../utils/ApiError.js";

const router = Router();

const validateBody = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body);
  if (error) return next(new ApiError(400, error.details.map(d => d.message).join(", ")));
  next();
};

router.use(verifyJWT);

router.post("/", validateBody(createEventSchema), createEvent); // create
router.get("/my", myEvents); // get user's events
router.patch("/:id", validateBody(updateEventSchema), updateEvent);
router.delete("/:id", deleteEvent);

router.get("/swappable", getSwappableSlots); // GET /api/events/swappable

export default router;
