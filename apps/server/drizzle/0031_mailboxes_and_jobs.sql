CREATE TABLE "jobs" (
	"player_id" uuid NOT NULL,
	"town" text NOT NULL,
	"day" integer NOT NULL,
	"slot" smallint NOT NULL,
	"tag" text NOT NULL,
	"about" text,
	"goal" integer NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	"coins" integer NOT NULL,
	"xp" integer NOT NULL,
	"paid_at" timestamp with time zone,
	CONSTRAINT "jobs_player_id_town_day_slot_pk" PRIMARY KEY("player_id","town","day","slot"),
	CONSTRAINT "jobs_slot" CHECK ("jobs"."slot" between 0 and 7),
	CONSTRAINT "jobs_count" CHECK ("jobs"."goal" > 0 and "jobs"."count" between 0 and "jobs"."goal"),
	CONSTRAINT "jobs_pay" CHECK ("jobs"."coins" >= 0 and "jobs"."xp" >= 0)
);
--> statement-breakpoint
CREATE TABLE "letter_reads" (
	"player_id" uuid NOT NULL,
	"letter_id" integer NOT NULL,
	"opened_at" timestamp with time zone DEFAULT now() NOT NULL,
	"taken_at" timestamp with time zone,
	CONSTRAINT "letter_reads_player_id_letter_id_pk" PRIMARY KEY("player_id","letter_id")
);
--> statement-breakpoint
CREATE TABLE "letters" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "letters_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"key" text,
	"player_id" uuid,
	"joined_after" timestamp with time zone,
	"joined_before" timestamp with time zone,
	"title" text NOT NULL,
	"lines" text[] NOT NULL,
	"presents" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"written_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ends_at" timestamp with time zone,
	"recalled_at" timestamp with time zone,
	CONSTRAINT "letters_key_unique" UNIQUE("key"),
	CONSTRAINT "letters_lines" CHECK (cardinality("letters"."lines") between 1 and 8)
);
--> statement-breakpoint
ALTER TABLE "ledger" DROP CONSTRAINT "ledger_change_not_zero";--> statement-breakpoint
ALTER TABLE "jobs" ADD CONSTRAINT "jobs_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "letter_reads" ADD CONSTRAINT "letter_reads_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "letter_reads" ADD CONSTRAINT "letter_reads_letter_id_letters_id_fk" FOREIGN KEY ("letter_id") REFERENCES "public"."letters"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "letters" ADD CONSTRAINT "letters_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "letter_reads_letter" ON "letter_reads" USING btree ("letter_id");--> statement-breakpoint
CREATE INDEX "letters_player" ON "letters" USING btree ("player_id") WHERE "letters"."player_id" is not null;--> statement-breakpoint
ALTER TABLE "ledger" ADD CONSTRAINT "ledger_change_not_zero" CHECK ("ledger"."change" <> 0 or "ledger"."reason" like 'mended: %' or "ledger"."reason" like 'letter %');