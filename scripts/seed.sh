#!/usr/bin/env bash
set -euo pipefail
: "${MONGODB_URI:?Export MONGODB_URI first}"
node data/generate.js
mongosh "$MONGODB_URI" --quiet --file schema/create_collections.js
mongoimport --uri "$MONGODB_URI" --db marketplace_midterm --collection products \
  --file data/products.json --jsonArray --stopOnError
mongosh "$MONGODB_URI" --quiet --file data/load.js
mongosh "$MONGODB_URI" --quiet --file tests/audit.js
