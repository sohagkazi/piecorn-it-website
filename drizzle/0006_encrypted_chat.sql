CREATE TABLE chat_keys (id TEXT PRIMARY KEY, public_jwk TEXT NOT NULL, created_at TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE chat_rooms (id TEXT PRIMARY KEY, key_id TEXT NOT NULL REFERENCES chat_keys(id), visitor_public TEXT NOT NULL, token_hash TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'open');
--> statement-breakpoint
CREATE TABLE chat_messages (seq INTEGER PRIMARY KEY AUTOINCREMENT, room_id TEXT NOT NULL REFERENCES chat_rooms(id), client_id TEXT NOT NULL, sender TEXT NOT NULL, iv TEXT NOT NULL, ciphertext TEXT NOT NULL, created_at TEXT NOT NULL, UNIQUE(room_id,client_id), UNIQUE(room_id,iv));
--> statement-breakpoint
CREATE INDEX chat_messages_room_seq ON chat_messages(room_id,seq);
--> statement-breakpoint
CREATE INDEX chat_rooms_updated ON chat_rooms(updated_at DESC);
