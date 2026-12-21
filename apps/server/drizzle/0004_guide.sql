ALTER TABLE "players" ADD COLUMN "guide_step" smallint DEFAULT 0 NOT NULL;--> statement-breakpoint
-- Players saved before the guided first catch have no need of it.
UPDATE "players" SET "guide_step" = 999;
