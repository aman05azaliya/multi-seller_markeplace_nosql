db = db.getSiblingDB("marketplace_midterm");
const expected = {sellers:100,customers:5000,products:4000,carts:400,orders:6000};
if (process.env.AFTER_DEMO==="1") { expected.orders++; expected.carts++; }
for (const [name,n] of Object.entries(expected)) {
  const info = db.getCollectionInfos({name})[0].options;
  assert(info.validator.$jsonSchema && info.validationLevel==="strict" &&
    info.validationAction==="error", name+" validator");
  const c=db.getCollection(name);
  assert.strictEqual(n,c.countDocuments(),name);
  assert.strictEqual(0,c.countDocuments({$nor:[info.validator]}),name+" invalid documents");
  print(name+" "+n);
}
function check(source, field, to, mismatch) {
  const pipeline = field.startsWith("items.") ? [{$unwind:"$items"}] : [];
  pipeline.push({$lookup:{from:to,localField:field,foreignField:"_id",as:"target"}});
  const fail = [{"target.0":{$exists:false}}];
  if (mismatch) fail.push({$expr:{$ne:[mismatch[0],{$first:mismatch[1]}]}});
  pipeline.push({$match:{$or:fail}},{$count:"errors"});
  const errors=db.getCollection(source).aggregate(pipeline).toArray()[0]?.errors ?? 0;
  print(source+"."+field+" -> "+to+": "+errors+" errors");
  assert.strictEqual(0,errors,field);
}
check("products","seller.id","sellers",["$seller.displayName","$target.displayName"]);
check("carts","customerId","customers");
check("carts","items.productId","products");
check("orders","customerId","customers");
check("orders","items.productId","products",["$items.sellerId","$target.seller.id"]);
check("orders","items.sellerId","sellers");
printjson(db.orders.aggregate([
  {$unwind:"$items"},{$group:{_id:"$items.productId",lines:{$sum:1}}},
  {$group:{_id:null, distinct:{$sum:1},lines:{$sum:"$lines"},most:{$max:"$lines"},
    once:{$sum:{$cond:[{$eq:["$lines",1]},1,0]}}}}
]).toArray());
