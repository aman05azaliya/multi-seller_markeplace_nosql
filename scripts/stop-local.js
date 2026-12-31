// Stop only the server in this repository's .local folder.
const opts = db.adminCommand({getCmdLineOpts:1}).parsed;
if (db.hello().setName !== "marketRS" || opts.net.port !== 27817 ||
    opts.storage.dbPath !== process.cwd()+"/.local/db") throw Error("Wrong instance");
db.getSiblingDB("admin").shutdownServer();
