CREATE TABLE "furniture" (
	"id" uuid PRIMARY KEY NOT NULL,
	"player_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"paint" integer NOT NULL,
	"x" double precision,
	"z" double precision,
	"turn" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "furniture_spot" CHECK (("furniture"."x" is null) = ("furniture"."z" is null) and ("furniture"."x" is null) = ("furniture"."turn" is null))
);
--> statement-breakpoint
ALTER TABLE "furniture" ADD CONSTRAINT "furniture_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "furniture_player" ON "furniture" USING btree ("player_id");