ALTER TABLE inquiries ADD COLUMN package_id TEXT;
--> statement-breakpoint
ALTER TABLE inquiries ADD COLUMN monthly_bdt INTEGER;
--> statement-breakpoint
ALTER TABLE inquiries ADD COLUMN consent_at TEXT;
--> statement-breakpoint
ALTER TABLE inquiries ADD COLUMN contact_preference TEXT;
--> statement-breakpoint
ALTER TABLE inquiries ADD COLUMN submission_key TEXT;
--> statement-breakpoint
CREATE UNIQUE INDEX inquiry_submission_key ON inquiries(submission_key);
