-- Grant only after verifying the equipment purchase and the customer's named reader.
-- Removing the row revokes access on the next index or asset request.
CREATE TABLE IF NOT EXISTS pv_equipment_atlas_grants (
  customer_id uuid NOT NULL REFERENCES pv_customer_accounts(id) ON DELETE CASCADE,
  model text NOT NULL,
  PRIMARY KEY (customer_id, model)
);
