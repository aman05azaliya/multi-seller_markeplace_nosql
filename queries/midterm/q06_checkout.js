// Q06 (operation 4). Can both shops fill this order at the prices the buyer saw?
const buyer = ObjectId("65b141000000000000000003");
const orderId = ObjectId("65b141000000000000000006");
const quote = new Map([
  ["65b141000000000000000002", [2,379000]],
  ["65b141000000000000007531", [1,218000]]
]);
const session = db.getMongo().startSession();
const shop = session.getDatabase("marketplace_midterm");
try {
  session.startTransaction({readConcern:{level:"snapshot"},writeConcern:{w:"majority"}});
  const cart = shop.carts.findOne({customerId:buyer});
  if (!cart || cart.items.length !== quote.size) throw Error("Cart changed");
  const items = [];
  let total = 0;
  for (const {productId,qty} of cart.items) {
    const [units,price] = quote.get(productId.toString()) || [];
    if (qty !== units) throw Error("Cart changed");
    const p = shop.products.findOneAndUpdate(
      {_id:productId,status:"active",priceMinor:Long(price),stock:{$gte:qty}},
      {$inc:{stock:Int32(-qty)}}, {returnDocument:"after"});
    if (!p) throw Error("Check price or stock for "+productId);
    items.push({productId, sellerId:p.seller.id, titleAtPurchase:p.title,
      unitPriceMinor:Long(price), qty:Int32(qty)});
    total += price*qty;
  }
  shop.orders.insertOne({_id:orderId,customerId:buyer,items,status:"confirmed",
    createdAt:ISODate("2026-12-01T09:01:00Z"),totalMinor:Long(total)});
  const removed = shop.carts.deleteOne({_id:cart._id,customerId:buyer});
  if (removed.deletedCount !== 1) throw Error("Cart changed");
  session.commitTransaction();
  print("Confirmed "+orderId+" / "+items.length+" lines / "+total+" tiyn");
  print("Carts removed: "+removed.deletedCount);
} catch (e) {
  try { session.abortTransaction(); } catch { /* already closed */ }
  throw e;
} finally { session.endSession(); }
