#!/usr/bin/env bash
# CampusCore non-destructive migration runner for Docker Compose deployments.
# Run once AFTER backend services have booted and Hibernate has created base tables.
# Does NOT drop or truncate any tables.

set -euo pipefail

if [[ ! -f .env ]]; then
  echo "ERROR: .env file not found in project root." >&2
  exit 1
fi

set -a
source .env
set +a

run_sql() {
  local sql_file="$1"
  echo "Applying migration: ${sql_file}"
  docker compose exec -T mysql mysql -u root -p"${DB_ROOT_PASSWORD}" < "${sql_file}"
}

run_sql "Database/migrations/001_campuscore_admission_workflow.sql"
run_sql "Database/migrations/002_campuscore_student_profile_and_security.sql"
run_sql "Database/migrations/003_campuscore_faculty_management.sql"

echo "All CampusCore migrations applied successfully."
