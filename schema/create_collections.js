// Run on an empty database. No implicit drops or changes to existing collections.
db = db.getSiblingDB("marketplace_midterm");
if (db.getCollectionNames().length) throw Error("Expected an empty marketplace_midterm");

const id = {bsonType: "objectId"};
const date = {bsonType: "date"};
const text = maxLength => ({bsonType:"string", minLength:1, maxLength, pattern:"\\S"});
const choice = (...values) => ({bsonType:"string", enum:values});
const number = (bsonType, minimum, maximum) => ({bsonType, minimum, maximum});
const price = number("long", 1, 100000000);
const qty = number("int", 1, 5);
function object(properties, optional = []) {
  const required = Object.keys(properties).filter(k => !optional.includes(k));
  return {bsonType:"object", properties, required, additionalProperties:false};
}
function items(minItems, fields) {
  return {bsonType:"array", minItems, maxItems:20, items:object(fields)};
}
function create(name, schema, rules = []) {
  const validator = {$jsonSchema:schema};
  if (rules.length) validator.$expr = {$and:rules};
  db.createCollection(name, {validator, validationLevel:"strict", validationAction:"error"});
}
const uniqueProducts = {$eq:[
  {$size:"$items"}, {$size:{$setUnion:["$items.productId", []]}}
]};
const correctTotal = {$eq:["$totalMinor", {$sum:{$map:{
  input:"$items", as:"line", in:{$multiply:["$$line.unitPriceMinor", "$$line.qty"]}
}}}]};

create("customers", object({
  _id:id, name:text(100),
  email:{...text(254), pattern:"^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$"}
}));
create("sellers", object({_id:id, displayName:text(80)}));
create("products", object({
  _id:id, title:text(120), description:{bsonType:"string", maxLength:400},
  category:choice("stationery","electronics","home"), priceMinor:price,
  stock:number("int",0,1000000), status:choice("active","archived"),
  seller:object({id, displayName:text(80)})
}, ["description"]));
create("carts", object({
  _id:id, customerId:id, updatedAt:date, items:items(0,{productId:id, qty})
}), [uniqueProducts]);
create("orders", object({
  _id:id, customerId:id, createdAt:date,
  status:choice("confirmed","completed","cancelled"),
  totalMinor:number("long",1,10000000000),
  items:items(1,{productId:id, sellerId:id, titleAtPurchase:text(120),
                 unitPriceMinor:price, qty})
}), [uniqueProducts, correctTotal]);

db.carts.createIndex({customerId:1}, {unique:true});
db.products.createIndex({category:1, status:1, priceMinor:1, _id:1});
db.products.createIndex({"seller.id":1});
db.orders.createIndex({customerId:1, createdAt:-1, _id:-1});
db.orders.createIndex({"items.sellerId":1, createdAt:-1});
print("Created five collections with strict validation and five secondary indexes.");
