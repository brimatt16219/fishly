ALTER TABLE "players" ADD COLUMN "inn" text;--> statement-breakpoint
ALTER TABLE "requests" ADD COLUMN "wants" text[] DEFAULT '{}'::text[] NOT NULL;--> statement-breakpoint
ALTER TABLE "requests" ADD COLUMN "since" timestamp with time zone;