/*
# Put all iPhones under the Electronics category

1. Changes
- Moves every iPhone row into the `Electronics` category. The iPhone series (11 Series, 12 Series ...)
  is now worked out on the website from the product name and used as the Model filter.
- Restores the original category list on `products`.

2. Safety
- Safe to run more than once. No rows are deleted.
*/

ALTER TABLE products DROP CONSTRAINT IF EXISTS products_category_check;

UPDATE products SET category = 'Electronics' WHERE slug LIKE 'iphone-%';

ALTER TABLE products ADD CONSTRAINT products_category_check CHECK (category IN (
  'Electronics',
  'Tea & Ceramics',
  'Textiles & Fashion',
  'Home & Kitchen',
  'Tools & Industrial',
  'Beauty & Wellness'
)) NOT VALID;
