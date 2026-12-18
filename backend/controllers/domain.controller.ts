import type { RequestHandler } from "express";
import { addCustomDomain, deleteUserDomain, getUserDomains, verifyCustomDomain } from "../services/domain.service.js";

export const listDomainsController: RequestHandler = async (req, res, next) => {
  try {
    if (req.userID === undefined) return res.status(401).json({ message: "Not authenticated" });
    const domains = await getUserDomains(req.userID);
    return res.status(200).json({ domains });
  } catch (err) {
    next(err);
  }
};

export const addDomainController: RequestHandler = async (req, res, next) => {
  try {
    if (req.userID === undefined) return res.status(401).json({ message: "Not authenticated" });
    const { domain } = req.body;
    if (typeof domain !== "string" || !domain.trim()) {
      return res.status(400).json({ message: "Domain is required" });
    }
    const created = await addCustomDomain(req.userID, domain);
    return res.status(201).json({ domain: created });
  } catch (err) {
    next(err);
  }
};

export const verifyDomainController: RequestHandler = async (req, res, next) => {
  try {
    if (req.userID === undefined) return res.status(401).json({ message: "Not authenticated" });
    const domainId = Number(req.params.id);
    if (!Number.isInteger(domainId) || domainId <= 0) {
      return res.status(400).json({ message: "Invalid domain ID" });
    }
    const verified = await verifyCustomDomain(domainId, req.userID);
    return res.status(200).json({ domain: verified });
  } catch (err) {
    next(err);
  }
};

export const deleteDomainController: RequestHandler = async (req, res, next) => {
  try {
    if (req.userID === undefined) return res.status(401).json({ message: "Not authenticated" });
    const domainId = Number(req.params.id);
    if (!Number.isInteger(domainId) || domainId <= 0) {
      return res.status(400).json({ message: "Invalid domain ID" });
    }
    await deleteUserDomain(domainId, req.userID);
    return res.status(200).json({ message: "Domain removed" });
  } catch (err) {
    next(err);
  }
};
