// Q01 (operation 1). What price, stock and seller should the notebook page show?
db = db.getSiblingDB("marketplace_midterm");
const page = db.products.findOne(
  {_id:ObjectId("65b141000000000000000002"), status:"active"},
  {_id:0, title:1, description:1, priceMinor:1, stock:1, "seller.displayName":1}
);
printjson(page);
