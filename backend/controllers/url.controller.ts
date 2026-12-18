import type { RequestHandler } from "express";
import { createShortURL, getUserURLs, deleteUserURL } from "../services/url.service.js";
import { env } from "../config/env.js";

export const createURLController: RequestHandler = async (req, res, next) => {
  try {
    const { originalURL, customCode, expiresAt, password, routingRules, domainId } = req.body;
    if (!originalURL || typeof originalURL !== "string") {
      return res.status(400).json({ message: "Error in URL" });
    }
    const userID = req.userID;
    if (userID === undefined) {
      return res.status(401).json({ message: "User is not authenticated" });
    }

    const parsedDomainId = typeof domainId === "number" && Number.isInteger(domainId) ? domainId : null;

    const created = await createShortURL(userID, originalURL, {
      ...(typeof customCode === "string" && customCode.trim() ? { customCode: customCode.trim() } : {}),
      expiresAt: typeof expiresAt === "string" && expiresAt.trim() ? expiresAt : null,
      password: typeof password === "string" && password.trim() ? password : null,
      ...(Array.isArray(routingRules) ? { routingRules } : {}),
      domainId: parsedDomainId,
    });

    const shortURL = created.customDomain
      ? `https://${created.customDomain}/${created.shortCode}`
      : `${env.BASE_URL}/${created.shortCode}`;

    return res.status(201).json({
      message: "URL creation successful",
      id: created.id,
      shortCode: created.shortCode,
      originalURL: created.originalUrl,
      expiresAt: created.expiresAt,
      hasPassword: Boolean(created.passwordHash),
      routingRules: created.routingRules,
      domainId: created.domainId,
      customDomain: created.customDomain,
      shortURL,
    });
  } catch (err) {
    next(err);
  }
};

export const getUserURLsController: RequestHandler = async (req, res, next) => {
  try {
    const userID = req.userID;
    if (userID === undefined) {
      return res.status(401).json({ message: "User is not authenticated" });
    }

    const urls = await getUserURLs(userID);
    return res.status(200).json({ urls });
  } catch (err) {
    next(err);
  }
};

export const deleteURLController: RequestHandler = async (req, res, next) => {
  try {
    const userID = req.userID;
    if (userID === undefined) {
      return res.status(401).json({ message: "User is not authenticated" });
    }

    const urlId = Number(req.params.id);
    if (!Number.isInteger(urlId) || urlId <= 0) {
      return res.status(400).json({ message: "Invalid URL ID" });
    }

    await deleteUserURL(urlId, userID);
    return res.status(200).json({ message: "URL deleted successfully" });
  } catch (err) {
    next(err);
  }
};