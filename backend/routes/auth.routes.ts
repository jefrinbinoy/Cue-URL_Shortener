import { Router } from "express";
import { loginController, logoutController, registerController, meController, forgotPasswordController, resetPasswordController, verifyEmailController, resendVerificationController } from "../controllers/auth.controller.js";
import { authenticateUser } from "../middleware/auth.middleware.js";
import { rateLimit } from "../middleware/rateLimit.js";

const router = Router();
router.post("/register", rateLimit("register", 5, 60 * 60 * 1000), registerController);
router.post("/login", rateLimit("login", 10, 15 * 60 * 1000), loginController);
router.post("/logout", logoutController);
router.get("/me", authenticateUser, meController);
router.post("/forgot-password", forgotPasswordController);
router.post("/reset-password", resetPasswordController);
router.get("/verify-email", verifyEmailController);
router.post("/resend-verification", rateLimit("resend-verification", 3, 60 * 60 * 1000), resendVerificationController);

export default router;