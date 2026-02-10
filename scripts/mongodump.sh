#!/usr/bin/env bash
# Simple mongodump wrapper for Atlas or local MongoDB
# Usage: ./scripts/mongodump.sh "$MONGODB_URI"

set -euo pipefail

URI=${1:-${MONGODB_URI:-}}
if [ -z "$URI" ]; then
  echo "Usage: $0 '<MONGODB_URI>' or export MONGODB_URI and run without args"
  exit 1
fi

OUT="backups/backup-$(date +%F-%H%M%S).gz"
mkdir -p backups

echo "Running mongodump against $URI → $OUT"
mongodump --uri="$URI" --archive="$OUT" --gzip

echo "Backup complete: $OUT"
