db = db.getSiblingDB("marketplace_midterm");
// Each update must fail without changing its source document.
function reject(name, key, changes, code=121) {
  let actual;
  try { db.getCollection(name).updateOne(key,{$set:changes}); }
  catch (e) { actual=e.code; }
  assert.strictEqual(actual,code, name+" "+Object.keys(changes));
}
const book=ObjectId("65b141000000000000000002");
const buyer=ObjectId("65b141000000000000000003");
const cart={customerId:buyer};
reject("sellers",{}, {displayName:""});
reject("customers",{}, {email:"broken"});
reject("products",{_id:book},{"seller.displayName":"X".repeat(81)});
reject("products",{_id:book},{stock:Int32(-1)});
reject("products",{_id:book},{priceMinor:Double(379000)});
reject("carts",cart,{"items.0.qty":Int32(6)});
reject("carts",cart,{"items.1.productId":book,"items.1.qty":Int32(3)});
const lines=db.products.find().limit(21).toArray().map(p=>({productId:p._id,qty:Int32(1)}));
reject("carts",cart,{items:lines});
reject("carts",cart,{customerId:ObjectId("65b141000000000000002711")},11000);
reject("orders",{}, {items:[]});
reject("orders",{_id:ObjectId("65b141000000000000000005")},{totalMinor:Long(698001)});
print("PASS: ten invalid updates and a duplicate cart rejected");
