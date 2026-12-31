db = db.getSiblingDB("marketplace_midterm");
for (const name of ["sellers","customers","carts","orders"]) {
  const raw = require("fs").readFileSync("data/"+name+".json","utf8");
  const docs = EJSON.parse(raw, {relaxed:false});
  db.getCollection(name).insertMany(docs);
  print(name+" inserted: "+docs.length);
}
