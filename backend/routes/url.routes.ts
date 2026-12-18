// backend/routes/url.routes.ts
import { Router } from "express";
import { authenticateUser } from "../middleware/auth.middleware.js";
import { createURLController, deleteURLController, getUserURLsController } from "../controllers/url.controller.js";
import { getURLAnalyticsController } from "../controllers/analytics.controller.js";

const router = Router();

router.get("/", authenticateUser, getUserURLsController);
router.post("/", authenticateUser, createURLController);
router.get("/:id/analytics", authenticateUser, getURLAnalyticsController);
router.delete("/:id", authenticateUser, deleteURLController);

export default router;
