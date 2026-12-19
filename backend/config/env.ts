import dotenv from "dotenv"
import path from "node:path";
import { fileURLToPath } from "node:url";

dotenv.config()
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, "../.env") });

const getEnvVariables = (key:string, defaultValue?:string): string =>{
    const value = process.env[key] ?? defaultValue
    if(!value){
        throw new Error(`Missing required environment variable: ${key}`)
    }
    return value
}

const PORT=Number(getEnvVariables("PORT", "4100"))
if (Number.isNaN(PORT)) {
  throw new Error("PORT must be a valid number");
}
export const env = {
    PORT: PORT,
    BASE_URL: getEnvVariables("BASE_URL", `http://localhost:${PORT}`),
    DATABASE_URL: getEnvVariables("DATABASE_URL"),
    IP_SALT: getEnvVariables("IP_SALT"),
    TRUST_PROXY: getEnvVariables("TRUST_PROXY"),
    FRONTEND_ORIGIN: process.env.FRONTEND_ORIGIN,
} as const
