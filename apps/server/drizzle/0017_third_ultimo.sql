ALTER TABLE "players" ADD COLUMN "seat_key" uuid;--> statement-breakpoint
ALTER TABLE "species_progress" ADD COLUMN "line_grams" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "species_progress" ADD COLUMN "line_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "items_owned_once" ON "items" USING btree ("player_id","kind","content_id") WHERE "items"."kind" in ('rod', 'bobber', 'charm', 'boat', 'bag', 'habitat', 'look', 'flag', 'trap', 'net', 'key');