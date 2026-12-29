#!/usr/bin/env bash
# CampusCore – Automated Oracle Cloud Always Free (Ubuntu 24.04 ARM64) Deployment Script
#
# Run ON the Oracle Cloud VM after transferring the Capstone project directory:
#   chmod +x deploy/oracle/setup_and_deploy.sh deploy/mysql/apply_migrations.sh
#   ACME_EMAIL="you@example.com" bash deploy/oracle/setup_and_deploy.sh
#
# Optional env overrides:
#   DOMAIN_NAME="campuscore.duckdns.org"   # defaults to <public-ip>.sslip.io (free)
#   ACME_EMAIL="you@example.com"           # email for Let's Encrypt expiry notices
#
# Safety:
# - Installs Docker Engine + Compose plugin ONLY on the Linux cloud VM.
# - Generates cryptographically random secrets locally on the server (never printed).
# - Does NOT drop or truncate existing databases.
# - Exposes ONLY TCP 80 and 443 (keeps SSH 22 open).

set -euo pipefail

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "${PROJECT_ROOT}"

echo "=== 1. Verifying ARM64 host & Always Free resources ==="
ARCH="$(uname -m)"
RAM_MB="$(awk '/MemTotal/ {print int($2/1024)}' /proc/meminfo)"
DISK_GB="$(df -BG / | awk 'NR==2 {gsub(/G/,"",$4); print $4}')"
echo "Architecture: ${ARCH} | RAM: ${RAM_MB} MB | Free Disk (/): ${DISK_GB} GB"

if [[ "${ARCH}" != "aarch64" && "${ARCH}" != "arm64" && "${ARCH}" != "x86_64" ]]; then
  echo "ERROR: Unsupported architecture: ${ARCH}" >&2
  exit 1
fi
if (( RAM_MB < 7500 )); then
  echo "WARNING: Recommended RAM is >= 8 GB (current: ${RAM_MB} MB). Adding 2 GB swap..."
  if [[ ! -f /swapfile ]]; then
    sudo fallocate -l 2G /swapfile
    sudo chmod 600 /swapfile
    sudo mkswap /swapfile
    sudo swapon /swapfile
    echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab >/dev/null
  fi
fi

echo "=== 2. Installing Docker Engine & Compose plugin (if missing) ==="
if ! command -v docker >/dev/null 2>&1; then
  sudo apt-get update -y
  sudo apt-get install -y ca-certificates curl openssl iptables-persistent
  curl -fsSL https://get.docker.com | sudo sh
  sudo usermod -aG docker "${USER}" || true
fi
DOCKER_CMD="docker"
if ! docker info >/dev/null 2>&1; then
  DOCKER_CMD="sudo docker"
fi
${DOCKER_CMD} version --format 'Docker Server: {{.Server.Version}} ({{.Server.Arch}})'
${DOCKER_CMD} compose version

echo "=== 3. Opening firewall ports 80 and 443 (keeping SSH 22) ==="
if command -v iptables >/dev/null 2>&1; then
  sudo iptables -C INPUT -p tcp --dport 80 -j ACCEPT 2>/dev/null || sudo iptables -I INPUT 5 -p tcp --dport 80 -j ACCEPT || true
  sudo iptables -C INPUT -p tcp --dport 443 -j ACCEPT 2>/dev/null || sudo iptables -I INPUT 5 -p tcp --dport 443 -j ACCEPT || true
  if command -v netfilter-persistent >/dev/null 2>&1; then
    sudo netfilter-persistent save >/dev/null 2>&1 || true
  fi
fi
if command -v ufw >/dev/null 2>&1 && sudo ufw status | grep -q "Status: active"; then
  sudo ufw allow 22/tcp >/dev/null || true
  sudo ufw allow 80/tcp >/dev/null || true
  sudo ufw allow 443/tcp >/dev/null || true
fi

echo "=== 4. Verifying ARM64 multi-arch manifests for external images ==="
for img in \
  mysql:8.0 \
  apache/kafka:3.9.0 \
  eclipse-temurin:21-jdk-alpine \
  eclipse-temurin:21-jre-alpine \
  node:22-alpine \
  nginx:1.27-alpine \
  caddy:2-alpine; do
  if ${DOCKER_CMD} manifest inspect "${img}" 2>/dev/null | grep -q '"architecture": "arm64"'; then
    echo "  [OK arm64] ${img}"
  else
    echo "  [CHECK] ${img} manifest could not confirm arm64 (will rely on Docker pull check)"
  fi
