-- ============================================================================
-- NetSec Knowledge — Privacy-Friendly Visitor Counter Table
-- Stores ONLY a one-way SHA-256 visitor hash and country code/name.
-- NEVER stores full visitor IP addresses.
-- Import this file into your existing database in phpMyAdmin.
-- ============================================================================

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
