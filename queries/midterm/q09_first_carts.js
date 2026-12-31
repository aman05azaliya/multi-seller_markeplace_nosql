// Q09 (operation 5). Can two buyers each start a cart with one notebook?
db = db.getSiblingDB("marketplace_midterm");
const ids = ["65b1410000000000000028a0","65b1410000000000000028a1"];
const productId = ObjectId("65b141000000000000000002");
const carts = ids.map((id,i)=>({
  _id:ObjectId("65b14100000000000000000"+(7+i)), customerId:ObjectId(id),
  items:[{productId,qty:Int32(1)}], updatedAt:ISODate("2026-12-01T09:05:00Z")
}));
printjson(db.carts.insertMany(carts));
