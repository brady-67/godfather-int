/*
# Restore iPhone series categories

1. Changes
- Puts every iPhone row back into its series category (iPhone XR, iPhone 11 Series ... iPhone 18 Series),
  which the shop groups and filters by.
- Restores the category list on `products` to match.

2. Safety
- Safe to run more than once. No rows are deleted.
*/

ALTER TABLE products DROP CONSTRAINT IF EXISTS products_category_check;

UPDATE products SET category = CASE
  WHEN slug LIKE 'iphone-xr%' THEN 'iPhone XR'
  WHEN slug ~ '^iphone-[0-9]+' THEN 'iPhone ' || substring(slug from '^iphone-([0-9]+)') || ' Series'
  ELSE category
END
WHERE slug LIKE 'iphone-%';

ALTER TABLE products ADD CONSTRAINT products_category_check CHECK (category IN (
  'iPhone XR',
  'iPhone 11 Series',
  'iPhone 12 Series',
  'iPhone 13 Series',
  'iPhone 14 Series',
  'iPhone 15 Series',
  'iPhone 16 Series',
  'iPhone 17 Series',
  'iPhone 18 Series'
)) NOT VALID;
