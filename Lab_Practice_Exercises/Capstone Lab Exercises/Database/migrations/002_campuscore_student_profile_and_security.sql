-- ============================================================================
-- CampusCore Additive & Idempotent Database Migration #002 (MySQL 8.0+)
-- Adds optional student profile fields + photo storage to capstone_studentdb.students
-- and password_changed_at to capstone_authdb.users.
-- Safety: Does NOT drop, truncate, reset, or delete any existing data or columns.
-- ============================================================================

-- ---------- 1. Student Service DB (capstone_studentdb.students) ----------
USE capstone_studentdb;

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

CALL campuscore_add_col_if_missing('students', 'mobile_number', 'VARCHAR(20) NULL');
CALL campuscore_add_col_if_missing('students', 'date_of_birth', 'DATE NULL');
CALL campuscore_add_col_if_missing('students', 'city', 'VARCHAR(80) NULL');
CALL campuscore_add_col_if_missing('students', 'address', 'VARCHAR(300) NULL');
CALL campuscore_add_col_if_missing('students', 'about_me', 'VARCHAR(500) NULL');
CALL campuscore_add_col_if_missing('students', 'profile_photo', 'MEDIUMBLOB NULL');
CALL campuscore_add_col_if_missing('students', 'profile_photo_content_type', 'VARCHAR(40) NULL');
CALL campuscore_add_col_if_missing('students', 'profile_photo_updated_at', 'DATETIME(6) NULL');

DROP PROCEDURE IF EXISTS campuscore_add_col_if_missing;

DESCRIBE students;

-- ---------- 2. Auth Service DB (capstone_authdb.users) ----------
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

CALL campuscore_add_col_if_missing('users', 'password_changed_at', 'DATETIME(6) NULL');

DROP PROCEDURE IF EXISTS campuscore_add_col_if_missing;

DESCRIBE users;
