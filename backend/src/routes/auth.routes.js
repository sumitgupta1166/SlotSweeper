import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { signup, login, logout } from "../controllers/auth.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { signupSchema, loginSchema } from "../validators/auth.validator.js";
import { ApiError } from "../utils/ApiError.js";

const router = Router();

// simple Joi validation middleware
const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body);
  if (error) return next(new ApiError(400, error.details.map(d => d.message).join(", ")));
  next();
};

router.post("/signup", validate(signupSchema), asyncHandler(signup));
router.post("/login", validate(loginSchema), asyncHandler(login));
router.post("/logout", verifyJWT, logout);
export default router;
