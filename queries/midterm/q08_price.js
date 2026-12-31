// Q08 (operation 8). Can Qala change its notebook price to 3,990 KZT?
db = db.getSiblingDB("marketplace_midterm");
const r = db.products.findOneAndUpdate({
  _id:ObjectId("65b141000000000000000002"), status:"active",
  "seller.id":ObjectId("65b141000000000000000001")
}, {$set:{priceMinor:Long(399000)}},
  {returnDocument:"after",projection:{_id:0,title:1,priceMinor:1,stock:1}});
printjson(r);
