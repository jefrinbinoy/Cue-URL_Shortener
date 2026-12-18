import type { RequestHandler } from "express";
import { getURLAnalytics } from "../services/analytics.service.js";

export const getURLAnalyticsController: RequestHandler = async (req,res,next) => {
  try {
    const userID = req.userID;
    if (userID === undefined) {
      return res.status(401).json({
        message: "User is not authenticated",
      });
    }

    const urlId = Number(req.params.id);
    if (!Number.isInteger(urlId) || urlId <= 0) {
      return res.status(400).json({
        message: "Invalid URL ID",
      });
    }

    const rawDays = req.query.days ? Number(req.query.days) : 30;
    const days = Number.isInteger(rawDays) && rawDays > 0 ? rawDays : 30;

    const analytics = await getURLAnalytics(urlId, userID, days);
    return res.status(200).json(analytics);
  } catch (err) {
    next(err);
  }
};
