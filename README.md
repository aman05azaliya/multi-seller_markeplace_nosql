# Multi-seller marketplace

Advanced Databases (NoSQL), RBDNoSQL 2217. Topic 7, group SE-2508.
Assem Ozharova and Azaliya Amanbayeva.

One buyer can check out items from several sellers together. Each seller sees only its own lines.
The demo follows an A5 notebook from the product page to a confirmed order, then changes the shop name and price.

[Report](docs/midterm/Midterm_Ozharova_Amanbayeva_SE-2508.pdf) · [Slides](docs/midterm/Marketplace.pptx) · [Final CRD](docs/midterm/final-crd.png) · [Use cases](docs/midterm/use-cases.png) · [Sequence](docs/midterm/sequence.png) · [Results](docs/midterm/results)

## 1. Start a local instance

Tested on macOS (Apple silicon) with Git 2.50.1, Bash 3.2.57, MongoDB Community 9.0.9,
mongosh 2.14.3, MongoDB Database Tools 100.16.1 (mongoimport), Node.js 26.14.0,
npm 11.21.3 and the Node.js MongoDB driver 6.21.0 (locked by npm).
Use one terminal in the project root for all commands. The first npm install needs internet.

```bash
git clone https://github.com/aman05azaliya/multi-seller_markeplace_nosql.git
cd multi-seller_markeplace_nosql
npm ci --no-audit --no-fund
bash scripts/local.sh
source .local/env
export MONGODB_URI
mongosh "$MONGODB_URI" --quiet --eval 'print(db.hello().isWritablePrimary)'
```

Expect `true`. For a ZIP, open the extracted project directory and start at `npm ci`.
The script starts a one-member replica set named marketRS on loopback port 27817.
It writes local files under the ignored .local directory. The checkout and rename transactions
require replica set support. A standalone mongod on port 27017 can keep running.
If port 27817 belongs to a different instance, stop that instance in its own project first.
For a new terminal in the same directory, repeat the last four commands.
The application reads only the exported environment variable. See .env.example for its format.

## 2. Build from empty

```bash
bash scripts/seed.sh
```

The script refuses to replace an existing database. For a fresh start after a demo, use section 5.
The following commands show the exact steps inside the script. Run these **instead of** seed.sh if stepping through manually.

```bash
node data/generate.js
mongosh "$MONGODB_URI" --quiet --file schema/create_collections.js
mongoimport --uri "$MONGODB_URI" --db marketplace_midterm --collection products \
  --file data/products.json --jsonArray --stopOnError
mongosh "$MONGODB_URI" --quiet --file data/load.js
mongosh "$MONGODB_URI" --quiet --file tests/audit.js
```

The seed is 2217. The generator recreates all five JSON arrays byte for byte.
The loader parses Extended JSON with relaxed mode off and calls insertMany on sellers,
customers, carts and orders. The audit checks 100 sellers, 5,000 customers, 4,000 listings,
400 carts and 6,000 orders. All six reference checks must print zero errors.
The files in data/samples and docs/a3 come from Assignment 3 and are outside the import.

## 3. Test rejection and rollback before the demo

```bash
mongosh "$MONGODB_URI" --quiet --file tests/reject.js
mongosh "$MONGODB_URI" --quiet --file tests/validation.js
bash tests/rollback.sh
```

The first test catches code 121 for six units. The second tries ten invalid updates and a duplicate cart.
The last test temporarily changes the second item. It tries zero stock and then a different price.
Both errors are expected. Each must leave 80 notebooks, one buyer cart and 6,000 orders.
The script restores the original inputs on exit.

## 4. Run the queries and the application

```bash
bash scripts/demo.sh
```

These are the equivalent individual commands. Use one route per rebuild.

```bash
for file in queries/midterm/q*.js; do
  mongosh "$MONGODB_URI" --quiet --file "$file" || break
done
node app/listing.js
AFTER_DEMO=1 mongosh "$MONGODB_URI" --quiet --file tests/audit.js
mongosh "$MONGODB_URI" --quiet --file tests/after.js
```

| File | A3 operation | What to check |
|---|---|---|
| Q01 | 1 | One active product, including its seller name |
| Q02 | 2 | First 20 stationery listings by price, with ID as a tie-breaker |
| Q03 | 3 | Up to 20 recent orders for one buyer |
| Q04 | 5 | Set the existing notebook line to two units |
| Q05 | 6 | Follow product references for the current cart quote |
| Q06 | 4 | Decrement both stocks, insert the order and delete the cart in one transaction |
| Q07 | 7 | Keep only the current seller's lines from three recent confirmed orders |
| Q08 | 8 | Set a new price for a listing owned by the seller |
| Q09 | 5 | Batch two first-item requests from different buyers with insertMany |
| Q10 | 1 | Maintain the copied name for the product page on a shop rename |
| Q11 | 2 | Apply the buyer's extra category filters |

Q02 and Q03 print the count and first three matches. The files in docs/midterm/results contain
terminal screenshots and matching stdout. Q06 uses a fixed buyer quote and order ID for replay on
a fresh database. Q09 uses two fixed cart IDs. Rebuild before running the whole demo again.
The driver reads the listing, writes 409,000 tiyn, then reads it again. It closes the connection in a finally block.
Expect 6,001 orders and 401 carts after the run. The order still uses 379,000 tiyn per notebook.

## 5. Rebuild during the defense

**This drops only marketplace_midterm on the dedicated local instance in this project.**
The reset checks the set name, port, data directory and explicit RESET value.

```bash
RESET=marketplace_midterm mongosh "$MONGODB_URI" --quiet --file scripts/reset-local.js
bash scripts/seed.sh
```

For the two live queries, start immediately after seed. Q04 sets the quantity. Q05 reads the updated cart.

```bash
mongosh "$MONGODB_URI" --quiet --file queries/midterm/q04_quantity.js
mongosh "$MONGODB_URI" --quiet --file queries/midterm/q05_cart.js
```

Expect 758,000 plus 218,000 tiyn. To finish the purchase run Q06 once. To return to the start, repeat section 5.

```bash
mongosh "$MONGODB_URI" --quiet --file queries/midterm/q06_checkout.js
```

To stop just the project server after practice, run the following command. The data remains on disk.

```bash
mongosh "$MONGODB_URI" --quiet --file scripts/stop-local.js
```
