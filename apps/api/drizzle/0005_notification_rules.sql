CREATE TABLE "notification_rule" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"kind" text NOT NULL,
	"threshold" real,
	"min_severity" text,
	"location_id" uuid,
	"cooldown_minutes" integer DEFAULT 180 NOT NULL,
	"enabled" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "notification_rule_shape_check" CHECK (("notification_rule"."kind" = 'kp_at_least' and "notification_rule"."threshold" is not null and "notification_rule"."min_severity" is null and "notification_rule"."location_id" is null)
        or ("notification_rule"."kind" = 'indicator_at_least' and "notification_rule"."threshold" is not null and "notification_rule"."min_severity" is null and "notification_rule"."location_id" is not null)
        or ("notification_rule"."kind" = 'warning_at_least' and "notification_rule"."threshold" is null and "notification_rule"."min_severity" is not null and "notification_rule"."location_id" is not null))
);
--> statement-breakpoint
ALTER TABLE "location" ADD CONSTRAINT "location_id_user_unique" UNIQUE("id","user_id");--> statement-breakpoint
ALTER TABLE "notification_rule" ADD CONSTRAINT "notification_rule_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification_rule" ADD CONSTRAINT "notification_rule_location_owner_fk" FOREIGN KEY ("location_id","user_id") REFERENCES "public"."location"("id","user_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint