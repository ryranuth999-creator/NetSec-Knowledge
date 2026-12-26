-- ============================================================================
-- NetSec Knowledge — MySQL Database Schema (Stage 1)
-- Compatible with InfinityFree Shared Hosting (MySQL / MariaDB + InnoDB)
-- Charset: utf8mb4 (Full English + Khmer Unicode support)
--
-- IMPORTANT FOR INFINITYFREE:
-- Do NOT include CREATE DATABASE or USE statements here.
-- Select your InfinityFree database (e.g., if0_xxxxxxxx_netsec) inside
-- phpMyAdmin first, then import this file.
-- ============================================================================

SET NAMES utf8mb4;
SET time_zone = '+00:00';
SET foreign_key_checks = 0;

-- ----------------------------------------------------------------------------
-- 1. admins — Stores administrator accounts with bcrypt/argon2 password hashes
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `admins` (
    `id`         INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `username`   VARCHAR(100) NOT NULL,
    `email`      VARCHAR(191) NOT NULL,
    `password`   VARCHAR(255) NOT NULL,
    `created_at` TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_admins_username` (`username`),
    UNIQUE KEY `uq_admins_email` (`email`)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. categories — Bilingual cybersecurity & networking categories
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `categories` (
    `id`         INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `name_en`    VARCHAR(120) NOT NULL,
    `name_km`    VARCHAR(180) NOT NULL,
    `slug`       VARCHAR(191) NOT NULL,
    `created_at` TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_categories_slug` (`slug`)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. lessons — Bilingual lessons (English & Khmer HTML content)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `lessons` (
    `id`             INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `category_id`    INT UNSIGNED NOT NULL,
    `admin_id`       INT UNSIGNED NOT NULL,
    `title_en`       VARCHAR(255) NOT NULL,
    `title_km`       VARCHAR(255) NOT NULL,
    `slug`           VARCHAR(191) NOT NULL,
    `excerpt_en`     TEXT         NOT NULL,
    `excerpt_km`     TEXT         NOT NULL,
    `content_en`     LONGTEXT     NOT NULL,
    `content_km`     LONGTEXT     NOT NULL,
    `featured_image` VARCHAR(255) DEFAULT NULL,
    `status`         ENUM('draft', 'published') NOT NULL DEFAULT 'draft',
    `published_at`   DATETIME     DEFAULT NULL,
    `created_at`     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_lessons_slug` (`slug`),
    KEY `idx_lessons_category_status` (`category_id`, `status`),
    KEY `idx_lessons_status_published` (`status`, `published_at`),
    KEY `idx_lessons_admin` (`admin_id`),
    CONSTRAINT `fk_lessons_category`
        FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`)
        ON DELETE RESTRICT
        ON UPDATE CASCADE,
    CONSTRAINT `fk_lessons_admin`
        FOREIGN KEY (`admin_id`) REFERENCES `admins` (`id`)
        ON DELETE RESTRICT
        ON UPDATE CASCADE
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. login_attempts — Tracks failed logins for brute-force rate limiting
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `login_attempts` (
    `id`           INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `ip_address`   VARCHAR(45)  NOT NULL,
    `username`     VARCHAR(100) NOT NULL DEFAULT '',
    `attempted_at` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `idx_login_attempts_ip_time` (`ip_address`, `attempted_at`)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 5. site_visitors — Privacy-friendly unique visitor counter (no raw IPs)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `site_visitors` (
    `id`           INT UNSIGNED NOT NULL AUTO_INCREMENT,
    `visitor_hash` CHAR(64)     NOT NULL,
    `country_code` CHAR(2)      NOT NULL DEFAULT 'UN',
    `country_name` VARCHAR(80)  NOT NULL DEFAULT 'Unknown',
    `first_seen`   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `uq_site_visitors_hash` (`visitor_hash`),
    KEY `idx_site_visitors_country` (`country_code`, `country_name`)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;

SET foreign_key_checks = 1;

-- ----------------------------------------------------------------------------
-- Initial Seed Data: Core Cybersecurity & Networking Categories
-- Uses INSERT IGNORE so re-running this script will not fail on duplicates.
-- ----------------------------------------------------------------------------
INSERT IGNORE INTO `categories` (`name_en`, `name_km`, `slug`) VALUES
('Networking',          'បណ្តាញកុំព្យូទ័រ',             'networking'),
('Network Security',    'សន្តិសុខបណ្តាញ',              'network-security'),
('Cybersecurity',       'សន្តិសុខសាយប័រ',              'cybersecurity'),
('Security Operations', 'ប្រតិបត្តិការសន្តិសុខ (SOC)', 'security-operations'),
('Practical Labs',      'មន្ទីរពិសោធន៍អនុវត្ត',        'practical-labs'),
('Tools & Resources',   'ឧបករណ៍ និងធនធាន',             'tools-resources');
