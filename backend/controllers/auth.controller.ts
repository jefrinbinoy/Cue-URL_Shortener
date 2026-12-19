import { registerUser,loginUser, logoutUser,requestPasswordReset,resetUserPassword } from "../services/user.service.js";
import { createSession } from "../redis/index.js";
import type{ RequestHandler } from "express";
import { authenticateUser } from "../middleware/auth.middleware.js";
import { findUserById } from "../repositories/user.repository.js";
import type { CookieOptions } from "express";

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
        const user=await registerUser(email,password)
        const sessionID=await createSession(user.id)
        res.cookie("sessionID",sessionID,sessionCookieOptions())
        return res.status(201).json({ 
            message: "Registration Successful", 
            user
        })
    }  catch(err){
            next(err)
    }
}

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
