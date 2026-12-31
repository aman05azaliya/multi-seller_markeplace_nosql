const {MongoClient, ObjectId, Long} = require("mongodb");
const listing = new ObjectId("65b141000000000000000002");
const seller = new ObjectId("65b141000000000000000001");

// Q01. Keep the shape of the product page independent of the rest of the listing.
async function readPage(products) {
  return products.findOne({_id:listing,status:"active"}, {
    projection:{_id:0,title:1,description:1,priceMinor:1,stock:1,"seller.displayName":1}
  });
}

// Q08. A different seller cannot change this listing through this filter.
async function setPrice(products, tiyn) {
  const record = await products.findOneAndUpdate(
    {_id:listing,"seller.id":seller,status:"active"},
    {$set:{priceMinor:Long.fromNumber(tiyn)}},
    {returnDocument:"after",projection:{_id:0,title:1,priceMinor:1,stock:1}}
  );
  if (!record) throw Error("Active listing for this seller not found");
  return record;
}

async function main() {
  if (!process.env.MONGODB_URI) throw Error("Export MONGODB_URI first");
  const client = new MongoClient(process.env.MONGODB_URI);
  try {
    await client.connect();
    const products = client.db("marketplace_midterm").collection("products");
    console.log("Q01 before", await readPage(products));
    console.log("Q08 write", await setPrice(products,409000));
    console.log("Q01 after", await readPage(products));
  } finally {
    await client.close();
  }
}
main().catch(e=>{console.error(e.message); process.exitCode=1;});
