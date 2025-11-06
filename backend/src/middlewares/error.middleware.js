import { ApiError } from "../utils/ApiError.js";

export const errorHandler = (err, req, res, next) => {
  console.error(err);
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({ success: false, message: err.message, errors: err.errors });
  }
  // mongoose duplicate key
  if (err.name === "MongoServerError" && err.code === 11000) {
    return res.status(409).json({ success: false, message: "Duplicate key error", errors: err.keyValue });
  }
  return res.status(500).json({ success: false, message: err.message || "Internal Server Error" });
};
