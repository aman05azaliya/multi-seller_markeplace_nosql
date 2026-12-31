// Q11 (operation 2). Which in-stock sets or notebooks pass the buyer’s price, color and shop filters?
db = db.getSiblingDB("marketplace_midterm");
const rows = db.products.find({
  $and:[
    {category:"stationery", stock:{$gt:0}, priceMinor:{$lte:Long(400000)}},
    {$or:[{title:/notebook/i},{title:/set/i}]},
    {$nor:[{status:"archived"},{"seller.displayName":{$in:["Steppe Supply","Arka Market"]}}]},
    {title:{$not:/grey/i}, "seller.displayName":{$ne:"Dala Store"}}
  ]
}, {title:1,priceMinor:1,"seller.displayName":1}).sort({priceMinor:1,_id:1}).limit(3);
for (const p of rows) print(p.priceMinor+"  "+p.title+"  "+p.seller.displayName);
