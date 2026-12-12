CREATE TABLE chat_read_state (room_id TEXT PRIMARY KEY REFERENCES chat_rooms(id), last_read_seq INTEGER NOT NULL DEFAULT 0);
