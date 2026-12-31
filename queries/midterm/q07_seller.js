// Q07 (operation 7). Which lines should Qala Stationery pack next?
db = db.getSiblingDB("marketplace_midterm");
const seller = ObjectId("65b141000000000000000001");
const rows = db.orders.aggregate([
  {$match:{"items.sellerId":seller, status:"confirmed"}},
  {$sort:{createdAt:-1,_id:-1}}, {$limit:3},
  {$project:{createdAt:1, lines:{$filter:{input:"$items",as:"i",
    cond:{$eq:["$$i.sellerId",seller]}}}}}
]).toArray();
for (const o of rows)
  for (const i of o.lines) print(o._id+"  "+i.qty+" x "+i.titleAtPurchase);
