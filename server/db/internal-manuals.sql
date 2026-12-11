CREATE TABLE IF NOT EXISTS pv_internal_manual_files (
  edition text NOT NULL,
  book text NOT NULL,
  asset text NOT NULL,
  mime text NOT NULL,
  content bytea NOT NULL,
  PRIMARY KEY (edition, book, asset)
);
