// Q04 (operation 5). Can this buyer set the notebook quantity to two?
db = db.getSiblingDB("marketplace_midterm");
const r = db.carts.updateOne({
  customerId:ObjectId("65b141000000000000000003"),
  "items.productId":ObjectId("65b141000000000000000002")
}, {$set:{"items.$.qty":Int32(2), updatedAt:ISODate("2026-12-01T09:00:00Z")}});
printjson(r);
