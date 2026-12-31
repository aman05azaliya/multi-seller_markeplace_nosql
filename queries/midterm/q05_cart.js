// Q05 (operation 6). What would the items in this cart cost now?
db = db.getSiblingDB("marketplace_midterm");
const rows = db.carts.aggregate([
  {$match:{customerId:ObjectId("65b141000000000000000003")}},
  {$unwind:"$items"},
  {$lookup:{from:"products", localField:"items.productId", foreignField:"_id", as:"p"}},
  {$unwind:"$p"},
  {$project:{_id:0, title:"$p.title", qty:"$items.qty", unit:"$p.priceMinor",
    amount:{$multiply:["$items.qty","$p.priceMinor"]},
    available:{$and:[{$eq:["$p.status","active"]},{$gte:["$p.stock","$items.qty"]}]}}}
]).toArray();
for (const row of rows) print(EJSON.stringify(row));
