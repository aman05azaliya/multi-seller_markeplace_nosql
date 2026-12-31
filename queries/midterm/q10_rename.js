// Q10 (operation 1). How can all listing pages show the new shop name together?
const session = db.getMongo().startSession();
const shop = session.getDatabase("marketplace_midterm");
const id = ObjectId("65b141000000000000000001");
const name = "Qala Paper";
try {
  session.startTransaction({writeConcern:{w:"majority"}});
  const seller = shop.sellers.updateOne({_id:id},{$set:{displayName:name}});
  if (!seller.matchedCount) throw Error("Seller missing");
  const copies = shop.products.updateMany({"seller.id":id},
    {$set:{"seller.displayName":name}});
  session.commitTransaction();
  print("Seller changes: "+seller.modifiedCount+" / listing changes: "+copies.modifiedCount);
} catch (e) {
  try { session.abortTransaction(); } catch { /* already closed */ }
  throw e;
} finally { session.endSession(); }
