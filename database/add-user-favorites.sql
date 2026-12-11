USE nestjs;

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
