import express from "express";
import { env } from "./config/env.js";
import "./redis/index.js";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes.js";
import urlRoutes from "./routes/url.routes.js";
import domainRoutes from "./routes/domain.routes.js";
import redirectRoutes from "./routes/redirect.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";

const app = express();
app.set("trust proxy", Number(env.TRUST_PROXY ?? 0));
app.use(express.json());
app.use(cookieParser());
app.use((req, res, next) => {
  const origin = req.headers.origin;
  const allowedOrigins = (env.FRONTEND_ORIGIN ?? "").split(",").map((value) => value.trim().replace(/\/$/, "")).filter(Boolean);
  if (origin && allowedOrigins.includes(origin.replace(/\/$/, ""))) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,DELETE,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    if (req.method === "OPTIONS") return res.sendStatus(204);
  }
  next();
});

app.use("/api/auth", authRoutes);
app.use("/api/urls", urlRoutes);
app.use("/api/domains", domainRoutes);
app.get("/health", (req, res) => {
  res.json({ status: "ok", base_url: env.BASE_URL });
});
app.use("/", redirectRoutes);
app.use(errorHandler);

app.listen(env.PORT, () => {
  console.log(`Server running on ${env.BASE_URL}`);
});
