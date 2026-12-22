ALTER TABLE "players" ADD COLUMN "find_hour" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "players" ADD COLUMN "finds" smallint DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "players" ADD COLUMN "burial" text;--> statement-breakpoint
ALTER TABLE "players" ADD COLUMN "chests" integer DEFAULT 0 NOT NULL;