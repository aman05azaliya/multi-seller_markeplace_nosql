#!/usr/bin/env bash
set -euo pipefail
: "${MONGODB_URI:?Export MONGODB_URI first}"
for file in queries/midterm/q*.js; do
  echo "$file"
  mongosh "$MONGODB_URI" --quiet --file "$file"
done
node app/listing.js
AFTER_DEMO=1 mongosh "$MONGODB_URI" --quiet --file tests/audit.js
mongosh "$MONGODB_URI" --quiet --file tests/after.js
