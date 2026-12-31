// Q03 (operation 3). What are the totals and statuses of the last 20 orders?
db = db.getSiblingDB("marketplace_midterm");
const rows = db.orders.find(
  {customerId:ObjectId("65b141000000000000000003")},
  {createdAt:1, status:1, totalMinor:1}
).sort({createdAt:-1, _id:-1}).limit(20).toArray();
print(rows.length+" orders, latest three (tiyn)");
for (const o of rows.slice(0,3)) print(o.createdAt.toISOString()+"  "+o.status+"  "+o.totalMinor);
