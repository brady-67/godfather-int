/*
  # Electronics variants (BackMarket-style shop)

  Each sellable combination (e.g. iPhone 16 Pro, 256 GB, Black Titanium, Excellent) stays one normal product row
  with its own price and stock. These columns let the shop group rows into one model page with pickers.
  Safe to run more than once.
*/

ALTER TABLE products ADD COLUMN IF NOT EXISTS subcategory text;
ALTER TABLE products ADD COLUMN IF NOT EXISTS model text;
ALTER TABLE products ADD COLUMN IF NOT EXISTS trim_level text;
ALTER TABLE products ADD COLUMN IF NOT EXISTS storage text;
ALTER TABLE products ADD COLUMN IF NOT EXISTS color text;
ALTER TABLE products ADD COLUMN IF NOT EXISTS condition text;

CREATE INDEX IF NOT EXISTS products_model_idx ON products (category, subcategory, model);
