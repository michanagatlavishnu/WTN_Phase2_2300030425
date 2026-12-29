-- CampusCore Production Fresh-Database Bootstrap
-- Executed automatically by MySQL Docker entrypoint ONLY when the volume is empty.
-- Does NOT drop or truncate existing databases.

CREATE DATABASE IF NOT EXISTS capstone_authdb
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE DATABASE IF NOT EXISTS capstone_studentdb
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE DATABASE IF NOT EXISTS capstone_coursedb
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE DATABASE IF NOT EXISTS capstone_marksdb
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Ensure the configured non-root application user has access ONLY to the four CampusCore schemas.
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES
  ON capstone_authdb.* TO 'campuscore_app'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES
  ON capstone_studentdb.* TO 'campuscore_app'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES
  ON capstone_coursedb.* TO 'campuscore_app'@'%';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES
  ON capstone_marksdb.* TO 'campuscore_app'@'%';

FLUSH PRIVILEGES;
