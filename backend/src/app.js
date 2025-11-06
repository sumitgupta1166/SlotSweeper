import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
// import mongoSanitize from "express-mongo-sanitize";
import { sanitizeMiddleware } from "./middlewares/sanitizer.middleware.js";
// import xss from "xss-clean";
import { xssMiddleware } from "./middlewares/xss.middleware.js";

import eventRouter from "./routes/event.routes.js";
import authRouter from "./routes/auth.routes.js";
import swapRouter from "./routes/swap.routes.js";
import cookieParser from "cookie-parser";
import { errorHandler } from "./middlewares/error.middleware.js";

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: "*",
  })
);
app.use(express.json({ limit: "256kb" }));
app.use(sanitizeMiddleware);
app.use(express.urlencoded({ extended: true, limit: "256kb" }));
app.use(cookieParser());
app.use(xssMiddleware);

// app.use(mongoSanitize());
// app.use(xss());

const limiter = rateLimit({ windowMs: 1000 * 60, max: 200 }); // 200 requests per minute
app.use(limiter);

app.use("/api/auth", authRouter);
app.use("/api/events", eventRouter);
app.use("/api/swap", swapRouter);

app.get("/", (req, res) => res.send({ ok: true, message: "SlotSwapper API" }));

app.use(errorHandler);

export { app };
