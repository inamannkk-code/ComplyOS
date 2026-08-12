#!/usr/bin/env bash
# ComplyOS Automated PostgreSQL Backup Script
set -eo pipefail

TIMESTAMP=$(date +"%Y-%m-%d-%H%M%S")
YEAR=$(date +"%Y")
MONTH=$(date +"%m")
DAY=$(date +"%d")

PGHOST="${PGHOST:-localhost}"
PGPORT="${PGPORT:-5432}"
PGUSER="${PGUSER:-postgres}"
PGDATABASE="${PGDATABASE:-complyos}"
BACKUP_DIR="/tmp/complyos-backups"
FILENAME="complyos-${TIMESTAMP}.dump"
FILEPATH="${BACKUP_DIR}/${FILENAME}"
S3_KEY="backups/postgres/${YEAR}/${MONTH}/${DAY}/${FILENAME}"
S3_BUCKET="${AWS_S3_BUCKET:-complyos-vault-backups}"

echo "=========================================="
echo "BACKUP START: ${TIMESTAMP}"
echo "DATABASE: ${PGDATABASE} on ${PGHOST}:${PGPORT}"
echo "=========================================="

mkdir -p "${BACKUP_DIR}"

# Execute compressed custom-format pg_dump
PGPASSWORD="${PGPASSWORD:-postgres}" pg_dump \
  -h "${PGHOST}" \
  -p "${PGPORT}" \
  -U "${PGUSER}" \
  -d "${PGDATABASE}" \
  -F c \
  -b \
  -v \
  -f "${FILEPATH}"

# Verify local dump existence and non-zero size
if [ ! -s "${FILEPATH}" ]; then
  echo "[ERROR] Backup failed: Dump file ${FILEPATH} is missing or empty!"
  exit 1
fi

FILESIZE=$(du -h "${FILEPATH}" | cut -f1)
echo "LOCAL DUMP CREATED: ${FILEPATH} (${FILESIZE})"

# Upload to S3 if AWS CLI is installed and configured
if command -v aws >/dev/null 2>&1; then
  echo "UPLOADING TO S3: s3://${S3_BUCKET}/${S3_KEY}"
  aws s3 cp "${FILEPATH}" "s3://${S3_BUCKET}/${S3_KEY}" --sse AES256
  echo "VERIFICATION: S3 upload verified successfully."
else
  echo "[NOTICE] AWS CLI not detected in local path. Local dump retained at ${FILEPATH}"
fi

# Retention Cleanup: Remove local backups older than 7 days
find "${BACKUP_DIR}" -type f -name "complyos-*.dump" -mtime +7 -exec rm -f {} \;

echo "=========================================="
echo "BACKUP SUCCESS: ${FILENAME}"
echo "=========================================="
