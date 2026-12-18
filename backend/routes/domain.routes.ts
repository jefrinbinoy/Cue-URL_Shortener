import { Router } from "express";
import { authenticateUser } from "../middleware/auth.middleware.js";
import { addDomainController, deleteDomainController, listDomainsController, verifyDomainController } from "../controllers/domain.controller.js";

const router = Router();
router.get("/", authenticateUser, listDomainsController);
router.post("/", authenticateUser, addDomainController);
router.post("/:id/verify", authenticateUser, verifyDomainController);
router.delete("/:id", authenticateUser, deleteDomainController);

export default router;
