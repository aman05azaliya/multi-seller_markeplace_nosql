#!/usr/bin/env bash
# Start only this project's disposable single-node replica set.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p .local/db
port=27817
uri="mongodb://localhost:$port"
if ! mongosh "$uri/?directConnection=true&serverSelectionTimeoutMS=1500" --quiet --eval 'db.adminCommand({ping:1})' >/dev/null 2>&1; then
  nohup mongod --bind_ip 127.0.0.1 --port "$port" --replSet marketRS \
    --dbpath "$PWD/.local/db" --logpath "$PWD/.local/server.log" >.local/start.log 2>&1 </dev/null &
  sleep 2
fi
mongosh "$uri/?directConnection=true" --quiet --eval '
  const config = db.adminCommand({getCmdLineOpts:1}).parsed
  if (config.storage.dbPath !== process.cwd()+"/.local/db" ||
      (config.replication.replSetName || config.replication.replSet) !== "marketRS") throw Error("Port belongs to a different instance")
  if (!db.hello().setName) rs.initiate({_id:"marketRS",members:[{_id:0,host:"localhost:27817"}]})
  for (let n=0; n<150 && !db.hello().isWritablePrimary; n++) sleep(200)
  if (!db.hello().isWritablePrimary) throw Error("Primary election timed out")
  print("marketRS is ready")
'
printf 'MONGODB_URI=%s/?replicaSet=marketRS\n' "$uri" > .local/env
