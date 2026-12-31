db = db.getSiblingDB("marketplace_midterm");
const bad = {customerId:ObjectId("65b1410000000000000028a2"),
  updatedAt:ISODate("2026-12-01T09:00:00Z"),
  items:[{productId:ObjectId("65b141000000000000000002"),qty:Int32(6)}]};
try {
  db.carts.insertOne(bad);
  throw Error("Expected a validation error");
} catch (e) {
  assert.strictEqual(e.code,121);
  print(e.name+" "+e.code+": "+e.message);
  print(EJSON.stringify(e.errInfo.details));
}
