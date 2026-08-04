require("dotenv").config();
import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

export const app = express();

// Body parser
app.use(express.json({ limit: "50mb" }));
// Cookie parser
app.use(cookieParser());

// CORS config
let allowedOrigins: string[] = ["http://localhost:3000"];
if (process.env.ORIGIN) {
  try {
    if (process.env.ORIGIN.startsWith("[")) {
      allowedOrigins = JSON.parse(process.env.ORIGIN);
    } else {
      allowedOrigins = process.env.ORIGIN.split(",").map((o) => o.trim());
    }
  } catch (e) {
    allowedOrigins = [process.env.ORIGIN];
  }
}

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// ── Health check routes (Instantly available on startup) ──────────────────────
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({ success: true, message: "Healthy" });
});
app.get("/health", (req: Request, res: Response) => {
  res.status(200).json({ success: true, message: "Healthy" });
});

// ── Lazy load routes & middlewares to avoid blocking container startup ────────
export const initApp = async () => {
  const { rateLimit } = await import("express-rate-limit");
  
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    ipv6Subnet: 56,
  });

  app.use(limiter);

  // Dynamically import routes
  const userRoute = (await import("./routes/user.route")).default;
  const courseRoute = (await import("./routes/course.route")).default;
  const orderRoute = (await import("./routes/order.route")).default;
  const notificationRoute = (await import("./routes/notification.route")).default;
  const analyticsRoute = (await import("./routes/analytics.route")).default;
  const layoutRoute = (await import("./routes/layout.route")).default;
  const { ErrorMiddleware } = await import("./middleware/error");

  app.use(
    "/api/v1",
    userRoute,
    courseRoute,
    orderRoute,
    notificationRoute,
    analyticsRoute,
    layoutRoute,
  );

  // Unknown route
  app.use("*", (req: Request, res: Response, next: NextFunction) => {
    const err = new Error(`Route ${req.originalUrl} not found`) as any;
    err.statusCode = 404;
    next(err);
  });

  // Global Error handler
  app.use(ErrorMiddleware);
};
