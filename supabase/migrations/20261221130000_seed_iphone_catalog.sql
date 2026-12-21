/*
# Add the iPhone catalog, organised by series

1. Categories
- Replaces the old shop categories with iPhone XR and iPhone 11 to 18 Series.

2. New Rows
- 56 iPhone models (XR to 17 Pro Max), each in its series category.
- Prices come from the KSH price list, converted to USD cents at 129 KES per USD
  (the rate the site uses), so they display as the exact KSh figure.
- Stock is a placeholder of 10 per model and images are generic phone stock photos.
  Edit both from the Admin page.

3. Safety
- Safe to run more than once, and safe if the earlier version of this file was already run:
  existing iPhone rows are moved into their series category and nothing is duplicated.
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

INSERT INTO products (slug, name, category, description, price_cents, stock, image_url, badge) VALUES
  ('iphone-xr-64gb', 'iPhone XR 64GB', 'iPhone XR', 'Apple iPhone XR 64GB. Shipped worldwide by Godfather International.', 15442, 10, 'https://images.unsplash.com/photo-1622058313814-42fc822dfb35?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-xr-128gb', 'iPhone XR 128GB', 'iPhone XR', 'Apple iPhone XR 128GB. Shipped worldwide by Godfather International.', 16372, 10, 'https://images.unsplash.com/photo-1591051679655-f5117ca9674a?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-xr-256gb', 'iPhone XR 256GB', 'iPhone XR', 'Apple iPhone XR 256GB. Shipped worldwide by Godfather International.', 18233, 10, 'https://images.unsplash.com/photo-1440141912360-d9eadee4f22e?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-xr-18-pro-128gb', 'iPhone XR (18 Pro) 128GB', 'iPhone XR', 'Apple iPhone XR (18 Pro) 128GB. Shipped worldwide by Godfather International.', 18233, 10, 'https://images.unsplash.com/photo-1622058313814-42fc822dfb35?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-xr-18-pro-256gb', 'iPhone XR (18 Pro) 256GB', 'iPhone XR', 'Apple iPhone XR (18 Pro) 256GB. Shipped worldwide by Godfather International.', 20465, 10, 'https://images.unsplash.com/photo-1591051679655-f5117ca9674a?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-18-pro-max-256gb', 'iPhone 18 Pro Max 256GB', 'iPhone 18 Series', 'Apple iPhone 18 Pro Max 256GB. Shipped worldwide by Godfather International.', 185116, 10, 'https://images.unsplash.com/photo-1440141912360-d9eadee4f22e?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-18-pro-max-512gb', 'iPhone 18 Pro Max 512GB', 'iPhone 18 Series', 'Apple iPhone 18 Pro Max 512GB. Shipped worldwide by Godfather International.', 213953, 10, 'https://images.unsplash.com/photo-1622058313814-42fc822dfb35?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-11-64gb', 'iPhone 11 64GB', 'iPhone 11 Series', 'Apple iPhone 11 64GB. Shipped worldwide by Godfather International.', 20093, 10, 'https://images.unsplash.com/photo-1591051679655-f5117ca9674a?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-11-128gb', 'iPhone 11 128GB', 'iPhone 11 Series', 'Apple iPhone 11 128GB. Shipped worldwide by Godfather International.', 21395, 10, 'https://images.unsplash.com/photo-1440141912360-d9eadee4f22e?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-11-256gb', 'iPhone 11 256GB', 'iPhone 11 Series', 'Apple iPhone 11 256GB. Shipped worldwide by Godfather International.', 23256, 10, 'https://images.unsplash.com/photo-1622058313814-42fc822dfb35?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-11-pro-64gb', 'iPhone 11 Pro 64GB', 'iPhone 11 Series', 'Apple iPhone 11 Pro 64GB. Shipped worldwide by Godfather International.', 24186, 10, 'https://images.unsplash.com/photo-1591051679655-f5117ca9674a?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-11-pro-256gb', 'iPhone 11 Pro 256GB', 'iPhone 11 Series', 'Apple iPhone 11 Pro 256GB. Shipped worldwide by Godfather International.', 26977, 10, 'https://images.unsplash.com/photo-1440141912360-d9eadee4f22e?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-11-pro-max-64gb', 'iPhone 11 Pro Max 64GB', 'iPhone 11 Series', 'Apple iPhone 11 Pro Max 64GB. Shipped worldwide by Godfather International.', 26977, 10, 'https://images.unsplash.com/photo-1622058313814-42fc822dfb35?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-11-pro-max-256gb', 'iPhone 11 Pro Max 256GB', 'iPhone 11 Series', 'Apple iPhone 11 Pro Max 256GB. Shipped worldwide by Godfather International.', 29395, 10, 'https://images.unsplash.com/photo-1591051679655-f5117ca9674a?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-12-128gb', 'iPhone 12 128GB', 'iPhone 12 Series', 'Apple iPhone 12 128GB. Shipped worldwide by Godfather International.', 24186, 10, 'https://images.unsplash.com/photo-1440141912360-d9eadee4f22e?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-12-256gb', 'iPhone 12 256GB', 'iPhone 12 Series', 'Apple iPhone 12 256GB. Shipped worldwide by Godfather International.', 26977, 10, 'https://images.unsplash.com/photo-1622058313814-42fc822dfb35?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-12-pro-128gb', 'iPhone 12 Pro 128GB', 'iPhone 12 Series', 'Apple iPhone 12 Pro 128GB. Shipped worldwide by Godfather International.', 29395, 10, 'https://images.unsplash.com/photo-1591051679655-f5117ca9674a?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-12-pro-256gb', 'iPhone 12 Pro 256GB', 'iPhone 12 Series', 'Apple iPhone 12 Pro 256GB. Shipped worldwide by Godfather International.', 31628, 10, 'https://images.unsplash.com/photo-1440141912360-d9eadee4f22e?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-12-pro-max-128gb', 'iPhone 12 Pro Max 128GB', 'iPhone 12 Series', 'Apple iPhone 12 Pro Max 128GB. Shipped worldwide by Godfather International.', 33488, 10, 'https://images.unsplash.com/photo-1622058313814-42fc822dfb35?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-12-pro-max-256gb', 'iPhone 12 Pro Max 256GB', 'iPhone 12 Series', 'Apple iPhone 12 Pro Max 256GB. Shipped worldwide by Godfather International.', 37209, 10, 'https://images.unsplash.com/photo-1591051679655-f5117ca9674a?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-13-128gb', 'iPhone 13 128GB', 'iPhone 13 Series', 'Apple iPhone 13 128GB. Shipped worldwide by Godfather International.', 30326, 10, 'https://images.unsplash.com/photo-1440141912360-d9eadee4f22e?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-13-256gb', 'iPhone 13 256GB', 'iPhone 13 Series', 'Apple iPhone 13 256GB. Shipped worldwide by Godfather International.', 33488, 10, 'https://images.unsplash.com/photo-1622058313814-42fc822dfb35?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-13-pro-128gb', 'iPhone 13 Pro 128GB', 'iPhone 13 Series', 'Apple iPhone 13 Pro 128GB. Shipped worldwide by Godfather International.', 40930, 10, 'https://images.unsplash.com/photo-1591051679655-f5117ca9674a?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-13-pro-256gb', 'iPhone 13 Pro 256GB', 'iPhone 13 Series', 'Apple iPhone 13 Pro 256GB. Shipped worldwide by Godfather International.', 44651, 10, 'https://images.unsplash.com/photo-1440141912360-d9eadee4f22e?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-13-pro-max-128gb', 'iPhone 13 Pro Max 128GB', 'iPhone 13 Series', 'Apple iPhone 13 Pro Max 128GB. Shipped worldwide by Godfather International.', 47442, 10, 'https://images.unsplash.com/photo-1622058313814-42fc822dfb35?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-13-pro-max-256gb', 'iPhone 13 Pro Max 256GB', 'iPhone 13 Series', 'Apple iPhone 13 Pro Max 256GB. Shipped worldwide by Godfather International.', 51163, 10, 'https://images.unsplash.com/photo-1591051679655-f5117ca9674a?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-13-pro-max-512gb', 'iPhone 13 Pro Max 512GB', 'iPhone 13 Series', 'Apple iPhone 13 Pro Max 512GB. Shipped worldwide by Godfather International.', 54884, 10, 'https://images.unsplash.com/photo-1440141912360-d9eadee4f22e?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-14-128gb', 'iPhone 14 128GB', 'iPhone 14 Series', 'Apple iPhone 14 128GB. Shipped worldwide by Godfather International.', 36279, 10, 'https://images.unsplash.com/photo-1622058313814-42fc822dfb35?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-14-256gb', 'iPhone 14 256GB', 'iPhone 14 Series', 'Apple iPhone 14 256GB. Shipped worldwide by Godfather International.', 40000, 10, 'https://images.unsplash.com/photo-1591051679655-f5117ca9674a?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-14-plus-128gb', 'iPhone 14 Plus 128GB', 'iPhone 14 Series', 'Apple iPhone 14 Plus 128GB. Shipped worldwide by Godfather International.', 39070, 10, 'https://images.unsplash.com/photo-1440141912360-d9eadee4f22e?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-14-plus-256gb', 'iPhone 14 Plus 256GB', 'iPhone 14 Series', 'Apple iPhone 14 Plus 256GB. Shipped worldwide by Godfather International.', 42791, 10, 'https://images.unsplash.com/photo-1622058313814-42fc822dfb35?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-14-pro-128gb', 'iPhone 14 Pro 128GB', 'iPhone 14 Series', 'Apple iPhone 14 Pro 128GB. Shipped worldwide by Godfather International.', 51721, 10, 'https://images.unsplash.com/photo-1591051679655-f5117ca9674a?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-14-pro-256gb', 'iPhone 14 Pro 256GB', 'iPhone 14 Series', 'Apple iPhone 14 Pro 256GB. Shipped worldwide by Godfather International.', 55442, 10, 'https://images.unsplash.com/photo-1440141912360-d9eadee4f22e?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-14-pro-max-128gb', 'iPhone 14 Pro Max 128GB', 'iPhone 14 Series', 'Apple iPhone 14 Pro Max 128GB. Shipped worldwide by Godfather International.', 56744, 10, 'https://images.unsplash.com/photo-1622058313814-42fc822dfb35?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-14-pro-max-256gb', 'iPhone 14 Pro Max 256GB', 'iPhone 14 Series', 'Apple iPhone 14 Pro Max 256GB. Shipped worldwide by Godfather International.', 60465, 10, 'https://images.unsplash.com/photo-1591051679655-f5117ca9674a?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-14-pro-max-512gb', 'iPhone 14 Pro Max 512GB', 'iPhone 14 Series', 'Apple iPhone 14 Pro Max 512GB. Shipped worldwide by Godfather International.', 66047, 10, 'https://images.unsplash.com/photo-1440141912360-d9eadee4f22e?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-15-128gb', 'iPhone 15 128GB', 'iPhone 15 Series', 'Apple iPhone 15 128GB. Shipped worldwide by Godfather International.', 49302, 10, 'https://images.unsplash.com/photo-1622058313814-42fc822dfb35?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-15-256gb', 'iPhone 15 256GB', 'iPhone 15 Series', 'Apple iPhone 15 256GB. Shipped worldwide by Godfather International.', 54884, 10, 'https://images.unsplash.com/photo-1591051679655-f5117ca9674a?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-15-plus-128gb', 'iPhone 15 Plus 128GB', 'iPhone 15 Series', 'Apple iPhone 15 Plus 128GB. Shipped worldwide by Godfather International.', 51163, 10, 'https://images.unsplash.com/photo-1440141912360-d9eadee4f22e?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-15-plus-256gb', 'iPhone 15 Plus 256GB', 'iPhone 15 Series', 'Apple iPhone 15 Plus 256GB. Shipped worldwide by Godfather International.', 56744, 10, 'https://images.unsplash.com/photo-1622058313814-42fc822dfb35?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-15-pro-128gb', 'iPhone 15 Pro 128GB', 'iPhone 15 Series', 'Apple iPhone 15 Pro 128GB. Shipped worldwide by Godfather International.', 60465, 10, 'https://images.unsplash.com/photo-1591051679655-f5117ca9674a?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-15-pro-256gb', 'iPhone 15 Pro 256GB', 'iPhone 15 Series', 'Apple iPhone 15 Pro 256GB. Shipped worldwide by Godfather International.', 66047, 10, 'https://images.unsplash.com/photo-1440141912360-d9eadee4f22e?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-15-pro-max-256gb', 'iPhone 15 Pro Max 256GB', 'iPhone 15 Series', 'Apple iPhone 15 Pro Max 256GB. Shipped worldwide by Godfather International.', 75349, 10, 'https://images.unsplash.com/photo-1622058313814-42fc822dfb35?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-15-pro-max-512gb', 'iPhone 15 Pro Max 512GB', 'iPhone 15 Series', 'Apple iPhone 15 Pro Max 512GB. Shipped worldwide by Godfather International.', 80930, 10, 'https://images.unsplash.com/photo-1591051679655-f5117ca9674a?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-16-128gb', 'iPhone 16 128GB', 'iPhone 16 Series', 'Apple iPhone 16 128GB. Shipped worldwide by Godfather International.', 66047, 10, 'https://images.unsplash.com/photo-1440141912360-d9eadee4f22e?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-16-256gb', 'iPhone 16 256GB', 'iPhone 16 Series', 'Apple iPhone 16 256GB. Shipped worldwide by Godfather International.', 71628, 10, 'https://images.unsplash.com/photo-1622058313814-42fc822dfb35?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-16-plus-256gb', 'iPhone 16 Plus 256GB', 'iPhone 16 Series', 'Apple iPhone 16 Plus 256GB. Shipped worldwide by Godfather International.', 74419, 10, 'https://images.unsplash.com/photo-1591051679655-f5117ca9674a?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-16-pro-128gb', 'iPhone 16 Pro 128GB', 'iPhone 16 Series', 'Apple iPhone 16 Pro 128GB. Shipped worldwide by Godfather International.', 79070, 10, 'https://images.unsplash.com/photo-1440141912360-d9eadee4f22e?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-16-pro-256gb', 'iPhone 16 Pro 256GB', 'iPhone 16 Series', 'Apple iPhone 16 Pro 256GB. Shipped worldwide by Godfather International.', 84651, 10, 'https://images.unsplash.com/photo-1622058313814-42fc822dfb35?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-16-pro-max-256gb', 'iPhone 16 Pro Max 256GB', 'iPhone 16 Series', 'Apple iPhone 16 Pro Max 256GB. Shipped worldwide by Godfather International.', 93953, 10, 'https://images.unsplash.com/photo-1591051679655-f5117ca9674a?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-16-pro-max-512gb', 'iPhone 16 Pro Max 512GB', 'iPhone 16 Series', 'Apple iPhone 16 Pro Max 512GB. Shipped worldwide by Godfather International.', 105116, 10, 'https://images.unsplash.com/photo-1440141912360-d9eadee4f22e?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-17-256gb', 'iPhone 17 256GB', 'iPhone 17 Series', 'Apple iPhone 17 256GB. Shipped worldwide by Godfather International.', 84651, 10, 'https://images.unsplash.com/photo-1622058313814-42fc822dfb35?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-17-pro-256gb', 'iPhone 17 Pro 256GB', 'iPhone 17 Series', 'Apple iPhone 17 Pro 256GB. Shipped worldwide by Godfather International.', 118140, 10, 'https://images.unsplash.com/photo-1591051679655-f5117ca9674a?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-17-pro-512gb', 'iPhone 17 Pro 512GB', 'iPhone 17 Series', 'Apple iPhone 17 Pro 512GB. Shipped worldwide by Godfather International.', 127442, 10, 'https://images.unsplash.com/photo-1440141912360-d9eadee4f22e?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-17-pro-max-256gb', 'iPhone 17 Pro Max 256GB', 'iPhone 17 Series', 'Apple iPhone 17 Pro Max 256GB. Shipped worldwide by Godfather International.', 131163, 10, 'https://images.unsplash.com/photo-1622058313814-42fc822dfb35?auto=format&fit=crop&w=940&h=650&q=70', NULL),
  ('iphone-17-pro-max-512gb', 'iPhone 17 Pro Max 512GB', 'iPhone 17 Series', 'Apple iPhone 17 Pro Max 512GB. Shipped worldwide by Godfather International.', 142326, 10, 'https://images.unsplash.com/photo-1591051679655-f5117ca9674a?auto=format&fit=crop&w=940&h=650&q=70', NULL)
ON CONFLICT (slug) DO NOTHING;
