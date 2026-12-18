import type { RequestHandler } from "express";
import { redirectURL } from "../services/redirect.service.js";
import { extractClickMetaData } from "../utils/clickMetaData.js";
import { env } from "../config/env.js";

const DEFAULT_CACHE_SECONDS = 3600;

export const redirectController: RequestHandler = async (req, res, next) => {
  try {
    const { shortCode } = req.params;
    if (!shortCode || typeof shortCode !== "string") {
      return res.status(400).json({ message: "Invalid short code" });
    }

    const metadata = extractClickMetaData(req);
    const outcome = await redirectURL(shortCode, metadata, req.hostname);

    if (outcome.status === "password_required") {
      res.set("Cache-Control", "no-store");
      if (env.FRONTEND_ORIGIN) {
        return res.redirect(302, `${env.FRONTEND_ORIGIN}/unlock/${shortCode}`);
      }
      return res.status(401).json({ message: "Password required", requiresPassword: true });
    }

    const { originalUrl, expiresAt, routingRules } = outcome.target;

    if (routingRules.length > 0) {
      res.set("Cache-Control", "private, no-store");
    } else if (expiresAt) {
      const secondsRemaining = Math.floor((expiresAt.getTime() - Date.now()) / 1000);
      if (secondsRemaining > 0) {
        const maxAge = Math.min(secondsRemaining, DEFAULT_CACHE_SECONDS);
        res.set("Cache-Control", `public, max-age=${maxAge}`);
        res.set("Expires", expiresAt.toUTCString());
      } else {
        res.set("Cache-Control", "no-store");
      }
    } else {
      res.set("Cache-Control", `public, max-age=${DEFAULT_CACHE_SECONDS}`);
    }

    return res.redirect(302, originalUrl);
  } catch (err) {
    next(err);
  }
};

export const unlockRedirectController: RequestHandler = async (req, res, next) => {
  try {
    const { shortCode } = req.params;
    const { password } = req.body;
    if (!shortCode || typeof shortCode !== "string") {
      return res.status(400).json({ message: "Invalid short code" });
    }
    if (!password || typeof password !== "string") {
      return res.status(400).json({ message: "Password is required" });
    }

    const metadata = extractClickMetaData(req);
    const outcome = await redirectURL(shortCode, metadata, req.hostname, password);

    if (outcome.status === "password_required") {
      return res.status(401).json({ message: "Password is required" });
    }

    return res.status(200).json({ originalUrl: outcome.target.originalUrl });
  } catch (err) {
    next(err);
  }
};
