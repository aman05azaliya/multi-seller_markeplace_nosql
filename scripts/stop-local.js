// Stop only the server in this repository's .local folder.
const opts = db.adminCommand({getCmdLineOpts:1}).parsed;
if (db.hello().setName !== "marketRS" || opts.net.port !== 27817 ||
    opts.storage.dbPath !== process.cwd()+"/.local/db") throw Error("Wrong instance");
try {
  db.getSiblingDB("admin").shutdownServer();
} catch (e) {
  // The server can close its own socket before the shell receives a reply.
  if (e.name !== "MongoNetworkError" || !e.message.includes("closed")) throw e;
  print("Local server closed the connection during shutdown.");
}
