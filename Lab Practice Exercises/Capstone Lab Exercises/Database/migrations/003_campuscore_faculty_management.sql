-- ============================================================================
-- CampusCore Additive & Idempotent Database Migration #003 (MySQL 8.0+)
-- Adds faculty management fields to capstone_authdb.users.
-- Safety: Does NOT drop, truncate, reset, or delete any existing data.
-- ============================================================================

USE capstone_authdb;

DROP PROCEDURE IF EXISTS campuscore_add_col_if_missing;
DELIMITER $$
CREATE PROCEDURE campuscore_add_col_if_missing(
    IN p_table VARCHAR(64),
    IN p_column VARCHAR(64),
    IN p_definition VARCHAR(255)
)
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = p_table
          AND COLUMN_NAME = p_column
    ) THEN
        SET @sql_stmt = CONCAT('ALTER TABLE `', p_table, '` ADD COLUMN `', p_column, '` ', p_definition);
        PREPARE stmt FROM @sql_stmt;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
    END IF;
END$$
DELIMITER ;

CALL campuscore_add_col_if_missing('users', 'faculty_id', 'VARCHAR(24) NULL');
CALL campuscore_add_col_if_missing('users', 'mobile_number', 'VARCHAR(20) NULL');
CALL campuscore_add_col_if_missing('users', 'designation', 'VARCHAR(80) NULL');
CALL campuscore_add_col_if_missing('users', 'must_change_password', 'BIT(1) NULL DEFAULT 0');

DROP PROCEDURE IF EXISTS campuscore_add_col_if_missing;

DROP PROCEDURE IF EXISTS campuscore_add_fac_unique_if_missing;
DELIMITER $$
CREATE PROCEDURE campuscore_add_fac_unique_if_missing()
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM INFORMATION_SCHEMA.STATISTICS
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = 'users'
          AND COLUMN_NAME = 'faculty_id'
          AND NON_UNIQUE = 0
    ) THEN
        ALTER TABLE `users` ADD UNIQUE INDEX `uk_users_faculty_id` (`faculty_id`);
    END IF;
END$$
DELIMITER ;

CALL campuscore_add_fac_unique_if_missing();
DROP PROCEDURE IF EXISTS campuscore_add_fac_unique_if_missing;

-- Ensure existing accounts have must_change_password = 0
UPDATE users
SET must_change_password = 0
WHERE must_change_password IS NULL
  AND user_id > 0;

DESCRIBE users;
SELECT user_id, faculty_id, username, role, account_status, full_name, department, designation, must_change_password
FROM users
ORDER BY user_id;
