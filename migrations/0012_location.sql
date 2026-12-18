ALTER TABLE messages ADD COLUMN latitude REAL;
ALTER TABLE messages ADD COLUMN longitude REAL;
ALTER TABLE messages ADD COLUMN location_accuracy REAL;
ALTER TABLE messages ADD COLUMN location_address TEXT;
ALTER TABLE messages ADD COLUMN location_tracking INTEGER NOT NULL DEFAULT 0;
