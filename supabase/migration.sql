-- ============================================================
-- MYSTIQUE BOUTIQUE — SUPABASE SCHEMA MIGRATION
-- Run this entire script in the Supabase SQL Editor.
-- ============================================================

-- 1. USERS TABLE
-- Stores registered customers and admin accounts.
-- Passwords are bcrypt hashed (same as local JSON).
CREATE TABLE IF NOT EXISTS users (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users (email);
CREATE INDEX idx_users_role  ON users (role);


-- 2. PRODUCTS TABLE
-- Core product catalog.
CREATE TABLE IF NOT EXISTS products (
  id               TEXT PRIMARY KEY,
  name             TEXT NOT NULL,
  category         TEXT NOT NULL,
  subcategory      TEXT,
  price            NUMERIC(10,2) NOT NULL,
  original_price   NUMERIC(10,2),
  discount         NUMERIC(5,2) DEFAULT 0,
  material         TEXT,
  color            TEXT,
  color_details    TEXT,
  care_instruction TEXT,
  description      TEXT,
  stock            INTEGER NOT NULL DEFAULT 0,
  rating           NUMERIC(3,2) DEFAULT 0,
  reviews          INTEGER DEFAULT 0,
  image            TEXT,
  hover_image      TEXT,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_products_category ON products (category);
CREATE INDEX idx_products_stock    ON products (stock);


-- 3. PRODUCT IMAGES TABLE
-- Multiple images per product (gallery).
CREATE TABLE IF NOT EXISTS product_images (
  id         SERIAL PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  image_path TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0
);

CREATE INDEX idx_product_images_product ON product_images (product_id);


-- 4. PRODUCT TAGS TABLE
-- Tags like "New", "Bestseller", "Limited Edition", etc.
CREATE TABLE IF NOT EXISTS product_tags (
  id         SERIAL PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  tag        TEXT NOT NULL
);

CREATE INDEX idx_product_tags_product ON product_tags (product_id);


-- 5. ORDERS TABLE
-- Customer order header (one row per order).
CREATE TABLE IF NOT EXISTS orders (
  order_id         TEXT PRIMARY KEY,
  user_id          TEXT REFERENCES users(id) ON DELETE SET NULL,
  customer_name    TEXT NOT NULL,
  customer_email   TEXT NOT NULL,
  customer_phone   TEXT,
  address          TEXT,
  city             TEXT,
  state            TEXT,
  pincode          TEXT,
  delivery_method  TEXT DEFAULT 'standard',
  payment_method   TEXT DEFAULT 'card',
  subtotal         NUMERIC(12,2) NOT NULL DEFAULT 0,
  status           TEXT NOT NULL DEFAULT 'placed' CHECK (status IN ('placed', 'confirmed', 'shipped', 'delivered', 'cancelled')),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_orders_user   ON orders (user_id);
CREATE INDEX idx_orders_status ON orders (status);
CREATE INDEX idx_orders_email  ON orders (customer_email);


-- 6. ORDER ITEMS TABLE
-- Individual line items per order.
CREATE TABLE IF NOT EXISTS order_items (
  id         SERIAL PRIMARY KEY,
  order_id   TEXT NOT NULL REFERENCES orders(order_id) ON DELETE CASCADE,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  name       TEXT NOT NULL,
  price      NUMERIC(10,2) NOT NULL,
  quantity   INTEGER NOT NULL DEFAULT 1
);

CREATE INDEX idx_order_items_order   ON order_items (order_id);
CREATE INDEX idx_order_items_product ON order_items (product_id);


-- 7. CONTACT MESSAGES TABLE
-- Customer inquiries from the contact form.
CREATE TABLE IF NOT EXISTS contact_messages (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  email      TEXT NOT NULL,
  message    TEXT NOT NULL,
  is_read    BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_messages_read ON contact_messages (is_read);


-- 8. RESTOCK REQUESTS TABLE
-- "Notify me when back in stock" customer requests.
CREATE TABLE IF NOT EXISTS restock_requests (
  id            TEXT PRIMARY KEY DEFAULT 'restock-' || EXTRACT(EPOCH FROM NOW())::BIGINT::TEXT,
  product_id    TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  product_name  TEXT NOT NULL,
  email         TEXT NOT NULL,
  notified      BOOLEAN DEFAULT FALSE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_restock_product ON restock_requests (product_id);
CREATE INDEX idx_restock_email   ON restock_requests (email);


-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

ALTER TABLE users             ENABLE ROW LEVEL SECURITY;
ALTER TABLE products          ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images    ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_tags      ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders            ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items       ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages  ENABLE ROW LEVEL SECURITY;
ALTER TABLE restock_requests  ENABLE ROW LEVEL SECURITY;

-- Products: anyone can read, only admins can write
CREATE POLICY "Products are publicly readable"
  ON products FOR SELECT
  USING (true);

CREATE POLICY "Product images are publicly readable"
  ON product_images FOR SELECT
  USING (true);

CREATE POLICY "Product tags are publicly readable"
  ON product_tags FOR SELECT
  USING (true);

-- Orders: users can see their own orders
CREATE POLICY "Users can view their own orders"
  ON orders FOR SELECT
  USING (customer_email = current_setting('request.jwt.claims', true)::json->>'email');

CREATE POLICY "Users can view their own order items"
  ON order_items FOR SELECT
  USING (
    order_id IN (
      SELECT order_id FROM orders
      WHERE customer_email = current_setting('request.jwt.claims', true)::json->>'email'
    )
  );


-- ============================================================
-- HELPER FUNCTION: auto-update updated_at timestamp
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();


-- ============================================================
-- SEED DATA: USERS
-- ============================================================
INSERT INTO users (id, name, email, password_hash, role, created_at) VALUES
  ('user-admin',          'Mystique Admin',  'admin@mystique.com',       '$2a$10$YwibdlNY2pYiCweGV/gk5.x3LH0VxCHdELvxBUL9FZeBurZeO5Iwi', 'admin', '2026-06-29T17:37:28.322Z'),
  ('user-temp-admin',     'Temp Admin',      'temp_admin@mystique.com',  '$2a$10$YwibdlNY2pYiCweGV/gk5.x3LH0VxCHdELvxBUL9FZeBurZeO5Iwi', 'admin', '2026-06-29T18:00:00.000Z'),
  ('user-1782754648391',  'Test User',       'testuser@example.com',     '$2a$10$zr1ItaXSedM6IN/61JdvZeJa9itBVNfycr32/vDhLuTqJ7RRwhp8.', 'user',  '2026-06-29T17:37:28.391Z'),
  ('user-1782762600437',  'Pawan Allan',     'PAWANFUZZIE@GMAIL.COM',    '$2a$10$Eu2tu62R8HbjFRzwENtGdOjqOkpga2WRANNmjPc4Tk0opmbmp5she', 'user',  '2026-06-29T19:50:00.437Z')
ON CONFLICT (id) DO NOTHING;


-- ============================================================
-- SEED DATA: CONTACT MESSAGES
-- ============================================================
INSERT INTO contact_messages (id, name, email, message, created_at) VALUES
  ('msg-1782762715666', 'Pawan Allan', 'PAWANFUZZIE@GMAIL.COM', 'Test', '2026-06-29T19:51:55.666Z')
ON CONFLICT (id) DO NOTHING;
