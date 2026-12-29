/* Optional previous price, so the shop can show "Save $X" like BackMarket. Safe to run more than once. */
ALTER TABLE products ADD COLUMN IF NOT EXISTS compare_at_cents integer CHECK (compare_at_cents IS NULL OR compare_at_cents >= 0);
