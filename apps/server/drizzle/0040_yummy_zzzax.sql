CREATE TABLE "server_notes" (
	"key" text NOT NULL,
	"field" text DEFAULT '' NOT NULL,
	"value" text NOT NULL,
	"until" timestamp with time zone,
	CONSTRAINT "server_notes_key_field_pk" PRIMARY KEY("key","field")
);
--> statement-breakpoint
CREATE TABLE "server_rooms" (
	"room_id" text PRIMARY KEY NOT NULL,
	"process_id" text NOT NULL,
	"name" text NOT NULL,
	"clients" integer NOT NULL,
	"max_clients" integer NOT NULL,
	"locked" boolean NOT NULL,
	"private" boolean NOT NULL,
	"unlisted" boolean NOT NULL,
	"public_address" text,
	"metadata" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "servers" (
	"id" text PRIMARY KEY NOT NULL,
	"address" text NOT NULL,
	"version" text NOT NULL,
	"players" integer DEFAULT 0 NOT NULL,
	"rooms" integer DEFAULT 0 NOT NULL,
	"busy" integer DEFAULT 0 NOT NULL,
	"leaving" boolean DEFAULT false NOT NULL,
	"started_at" timestamp with time zone DEFAULT now() NOT NULL,
	"seen_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "server_rooms_process" ON "server_rooms" USING btree ("process_id");