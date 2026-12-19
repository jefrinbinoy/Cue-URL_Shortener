import { registerUser,loginUser, logoutUser,requestPasswordReset,resetUserPassword } from "../services/user.service.js";
import { createSession } from "../redis/index.js";
import type{ RequestHandler } from "express";
import { authenticateUser } from "../middleware/auth.middleware.js";
import { findUserById } from "../repositories/user.repository.js";
import type { CookieOptions } from "express";
import { randomBytes } from "node:crypto";
import { consumeEmailVerificationToken, createEmailVerificationToken, setEmailVerificationResendCooldown } from "../redis/index.js";
import { findUserByEmail, setUserEmailVerified } from "../repositories/user.repository.js";
import { sendEmailVerificationEmail } from "../utils/mailer.js";
import { normalizeEmail, validateEmail } from "../utils/validation.js";
import { AppError } from "../utils/AppError.js";
import { env } from "../config/env.js";

const sessionCookieOptions = (): CookieOptions => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/",
    maxAge: 60 * 60 * 1000,
});

const clearedSessionCookieOptions = (): CookieOptions => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/",
});

export const registerController: RequestHandler = async(req,res,next) => { 
    try{
        const {email,password} = req.body
        if(typeof email !== "string" || !email.trim() || typeof password !== "string" || !password.trim()){
            return res.status(400).json({
                message: "Email or Password missing"
            })
        }
        if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM) {
            throw new AppError("Email verification is not configured", 503)
        }
        const user=await registerUser(email,password)
        const rawToken = randomBytes(32).toString("base64url")
        await createEmailVerificationToken(user.id, rawToken)
        try {
            await sendEmailVerificationEmail(normalizeEmail(email), `${env.FRONTEND_ORIGIN?.split(",")[0]?.replace(/\/$/, "")}/verify-email?token=${encodeURIComponent(rawToken)}`)
        } catch {
            throw new AppError("Verification email could not be sent", 503)
        }
        return res.status(201).json({ 
            message: "Registration successful. Check your email to verify your account.",
        })
    }  catch(err){
            next(err)
    }
};

export const verifyEmailController: RequestHandler = async (req, res, next) => {
    try {
        const token = typeof req.query.token === "string" ? req.query.token : "";
        if (!token) throw new AppError("Verification token is invalid or has expired", 400);
        const userId = await consumeEmailVerificationToken(token);
        if (userId === null) throw new AppError("Verification token is invalid or has expired", 400);
        await setUserEmailVerified(userId);
        return res.status(200).json({ message: "Email verified successfully" });
    } catch (err) {
        next(err);
    }
};

export const resendVerificationController: RequestHandler = async (req, res, next) => {
    try {
        const email = typeof req.body.email === "string" ? normalizeEmail(req.body.email) : "";
        if (email) validateEmail(email);
        if (email) {
            const allowed = await setEmailVerificationResendCooldown(email);
            if (allowed) {
                const user = await findUserByEmail(email);
                if (user && !user.emailVerified) {
                    if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM) {
                        throw new AppError("Email verification is not configured", 503);
                    }
                    const rawToken = randomBytes(32).toString("base64url");
                    await createEmailVerificationToken(user.id, rawToken);
                    try {
                        await sendEmailVerificationEmail(email, `${env.FRONTEND_ORIGIN?.split(",")[0]?.replace(/\/$/, "")}/verify-email?token=${encodeURIComponent(rawToken)}`);
                    } catch {
                        throw new AppError("Verification email could not be sent", 503);
                    }
                }
            }
        }
        return res.status(200).json({ message: "If an account exists, a verification email will be sent." });
    } catch (err) {
        next(err);
    }
};

export const loginController: RequestHandler = async(req,res,next)=>{
    try{
        const {email,password} = req.body
        if(typeof email !== "string" || !email.trim() || typeof password !== "string" || !password.trim()){
            return res.status(400).json({
                message: "Email or Password missing"
            })
        }
        const {id,email:userEmail,createdAt}=await loginUser(email,password)
        const sessionID=await createSession(id)

        res.cookie("sessionID",sessionID,sessionCookieOptions())
        return res.status(200).json({message: "Login successful",
            user: {
                id,
                email: userEmail,
                createdAt
            }
        })
    }  
    catch(err){
        next(err)
    }
}


export const logoutController: RequestHandler = async (req, res, next) => {
    try {
        const sessionID = req.cookies.sessionID;

        if (sessionID) {
            await logoutUser(sessionID);
        }
        res.clearCookie("sessionID", clearedSessionCookieOptions());
        return res.status(200).json({
            message: "Logout successful"
        });
    } catch (err) {
        next(err);
    }
};


export const meController: RequestHandler = async (req, res, next) => {
    try{ 
        if(req.userID===undefined){
            return res.status(401).json({
                message: "User not authenticated"
            })
        }
        const userID = req.userID
        const result = await findUserById(userID)
        if (!result) {
            return res.status(404).json({
                message: "User does not exist"
            })
        }
        return res.status(200).json({
            user: {
                id: result.id,
                email: result.email,
                createdAt: result.createdAt
            }
        })
    }
    catch(err){ 
        next(err)
    }
};  


export const forgotPasswordController: RequestHandler = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({ message: "Email is required" });
    }
    await requestPasswordReset(email);
    return res.status(200).json({ message: "If an account exists for that email, a reset link has been sent." });
  } catch (err) {
    next(err);
  }
};

export const resetPasswordController: RequestHandler = async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    if (typeof token !== "string" || !token.trim() || typeof newPassword !== "string") {
      return res.status(400).json({ message: "Reset token and new password are required" });
    }
    await resetUserPassword(token.trim(), newPassword);
    return res.status(200).json({ message: "Password updated successfully. Please log in." });
  } catch (err) {
    next(err);
  }
};
