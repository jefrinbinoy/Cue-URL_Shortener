import { db } from "../db/index.js";
import {users} from '../db/schema.js'
import {eq} from 'drizzle-orm'


export async function findUserByEmail(email:string) {
    const result = await db.select().from(users).where(eq(users.email,email)).limit(1)
    return result[0] ?? undefined
}

export async function createUser(email:string,passwordHash:string) {
    if(!email.trim() || !passwordHash.trim()){
        throw new Error("Email or Password is empty")
    }
    const [newUser] = await db.insert(users).values({
        email: email,
        passwordhash: passwordHash
    }).returning()
    if (!newUser) {
        throw new Error("Failed to create user");
    }
    return newUser;
}

export async function findUserById(uID:number) {
    const result = await db.select().from(users).where(eq(users.id,uID)).limit(1)
    return result[0] 
}

export async function setUserEmailVerified(userId: number) {
  await db.update(users).set({ emailVerified: true }).where(eq(users.id, userId));
}


export async function updateUserPassword(userId: number, passwordHash: string) {
  const [updated] = await db.update(users).set({ passwordhash: passwordHash }).where(eq(users.id, userId)).returning({ id: users.id, email: users.email });
  if (!updated) {
    throw new Error("Failed to update user password");
  }
  return updated;
}
