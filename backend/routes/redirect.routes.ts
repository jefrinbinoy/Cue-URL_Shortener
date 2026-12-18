import { Router } from "express";
import { redirectController, unlockRedirectController } from "../controllers/redirect.controller.js";

const router = Router();

router.get("/:shortCode", redirectController);
router.post("/:shortCode/unlock", unlockRedirectController);
export default router;
