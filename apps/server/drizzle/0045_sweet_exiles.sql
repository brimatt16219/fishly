CREATE TABLE "wood_stages" (
	"n" integer PRIMARY KEY NOT NULL,
	"given" integer DEFAULT 0 NOT NULL,
	"needs" integer NOT NULL,
	"began_at" timestamp with time zone DEFAULT now() NOT NULL
);
