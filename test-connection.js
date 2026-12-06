const { MongoClient } = require('mongodb');

const uri = "mongodb+srv://tuse363656_db_user:Bhargav6464@cluster0.hqrveao.mongodb.net/mydb?appName=Cluster0";

async function run() {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    console.log("✅ Connected successfully!");
    await client.db("mydb").command({ ping: 1 });
    console.log("✅ Ping successful!");
  } catch (err) {
    console.error("❌ Connection failed:", err);
  } finally {
    await client.close();
  }
}

run();