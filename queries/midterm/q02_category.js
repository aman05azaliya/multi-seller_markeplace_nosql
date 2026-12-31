// Q02 (operation 2). Which 20 active stationery listings have the lowest prices?
db = db.getSiblingDB("marketplace_midterm");
const rows = db.products.find(
  {category:"stationery", status:"active"},
  {title:1, priceMinor:1, "seller.displayName":1}
).sort({priceMinor:1, _id:1}).limit(20).toArray();
print(rows.length+" listings, first three (tiyn)");
for (const p of rows.slice(0,3)) print(p.priceMinor+"  "+p.title+"  "+p.seller.displayName);
