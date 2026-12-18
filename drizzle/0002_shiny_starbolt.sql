CREATE TABLE "click_events" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "click_events_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"link_id" bigint NOT NULL,
	"clicked_at" timestamp with time zone DEFAULT now() NOT NULL,
	"country" varchar(2),
	"city" varchar(100),
	"device" varchar(20),
	"browser" varchar(50),
	"os" varchar(50),
	"referrer" text,
	"is_unique" boolean DEFAULT false NOT NULL,
	"ip_hash" varchar(64) NOT NULL
);
--> statement-breakpoint
CREATE TABLE "daily_stats" (
	"link_id" bigint NOT NULL,
	"date" date NOT NULL,
	"total_clicks" integer DEFAULT 0 NOT NULL,
	"unique_clicks" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "daily_stats_link_id_date_pk" PRIMARY KEY("link_id","date")
);
--> statement-breakpoint
ALTER TABLE "click_events" ADD CONSTRAINT "click_events_link_id_urls_id_fk" FOREIGN KEY ("link_id") REFERENCES "public"."urls"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "daily_stats" ADD CONSTRAINT "daily_stats_link_id_urls_id_fk" FOREIGN KEY ("link_id") REFERENCES "public"."urls"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_click_events_link_clicked_at" ON "click_events" USING btree ("link_id","clicked_at");