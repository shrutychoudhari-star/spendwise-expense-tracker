-- Personal Expense Tracker - Initial MySQL 8 Schema
CREATE DATABASE IF NOT EXISTS expense_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE expense_db;

CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email         VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  full_name     VARCHAR(150) NOT NULL,
  currency      CHAR(3) NOT NULL DEFAULT 'INR',
  month_start   TINYINT UNSIGNED NOT NULL DEFAULT 1,
  failed_logins TINYINT UNSIGNED NOT NULL DEFAULT 0,
  locked_until  DATETIME NULL,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS categories (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  name        VARCHAR(60) NOT NULL,
  type        ENUM('expense','income') NOT NULL DEFAULT 'expense',
  color       CHAR(7) NULL,
  is_archived TINYINT(1) NOT NULL DEFAULT 0,
  UNIQUE KEY uq_cat (user_id, name, type),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS transactions (
  id             BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id        INT UNSIGNED NOT NULL,
  category_id    INT UNSIGNED NOT NULL,
  type           ENUM('expense','income') NOT NULL,
  amount         DECIMAL(12,2) NOT NULL CHECK (amount > 0),
  txn_date       DATE NOT NULL,
  note           VARCHAR(255) NULL,
  payment_method ENUM('cash','card','upi','bank','other') NOT NULL DEFAULT 'cash',
  created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_txn_user_date (user_id, txn_date),
  INDEX idx_txn_user_cat_date (user_id, category_id, txn_date),
  FOREIGN KEY (user_id)     REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS budgets (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id     INT UNSIGNED NOT NULL,
  category_id INT UNSIGNED NULL,
  month       CHAR(7) NOT NULL,
  amount      DECIMAL(12,2) NOT NULL CHECK (amount >= 0),
  UNIQUE KEY uq_budget (user_id, category_id, month),
  FOREIGN KEY (user_id)     REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS recurring_transactions (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id      INT UNSIGNED NOT NULL,
  category_id  INT UNSIGNED NOT NULL,
  type         ENUM('expense','income') NOT NULL,
  amount       DECIMAL(12,2) NOT NULL CHECK (amount > 0),
  day_of_month TINYINT UNSIGNED NOT NULL,
  note         VARCHAR(255) NULL,
  is_active    TINYINT(1) NOT NULL DEFAULT 1,
  FOREIGN KEY (user_id)     REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id)
) ENGINE=InnoDB;
