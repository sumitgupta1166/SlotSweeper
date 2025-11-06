// src/middlewares/xss.middleware.js
import xss from "xss";

// Recursively sanitize objects
const xssSanitize = (obj) => {
  if (!obj || typeof obj !== "object") return;
  for (const key of Object.keys(obj)) {
    if (typeof obj[key] === "string") {
      obj[key] = xss(obj[key]);
    } else if (typeof obj[key] === "object") {
      xssSanitize(obj[key]);
    }
  }
};

// ✅ Express middleware to clean request bodies
export const xssMiddleware = (req, res, next) => {
  xssSanitize(req.body);
  // Skip req.query and req.params to avoid Express 5 getter issues
  next();
};
