// Rebuild the same Extended JSON arrays, including IDs, dates and numeric types.
const fs = require("node:fs");
let seed = 2217;
function random() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return seed / 4294967296;
}
const pick = xs => xs[Math.floor(random() * xs.length)];
const id = n => ({$oid: "65b14100" + n.toString(16).padStart(16, "0")});
const int = n => ({$numberInt:String(n)});
const long = n => ({$numberLong:String(n)});
const time = (start, days) =>
  ({$date:new Date(Date.parse(start) + Math.floor(random()*days*86400)*1000).toISOString()});
const list = (n,f) => Array.from({length:n},(_,i)=>f(i));
const first = "Dana Amina Laura Madina Arman Ruslan Marat Adil Zere Aisha Alan Ilyas Miras Ayan Asem Alina Timur Sara Daniyar Rayan".split(" ");
const family = "S. K. B. T. D. R. A. M. J. O. N. G. I. L.".split(" ");
const customers = list(5000,i=>({
  _id:id(i ? 10000+i : 3), name:pick(first)+" "+pick(family),
  email:"buyer"+(i+1)+"@example.test"
}));
const brands = "Qala Steppe Arka Saryarka Alma Altai Esil Samal Tulpar Dala".split(" ");
const stores = "Stationery Supply Studio Corner Market Goods Store Select Depot House".split(" ");
const sellers = list(100,i=>({_id:id(i ? 20000+i : 1),
  displayName:brands[i%10]+" "+stores[Math.floor(i/10)]}));
const catalog = {
  stationery:[["A5 Dotted Notebook",3790],["Gel Pen Set",990],["A4 Folder",750],
    ["Pencil Case",1490],["Grid Pad",1200],["Desk Planner",3300],["Sketchbook",2490]],
  electronics:[["USB-C Cable",2490],["Wireless Mouse",5990],["Laptop Stand",9400],
    ["Travel Charger",7490],["Power Bank",12500],["Desk Lamp",5500],["Phone Stand",1990]],
  home:[["Cotton Towel",2200],["Storage Basket",2990],["Glass Jug",4300],
    ["Tea Mug",1990],["Cushion Cover",3500],["Lunch Box",2900],["Wall Clock",6100]]
};
const colors = ["Olive","Sand","Black","Blue","Coral","Grey","White","Mint"];
const products = list(4000,i=>{
  const shop=sellers[i%100], slot=Math.floor(i/100);
  const category=Object.keys(catalog)[(i%100+slot)%3];
  const [model,base]=catalog[category][Math.floor(slot/3)%7];
  const color=colors[(Math.floor(slot/21)+i%100)%colors.length];
  const amount=Math.round(base*(0.8+random()*0.45)/10)*1000;
  return {_id:id(i ? 30000+i : 2), title:i ? model+" - "+color : model,
    description:i ? model+" in "+color.toLowerCase()+". Sold individually." :
      "A notebook with 160 dotted pages and a green cover.",
    category, priceMinor:long(i ? amount : 379000),
    stock:int(i ? Math.floor(random()**2*220) : 80),
    status:i<10 || random()>0.07 ? "active":"archived",
    seller:{id:shop._id,displayName:shop.displayName}};
});
// A few popular products, many less frequent ones. Never repeat a listing in a cart.
const available=products.filter(p=>p.status==="active" && +p.stock.$numberInt>=5);
function lines(pool) {
  const count=1+Math.floor(random()*5), chosen=new Set();
  while (chosen.size<count) chosen.add(pool[Math.floor(random()**2*pool.length)]);
  return [...chosen].map(p=>({p,qty:pick([1,1,1,1,1,2,2,3,4,5])}));
}
const carts=list(400,i=>({
  _id:id(i ? 40000+i : 4), customerId:customers[i]._id,
  updatedAt:time("2026-11-24",7),
  items:(i ? lines(available) : [{p:products[0],qty:1},{p:products[1],qty:1}])
    .map(({p,qty})=>({productId:p._id,qty:int(qty)}))
}));
const orders=list(6000,i=>{
  const createdAt=i ? time("2026-06-01",183) : {$date:"2026-02-05T11:30:00.000Z"};
  const sales=i ? lines(products) : [{p:products[0],qty:2}];
  const items=sales.map(({p,qty})=>{
    const regular=+p.priceMinor.$numberLong;
    const unit=i ? (random()<0.2 ? Math.round(regular*0.90) : regular) : 349000;
    return {productId:p._id,sellerId:p.seller.id,titleAtPurchase:p.title,
      unitPriceMinor:long(unit),qty:int(qty)};
  });
  const total=items.reduce((s,item)=>s+item.qty.$numberInt*item.unitPriceMinor.$numberLong,0);
  const buyer=i ? Math.floor(random()**1.45*customers.length) : 0;
  const status=random()<0.05 ? "cancelled" :
    createdAt.$date>"2026-11-27" ? "confirmed":"completed";
  return {_id:id(i ? 50000+i : 5),customerId:customers[buyer]._id,
    createdAt,status,totalMinor:long(total),items};
});
for (const [name,docs] of Object.entries({sellers,customers,products,carts,orders})) {
  fs.writeFileSync("data/"+name+".json","[\n"+docs.map(d=>JSON.stringify(d)).join(",\n")+"\n]\n");
  console.log(name,docs.length);
}
