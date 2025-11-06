// // Simple custom sanitizer for Express 5 — replaces dangerous keys manually
// const sanitizeObject = (obj) => {
//   if (!obj || typeof obj !== "object") return;
//   for (const key in obj) {
//     if (key.startsWith("$") || key.includes(".")) {
//       const safeKey = key.replace(/^\$+/g, "").replace(/\./g, "_");
//       obj[safeKey] = obj[key];
//       delete obj[key];
//     }
//     if (typeof obj[safeKey || key] === "object") {
//       sanitizeObject(obj[safeKey || key]);
//     }
//   }
// };

// export const sanitizeMiddleware = (req, res, next) => {
//   sanitizeObject(req.body);
//   sanitizeObject(req.headers);
//   // we skip req.query to avoid Express 5 getter issue
//   next();
// };

// src/middlewares/sanitizer.middleware.js

// ✅ Custom sanitizer for Express 5 (no dependency)
const sanitizeObject = (obj) => {
  if (!obj || typeof obj !== "object") return;

  for (const key of Object.keys(obj)) {
    let safeKey = key;

    // If key starts with "$" or contains ".", rename it
    if (key.startsWith("$") || key.includes(".")) {
      safeKey = key.replace(/^\$+/g, "").replace(/\./g, "_");
      obj[safeKey] = obj[key];
      delete obj[key];
    }

    // Recursively sanitize nested objects
    if (typeof obj[safeKey] === "object" && obj[safeKey] !== null) {
      sanitizeObject(obj[safeKey]);
    }
  }
};

export const sanitizeMiddleware = (req, res, next) => {
  sanitizeObject(req.body);
  sanitizeObject(req.headers);
  // We skip req.query because in Express 5 it's read-only
  next();
};
