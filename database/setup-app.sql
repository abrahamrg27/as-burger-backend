USE nestjs;

CREATE TABLE IF NOT EXISTS users (
  idusers CHAR(36) NOT NULL,
  name VARCHAR(100) NOT NULL,
  password VARCHAR(255) NOT NULL,
  phone VARCHAR(50) NULL,
  rol INT NOT NULL,
  actual_order CHAR(36) NULL DEFAULT NULL,
  PRIMARY KEY (idusers),
  UNIQUE KEY uq_users_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Cuentas de demostracion para administrador, cocina, cajero y cliente; contrasena: 123456.
INSERT INTO users (idusers, name, password, phone, rol, actual_order) VALUES
  ('11111111-1111-4111-8111-111111111111', 'admin', '$2b$08$Gfi.173vIpUh2c1bgIdVtO9q8gC36cvvq4niSURx2jpbFpxkoC1eC', '0000000001', 1, NULL),
  ('22222222-2222-4222-8222-222222222222', 'cocinero', '$2b$08$Gfi.173vIpUh2c1bgIdVtO9q8gC36cvvq4niSURx2jpbFpxkoC1eC', '0000000002', 2, NULL),
  ('00000000-0000-4000-8000-000000000000', 'cajero', '$2b$08$Gfi.173vIpUh2c1bgIdVtO9q8gC36cvvq4niSURx2jpbFpxkoC1eC', '0000000000', 0, NULL),
  ('33333333-3333-4333-8333-333333333333', 'cliente', '$2b$08$Gfi.173vIpUh2c1bgIdVtO9q8gC36cvvq4niSURx2jpbFpxkoC1eC', '0000000003', 3, NULL)
ON DUPLICATE KEY UPDATE
  password = VALUES(password),
  phone = VALUES(phone),
  rol = VALUES(rol),
  actual_order = NULL;

CREATE TABLE IF NOT EXISTS category (
  idcategory CHAR(36) NOT NULL,
  name VARCHAR(100) NOT NULL,
  PRIMARY KEY (idcategory)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS products (
  idproducts CHAR(36) NOT NULL,
  name VARCHAR(150) NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  description TEXT NULL,
  active TINYINT(1) NOT NULL DEFAULT 1,
  category_idcategory CHAR(36) NOT NULL,
  PRIMARY KEY (idproducts),
  KEY idx_products_category (category_idcategory),
  CONSTRAINT fk_products_category
    FOREIGN KEY (category_idcategory) REFERENCES category (idcategory)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_favorites (
  users_idusers CHAR(36) NOT NULL,
  products_idproducts CHAR(36) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (users_idusers, products_idproducts),
  CONSTRAINT fk_user_favorites_user
    FOREIGN KEY (users_idusers) REFERENCES users (idusers) ON DELETE CASCADE,
  CONSTRAINT fk_user_favorites_product
    FOREIGN KEY (products_idproducts) REFERENCES products (idproducts) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS ingredients (
  idingredients CHAR(36) NOT NULL,
  name VARCHAR(100) NOT NULL,
  extra TINYINT(1) NOT NULL DEFAULT 0,
  cost DECIMAL(10,2) NOT NULL DEFAULT 0,
  stock INT NOT NULL DEFAULT 0,
  required TINYINT(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (idingredients)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS products_ingredients (
  products_idProducts CHAR(36) NOT NULL,
  ingredients_idingredients CHAR(36) NOT NULL,
  PRIMARY KEY (products_idProducts, ingredients_idingredients),
  CONSTRAINT fk_product_ingredients_product
    FOREIGN KEY (products_idProducts) REFERENCES products (idproducts),
  CONSTRAINT fk_product_ingredients_ingredient
    FOREIGN KEY (ingredients_idingredients) REFERENCES ingredients (idingredients)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `order` (
  idorder CHAR(36) NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  origin VARCHAR(50) NULL,
  comments TEXT NULL,
  client VARCHAR(150) NOT NULL,
  users_idusers CHAR(36) NOT NULL,
  status TINYINT UNSIGNED NOT NULL DEFAULT 0,
  date DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  active TINYINT(1) NOT NULL DEFAULT 1,
  start_order DATETIME NULL,
  finish_order DATETIME NULL,
  PRIMARY KEY (idorder),
  KEY idx_order_active_status (active, status),
  KEY idx_order_date (date),
  CONSTRAINT fk_order_user
    FOREIGN KEY (users_idusers) REFERENCES users (idusers)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS order_details (
  idorderdetail CHAR(36) NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  quantity INT UNSIGNED NOT NULL DEFAULT 1,
  order_type TINYINT UNSIGNED NOT NULL DEFAULT 0,
  comments TEXT NULL,
  order_idorder CHAR(36) NOT NULL,
  products_idproducts CHAR(36) NOT NULL,
  PRIMARY KEY (idorderdetail),
  KEY idx_order_details_order (order_idorder),
  KEY idx_order_details_product (products_idproducts),
  CONSTRAINT fk_order_details_order
    FOREIGN KEY (order_idorder) REFERENCES `order` (idorder),
  CONSTRAINT fk_order_details_product
    FOREIGN KEY (products_idproducts) REFERENCES products (idproducts)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS not_ingredient (
  ingredients_idingredients CHAR(36) NOT NULL,
  order_details_idorderdetail CHAR(36) NOT NULL,
  type TINYINT UNSIGNED NOT NULL,
  PRIMARY KEY (ingredients_idingredients, order_details_idorderdetail),
  CONSTRAINT fk_not_ingredient_ingredient
    FOREIGN KEY (ingredients_idingredients) REFERENCES ingredients (idingredients),
  CONSTRAINT fk_not_ingredient_order_detail
    FOREIGN KEY (order_details_idorderdetail) REFERENCES order_details (idorderdetail)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO category (idcategory, name) VALUES
  ('da99cc44-03a0-457a-8711-4660c3b5b45b', 'Hamburguesas'),
  ('64afaea8-be6c-49ae-8e99-32132dd89630', 'Alitas'),
  ('4716bb4e-0793-4c76-9b48-3dd8e7a9ba9a', 'Snacks')
ON DUPLICATE KEY UPDATE name = VALUES(name);

INSERT INTO products
  (idproducts, name, price, description, active, category_idcategory) VALUES
  ('a1000000-0000-4000-8000-000000000001', 'Hamburguesa Clásica', 85.00, 'Carne, queso y vegetales frescos.', 1, 'da99cc44-03a0-457a-8711-4660c3b5b45b'),
  ('a1000000-0000-4000-8000-000000000002', 'Hamburguesa con Tocino', 105.00, 'Hamburguesa con tocino extra.', 1, 'da99cc44-03a0-457a-8711-4660c3b5b45b'),
  ('a1000000-0000-4000-8000-000000000003', 'Alitas BBQ', 110.00, 'Orden de cinco piezas con salsa BBQ.', 1, '64afaea8-be6c-49ae-8e99-32132dd89630'),
  ('a1000000-0000-4000-8000-000000000004', 'Nuggets de pollo', 65.00, 'Porción de nuggets de pollo.', 1, '4716bb4e-0793-4c76-9b48-3dd8e7a9ba9a'),
  ('a1000000-0000-4000-8000-000000000005', 'Orden de papas', 45.00, 'Papas a la francesa.', 1, '4716bb4e-0793-4c76-9b48-3dd8e7a9ba9a')
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  price = VALUES(price),
  description = VALUES(description),
  active = VALUES(active),
  category_idcategory = VALUES(category_idcategory);

INSERT INTO ingredients
  (idingredients, name, extra, cost, stock, required) VALUES
  ('b1000000-0000-4000-8000-000000000001', 'Jamon', 0, 0.00, 100, 0),
  ('b1000000-0000-4000-8000-000000000002', 'Queso', 0, 0.00, 100, 0),
  ('b1000000-0000-4000-8000-000000000003', 'Tocino', 0, 0.00, 100, 0),
  ('b1000000-0000-4000-8000-000000000004', 'Jitomate', 0, 0.00, 100, 0),
  ('b1000000-0000-4000-8000-000000000005', 'Cebolla', 0, 0.00, 100, 0),
  ('b1000000-0000-4000-8000-000000000006', 'Aguacate', 0, 0.00, 100, 0),
  ('b1000000-0000-4000-8000-000000000007', 'Lechuga', 0, 0.00, 100, 0),
  ('b1000000-0000-4000-8000-000000000008', 'Mayonesa', 0, 0.00, 100, 0),
  ('b1000000-0000-4000-8000-000000000009', 'Mostaza', 0, 0.00, 100, 0),
  ('b1000000-0000-4000-8000-000000000010', 'Piña', 1, 10.00, 100, 1)
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  extra = VALUES(extra),
  cost = VALUES(cost),
  stock = VALUES(stock),
  required = VALUES(required);

INSERT IGNORE INTO products_ingredients
  (products_idProducts, ingredients_idingredients) VALUES
  ('a1000000-0000-4000-8000-000000000001', 'b1000000-0000-4000-8000-000000000001'),
  ('a1000000-0000-4000-8000-000000000001', 'b1000000-0000-4000-8000-000000000002'),
  ('a1000000-0000-4000-8000-000000000001', 'b1000000-0000-4000-8000-000000000004'),
  ('a1000000-0000-4000-8000-000000000001', 'b1000000-0000-4000-8000-000000000005'),
  ('a1000000-0000-4000-8000-000000000001', 'b1000000-0000-4000-8000-000000000006'),
  ('a1000000-0000-4000-8000-000000000001', 'b1000000-0000-4000-8000-000000000007'),
  ('a1000000-0000-4000-8000-000000000001', 'b1000000-0000-4000-8000-000000000008'),
  ('a1000000-0000-4000-8000-000000000001', 'b1000000-0000-4000-8000-000000000009'),
  ('a1000000-0000-4000-8000-000000000001', 'b1000000-0000-4000-8000-000000000010'),
  ('a1000000-0000-4000-8000-000000000002', 'b1000000-0000-4000-8000-000000000001'),
  ('a1000000-0000-4000-8000-000000000002', 'b1000000-0000-4000-8000-000000000002'),
  ('a1000000-0000-4000-8000-000000000002', 'b1000000-0000-4000-8000-000000000003'),
  ('a1000000-0000-4000-8000-000000000002', 'b1000000-0000-4000-8000-000000000004'),
  ('a1000000-0000-4000-8000-000000000002', 'b1000000-0000-4000-8000-000000000005'),
  ('a1000000-0000-4000-8000-000000000002', 'b1000000-0000-4000-8000-000000000006'),
  ('a1000000-0000-4000-8000-000000000002', 'b1000000-0000-4000-8000-000000000007'),
  ('a1000000-0000-4000-8000-000000000002', 'b1000000-0000-4000-8000-000000000008'),
  ('a1000000-0000-4000-8000-000000000002', 'b1000000-0000-4000-8000-000000000009'),
  ('a1000000-0000-4000-8000-000000000002', 'b1000000-0000-4000-8000-000000000010');
