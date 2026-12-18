-- VeriFrame AI MySQL Database Schema
CREATE DATABASE IF NOT EXISTS veriframe_ai
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE veriframe_ai;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS detection_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  media_type ENUM('image', 'video') NOT NULL,
  result VARCHAR(32) NOT NULL,
  confidence FLOAT NOT NULL,
  ai_probability FLOAT NOT NULL,
  face_analysis TEXT NOT NULL,
  summary TEXT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_records_user_created (user_id, created_at DESC),
  CONSTRAINT fk_detection_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
