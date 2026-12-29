CREATE TABLE `reviews` (
	`id` text PRIMARY KEY NOT NULL,
	`worker` text NOT NULL,
	`author` text NOT NULL,
	`rating` integer NOT NULL,
	`body` text NOT NULL,
	`status` text NOT NULL,
	`created` integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE `workers` ADD `extra` text;