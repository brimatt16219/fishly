ALTER TABLE "players" ADD COLUMN "can_remake" boolean DEFAULT false NOT NULL;--> statement-breakpoint
UPDATE "players" SET "can_remake" = true WHERE "look" IS NOT NULL;
