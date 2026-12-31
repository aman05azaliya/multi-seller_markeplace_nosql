// Refuse to drop anything outside this checkout's dedicated local replica set.
const opts = db.adminCommand({getCmdLineOpts:1}).parsed;
if (process.env.RESET !== "marketplace_midterm" || db.hello().setName !== "marketRS" ||
    opts.net.port !== 27817 || opts.storage.dbPath !== process.cwd()+"/.local/db")
  throw Error("Wrong database instance, folder or RESET value");
printjson(db.getSiblingDB("marketplace_midterm").dropDatabase());
