import { createUser, findUserByEmail,updateUserPassword } from "../repositories/user.repository.js"
import { consumePasswordResetToken, createPasswordResetToken,deleteSession } from "../redis/index.js"
import bcrypt from "bcrypt"
import { sendPasswordResetEmail } from "../utils/mailer.js";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";
import { validateEmail, validatePassword } from "../utils/validation.js";

export async function registerUser(email:string,password:string){ 
    const normalizedEmail = validateEmail(email)
    validatePassword(password)
    // check if existing user
    const isExistingUser = await findUserByEmail(normalizedEmail)
    if(isExistingUser){
        throw new AppError("Email already registered", 409)
    }

    // password hashing and creating a new user
    const passwordHash=await bcrypt.hash(password,12)
    const newUser=await createUser(normalizedEmail,passwordHash)
    
    const {id,email:userEmail,createdAt} = newUser
    return {id,email:userEmail,createdAt};
}

export async function loginUser(email:string,password:string){
    const normalizedEmail = validateEmail(email)
    const existingUser = await findUserByEmail(normalizedEmail)
    if (!existingUser) {
        throw new AppError("Invalid email or password", 401)
    }
    const userPasswordHash=existingUser.passwordhash
    const isValidPassword = await bcrypt.compare(password,userPasswordHash)
    if(!isValidPassword){ 
        throw new AppError("Invalid email or password", 401)
    }
    if (!existingUser.emailVerified) {
        throw new AppError("Email address is not verified", 403)
    }
    const { id, email: userEmail, createdAt } = existingUser;
    return {id,email: userEmail,createdAt}

}

export async function logoutUser(sessionID:string){
    await deleteSession(sessionID)
}

export async function requestPasswordReset(email: string): Promise<void> {
  const normalizedEmail = email.trim().toLowerCase();
  const user = await findUserByEmail(normalizedEmail);
  if (!user) {
    return;
  }
  const rawToken = await createPasswordResetToken(user.id);
  const clientOrigin = env.FRONTEND_ORIGIN ?? "http://localhost:5173";
  const resetUrl = `${clientOrigin}/reset-password?token=${encodeURIComponent(rawToken)}`;
  await sendPasswordResetEmail(user.email, resetUrl);
}

export async function resetUserPassword(rawToken: string, newPassword: string): Promise<void> {
  validatePassword(newPassword);

  const userId = await consumePasswordResetToken(rawToken);
  if (userId === null) {
    throw new AppError("Reset token is invalid or has expired", 400);
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);
  await updateUserPassword(userId, passwordHash);
}