import { defineConfig } from 'drizzle-kit'
import dotenv from 'dotenv'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.resolve(__dirname, '.env') })

const databaseUrl = process.env["DATABASE_URL"]
if (!databaseUrl) {
    throw new Error("DATABASE_URL is missing in .env")
}

export default defineConfig({
    schema: "./db/schema.ts",
    out: "../drizzle",
    dialect: "postgresql",
    dbCredentials: {
        url: process.env.DATABASE_URL!,
    }
})
