ALTER TABLE "wood_stages" ADD COLUMN "of" text DEFAULT 'wood' NOT NULL;--> statement-breakpoint
ALTER TABLE "wood_stages" DROP CONSTRAINT "wood_stages_pkey";--> statement-breakpoint
ALTER TABLE "wood_stages" ADD CONSTRAINT "wood_stages_of_n_pk" PRIMARY KEY("of","n");
