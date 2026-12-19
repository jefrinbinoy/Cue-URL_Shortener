import {pgTable,bigint,varchar,text,integer,timestamp,boolean,date,primaryKey,index,jsonb} from 'drizzle-orm/pg-core'

export interface RoutingRule {
  type: "country" | "device";
  match: string;       // e.g., "US", "IN" for country (ISO-2 uppercase) or "mobile", "tablet", "desktop"
  destination: string; // valid http:// or https:// target URL
}

export const users =  pgTable(
    "users",
    {
        id: bigint("id", {mode: "number"}).primaryKey().generatedAlwaysAsIdentity(),
        fullName: varchar("full_name", { length: 120 }).notNull().default(""),
        email: varchar("email", {length: 255}).notNull().unique(),
        passwordhash: text("password_hash").notNull(),
        emailVerified: boolean("email_verified").notNull().default(false),
        createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    }
)

export const customDomains = pgTable(
  "custom_domains",
  {
    id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    userId: bigint("user_id", { mode: "number" }).notNull().references(() => users.id, { onDelete: "cascade" }),
    domain: varchar("domain", { length: 255 }).notNull().unique(),
    verificationToken: varchar("verification_token", { length: 64 }).notNull(),
    verified: boolean("verified").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  }
);

export const urls = pgTable(
    "urls", 
    {
        id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
        userId: bigint("user_id", { mode: "number" }).notNull().references(() => users.id, { onDelete: "cascade" }),
        domainId: bigint("domain_id", { mode: "number" }).references(() => customDomains.id, { onDelete: "set null" }),
        shortCode: varchar("short_code", { length: 16 }).notNull().unique(),
        originalUrl: text("original_url").notNull(),
        passwordHash: text("password_hash"),
        routingRules: jsonb("routing_rules").$type<RoutingRule[]>().notNull().default([]),
        createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
        expiresAt: timestamp("expires_at", { withTimezone: true }),
})

// click events table
export const clickEvents = pgTable(
    "click_events",
    {
        id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
        linkId: bigint("link_id",{mode:"number"}).notNull().references(()=>urls.id,{onDelete:"cascade"}),
        clickedAt: timestamp("clicked_at",{withTimezone:true}).notNull().defaultNow(),
        country: varchar("country",{length:2}),
        city: varchar("city",{length:100}),
        device: varchar("device",{length:20}),
        browser: varchar("browser",{length:50}), 
        os: varchar("os",{length:50}), 
        referrer:text("referrer"), // url of the webpage where the user clicked your short link
        isUnique:boolean("is_unique").notNull().default(false), //stores the number of distinct people (visitors) who clicked that short link on that specific day
        ipHash: varchar("ip_hash",{length:64}).notNull(),
    },
    (table)=> [
        index("idx_click_events_link_clicked_at").on(table.linkId,table.clickedAt),
    ]
)

export const dailyStats = pgTable(
  "daily_stats",
  {
    linkId: bigint("link_id",{ mode: "number" }).notNull().references(() => urls.id, { onDelete: "cascade" }),
    date: date("date", { mode: "string" }).notNull(),
    totalClicks: integer("total_clicks").notNull().default(0),
    uniqueClicks: integer("unique_clicks").notNull().default(0),
  },
  (table) => [
    // Composite Primary Key: guarantees 1 row per link per day and enables fast ON CONFLICT upserts
    primaryKey({ columns: [table.linkId, table.date] }),
  ]
)

export type Url = typeof urls.$inferSelect
export type NewUrl = typeof urls.$inferInsert
export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
export type ClickEvent = typeof clickEvents.$inferSelect;
export type NewClickEvent = typeof clickEvents.$inferInsert;
export type DailyStat = typeof dailyStats.$inferSelect;
export type NewDailyStat = typeof dailyStats.$inferInsert;
export type CustomDomain = typeof customDomains.$inferSelect;