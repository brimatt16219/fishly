CREATE TABLE "altar_drawn" (
	"player_id" uuid NOT NULL,
	"enchant_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "altar_drawn_player_id_enchant_id_pk" PRIMARY KEY("player_id","enchant_id")
);
--> statement-breakpoint
CREATE TABLE "rod_enchants" (
	"player_id" uuid NOT NULL,
	"rod_id" text NOT NULL,
	"slot" smallint NOT NULL,
	"enchant_id" text NOT NULL,
	CONSTRAINT "rod_enchants_player_id_rod_id_slot_pk" PRIMARY KEY("player_id","rod_id","slot"),
	CONSTRAINT "rod_enchants_slot" CHECK ("rod_enchants"."slot" in (1, 2))
);
--> statement-breakpoint
CREATE TABLE "week_tasks" (
	"player_id" uuid NOT NULL,
	"week" integer NOT NULL,
	"slot" smallint NOT NULL,
	"kind_id" text NOT NULL,
	"about" text,
	"goal" integer NOT NULL,
	"count" integer DEFAULT 0 NOT NULL,
	"seen" text[] DEFAULT '{}'::text[] NOT NULL,
	"coins" integer NOT NULL,
	"xp" integer NOT NULL,
	"done_at" timestamp with time zone,
	CONSTRAINT "week_tasks_player_id_week_slot_pk" PRIMARY KEY("player_id","week","slot"),
	CONSTRAINT "week_tasks_slot" CHECK ("week_tasks"."slot" between 0 and 8),
	CONSTRAINT "week_tasks_count" CHECK ("week_tasks"."count" between 0 and "week_tasks"."goal"),
	CONSTRAINT "week_tasks_done" CHECK (("week_tasks"."done_at" is not null) = ("week_tasks"."count" = "week_tasks"."goal")),
	CONSTRAINT "week_tasks_pay" CHECK ("week_tasks"."coins" >= 0 and "week_tasks"."xp" >= 0 and "week_tasks"."goal" > 0)
);
--> statement-breakpoint
CREATE TABLE "weeks" (
	"player_id" uuid NOT NULL,
	"week" integer NOT NULL,
	"swaps" smallint DEFAULT 0 NOT NULL,
	"prizes" smallint DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "weeks_player_id_week_pk" PRIMARY KEY("player_id","week"),
	CONSTRAINT "weeks_swaps" CHECK ("weeks"."swaps" between 0 and 3),
	CONSTRAINT "weeks_prizes" CHECK ("weeks"."prizes" between 0 and 3)
);
--> statement-breakpoint
ALTER TABLE "players" ADD COLUMN "cards" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "altar_drawn" ADD CONSTRAINT "altar_drawn_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rod_enchants" ADD CONSTRAINT "rod_enchants_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "week_tasks" ADD CONSTRAINT "week_tasks_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "weeks" ADD CONSTRAINT "weeks_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;