done

echo "=== 5. Detecting public IP & free HTTPS hostname ==="
PUBLIC_IP="$(curl -4 -sf https://api.ipify.org || curl -4 -sf https://ifconfig.me || echo '')"
if [[ -z "${PUBLIC_IP}" ]]; then
  echo "ERROR: Could not detect public IPv4 address. Set DOMAIN_NAME manually and re-run." >&2
  exit 1
fi
DEFAULT_DOMAIN="${PUBLIC_IP//./-}.sslip.io"
DOMAIN_NAME="${DOMAIN_NAME:-${DEFAULT_DOMAIN}}"
ACME_EMAIL="${ACME_EMAIL:-admin@${DOMAIN_NAME}}"
echo "Public IP: ${PUBLIC_IP}"
echo "HTTPS Hostname: https://${DOMAIN_NAME}"

echo "=== 6. Generating secure .env (values never printed) ==="
if [[ ! -f .env ]]; then
  DB_ROOT_PW="$(openssl rand -base64 24 | tr -d '\n/+=' | cut -c1-28)"
  DB_APP_PW="$(openssl rand -base64 24 | tr -d '\n/+=' | cut -c1-28)"
  JWT_KEY="$(openssl rand -base64 32 | tr -d '\n')"
  umask 077
  cat > .env <<EOF
HTTP_PORT=80
DOMAIN_NAME=${DOMAIN_NAME}
ACME_EMAIL=${ACME_EMAIL}
CORS_ALLOWED_ORIGINS=https://${DOMAIN_NAME}
DB_ROOT_PASSWORD=${DB_ROOT_PW}
DB_USER=campuscore_app
DB_PASSWORD=${DB_APP_PW}
JWT_SECRET=${JWT_KEY}
JWT_EXPIRATION_MS=3600000
DDL_AUTO=update
SEED_ENABLED=false
DEMO_PASSWORD=
EOF
  unset DB_ROOT_PW DB_APP_PW JWT_KEY
  echo "Created .env with chmod 600 and freshly generated secrets."
else
  echo "Existing .env preserved."
fi

echo "=== 7. Building & starting all 9 CampusCore containers + Caddy HTTPS ==="
${DOCKER_CMD} compose -f docker-compose.yml -f docker-compose.https.yml up -d --build

echo "=== 8. Waiting for containers to stabilize & applying migrations 001->002->003 ==="
sleep 15
${DOCKER_CMD} compose -f docker-compose.yml -f docker-compose.https.yml ps
if command -v bash >/dev/null 2>&1; then
  # Use sudo if current user hasn't re-logged for docker group
  sed -i 's/\r$//' deploy/mysql/apply_migrations.sh
  chmod +x deploy/mysql/apply_migrations.sh
  if [[ "${DOCKER_CMD}" == "sudo docker" ]]; then
    sudo -E bash -c "set -a && source .env && set +a && \
      docker compose exec -T mysql mysql -u root -p\"\$DB_ROOT_PASSWORD\" < Database/migrations/001_campuscore_admission_workflow.sql && \
      docker compose exec -T mysql mysql -u root -p\"\$DB_ROOT_PASSWORD\" < Database/migrations/002_campuscore_student_profile_and_security.sql && \
      docker compose exec -T mysql mysql -u root -p\"\$DB_ROOT_PASSWORD\" < Database/migrations/003_campuscore_faculty_management.sql"
  else
    bash deploy/mysql/apply_migrations.sh
  fi
fi

echo "=== 9. Running live HTTPS smoke tests ==="
sleep 10
FRONT_CODE="$(curl -s -o /dev/null -w '%{http_code}' "https://${DOMAIN_NAME}/" || echo '000')"
API_CODE="$(curl -s -o /dev/null -w '%{http_code}' -X POST "https://${DOMAIN_NAME}/api/auth/register-student" -H 'Content-Type: application/json' -d '{}' || echo '000')"
echo "HTTPS Frontend (expect 200): ${FRONT_CODE}"
echo "HTTPS API Validation (expect 400): ${API_CODE}"
echo "=== DONE === Live URL: https://${DOMAIN_NAME}"
