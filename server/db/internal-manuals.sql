CREATE TABLE IF NOT EXISTS pv_internal_manual_files (
  edition text NOT NULL,
  book text NOT NULL,
  asset text NOT NULL,
  mime text NOT NULL,
  content bytea NOT NULL,
  PRIMARY KEY (edition, book, asset)
);

CREATE TABLE IF NOT EXISTS pv_internal_manual_edits (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  edition text NOT NULL,
  book text NOT NULL,
  block_number integer NOT NULL,
  section_title text NOT NULL,
  previous_text text NOT NULL,
  revised_text text NOT NULL,
  staff_email text NOT NULL,
  edited_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS pv_internal_manual_edits_book_idx ON pv_internal_manual_edits (edition, book, id DESC);
