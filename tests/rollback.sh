#!/usr/bin/env bash
# Use immediately after seed. Each bad quote must leave the first item untouched.
set -euo pipefail
: "${MONGODB_URI:?Export MONGODB_URI first}"
shell() { mongosh "$MONGODB_URI" --quiet --eval "db=db.getSiblingDB('marketplace_midterm'); $1"; }
cable='ObjectId("65b141000000000000007531")'
check='assert.strictEqual(db.products.findOne({_id:ObjectId("65b141000000000000000002")}).stock,80);
assert.strictEqual(db.carts.countDocuments({customerId:ObjectId("65b141000000000000000003")}),1);
assert.strictEqual(db.orders.countDocuments(),6000);'
shell "$check assert.strictEqual(db.products.findOne({_id:$cable}).stock,2);
assert.strictEqual(+db.products.findOne({_id:$cable}).priceMinor,218000);"
restore() {
  shell "db.products.updateOne({_id:$cable},{\$set:{stock:Int32(2),priceMinor:Long(218000)}});
    db.carts.updateOne({_id:ObjectId('65b141000000000000000004')},
    {\$set:{'items.0.qty':Int32(1),updatedAt:ISODate('2026-11-25T16:41:31Z')}});" >/dev/null
}
trap restore EXIT
mongosh "$MONGODB_URI" --quiet --file queries/midterm/q04_quantity.js >/dev/null
for change in 'stock:Int32(0)' 'stock:Int32(2),priceMinor:Long(219000)'; do
  shell "db.products.updateOne({_id:$cable},{\$set:{$change}});" >/dev/null
  if output=$(mongosh "$MONGODB_URI" --quiet --file queries/midterm/q06_checkout.js 2>&1); then
    echo "Unexpected checkout"; exit 1
  fi
  echo "$output" | grep 'Check price or stock for 65b141000000000000007531'
  shell "$check print('PASS: first stock 80, cart retained, orders 6000')"
done
