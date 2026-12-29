-- ============================================================================
-- CampusCore Additive & Idempotent Database Migration (MySQL 8.0+)
-- Target: capstone_authdb.users
-- Safety: Does NOT drop, truncate, reset, or delete any existing data or columns.
-- Run a backup first:
--   "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqldump.exe" -u root -p capstone_authdb > capstone_authdb_backup.sql
-- ============================================================================

USE capstone_authdb;

-- 1. Inspect existing schema BEFORE migration
DESCRIBE users;

-- 2. Safely add missing columns (idempotent: skips any column that already exists)
DROP PROCEDURE IF EXISTS campuscore_add_col_if_missing;

DELIMITER $$
CREATE PROCEDURE campuscore_add_col_if_missing(
    IN p_table VARCHAR(64),
    IN p_column VARCHAR(64),
    IN p_definition VARCHAR(255)
)
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM INFORMATION_SCHEMA.COLUMNS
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

CALL campuscore_add_col_if_missing('users', 'account_status', 'VARCHAR(20) NULL');
CALL campuscore_add_col_if_missing('users', 'full_name', 'VARCHAR(100) NULL');
CALL campuscore_add_col_if_missing('users', 'email', 'VARCHAR(150) NULL');
CALL campuscore_add_col_if_missing('users', 'department', 'VARCHAR(80) NULL');
CALL campuscore_add_col_if_missing('users', 'created_at', 'DATETIME(6) NULL');
CALL campuscore_add_col_if_missing('users', 'reviewed_at', 'DATETIME(6) NULL');
CALL campuscore_add_col_if_missing('users', 'reviewed_by', 'VARCHAR(60) NULL');
CALL campuscore_add_col_if_missing('users', 'rejection_reason', 'VARCHAR(500) NULL');

DROP PROCEDURE IF EXISTS campuscore_add_col_if_missing;

-- 3. Safely add UNIQUE index on email if missing (MySQL allows multiple NULLs)
DROP PROCEDURE IF EXISTS campuscore_add_email_unique_if_missing;

DELIMITER $$
CREATE PROCEDURE campuscore_add_email_unique_if_missing()
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM INFORMATION_SCHEMA.STATISTICS
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = 'users'
          AND COLUMN_NAME = 'email'
          AND NON_UNIQUE = 0
    ) THEN
        ALTER TABLE `users` ADD UNIQUE INDEX `uk_users_email` (`email`);
    END IF;
END$$
DELIMITER ;

CALL campuscore_add_email_unique_if_missing();
DROP PROCEDURE IF EXISTS campuscore_add_email_unique_if_missing;

-- 4. Backfill existing legacy accounts (admin, faculty, student) as APPROVED
--    Disable safe-update error only for this session statement if needed
UPDATE users 
SET 
    account_status = 'APPROVED'
WHERE
    account_status IS NULL AND user_id > 0;

-- 5. Verify final schema & existing accounts (never selects password hashes)
DESCRIBE users;

SELECT 
    user_id,
    username,
    role,
    student_id,
    account_status,
    full_name,
    email,
    department,
    created_at
FROM
    users
ORDER BY user_id;
