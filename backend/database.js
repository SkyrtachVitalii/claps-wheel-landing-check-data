const { MongoClient, ServerApiVersion } = require("mongodb");

class Database {
  constructor() {
    this.client = new MongoClient(process.env.MONGO_URI, {
      serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
      },
    });
    this.db = null;
  }

  async connect() {
    try {
      await this.client.connect();
      this.db = this.client.db("bonusWheelCluster");

      console.log("✅ Підключено до MongoDB Atlas");
    } catch (error) {
      console.error("❌ Помилка підключення до MongoDB:", error);
      process.exit(1);
    }
  }

  getCollection(collectionName) {
    if (!this.db) {
      throw new Error("Database not connected");
    }
    return this.db.collection(collectionName);
  }
}

module.exports = new Database();
