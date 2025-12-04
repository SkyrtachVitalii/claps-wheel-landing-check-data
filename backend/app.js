require("dotenv").config();
const express = require("express");
const cors = require("cors");
const routes = require("./routes");
const Database = require("./database");
const { execSync } = require("child_process");
const axios = require("axios");

class App {
  constructor() {
    this.app = express();
    this.port = process.env.PORT || 5000;
    this.allowedOrigins = [
      "https://claps.com",
      "https://claps.bet",
      "https://claps.guru",
      "https://prev.cc2.prod.bid",
      "http://127.0.0.1:5500",
    ];
    this.corsOptions = {
      origin: (origin, callback) => {
        if (this.allowedOrigins.indexOf(origin) !== -1 || !origin) {
          callback(null, true);
        } else {
          callback(new Error("Not allowed by CORS"));
        }
      },
      methods: ["POST"],
      allowedHeaders: ["Content-Type"],
    };
    this._currentIP = null;
    this.middlewares();
    this.routes();
    this.database();
    this.updateCurrentIP();
    // this.MONGODB_ATLAS_API_URL = process.env.MONGODB_ATLAS_API_URL;
    // this.MONGODB_ATLAS_GROUP_ID = process.env.MONGODB_ATLAS_GROUP_ID;
    // this.MONGO_PUBLIC_KEY = process.env.MONGO_PUBLIC_KEY;
    // this.MONGODB_ATLAS_API_SECRET = process.env.MONGODB_ATLAS_API_SECRET;
    // this.updateIpWhitelist();
  }

  get currentIP() {
    return this._currentIP;
  }

  set currentIP(ip) {
    this._currentIP = ip;
  }

  middlewares() {
    this.app.use(express.json());
    this.app.use(cors(this.corsOptions));
  }

  routes() {
    this.app.use("/", routes);
  }

  async database() {
    await Database.connect();
  }

  async updateCurrentIP() {
    try {
      const ip = execSync("curl ifconfig.me").toString().trim();
      this.currentIP = ip;
    } catch (error) {
      console.error("Не вдалося отримати IP:", error);
    }
  }

  // async updateIpWhitelist() {
  //   const currentIp = this.currentIP;
  //   console.log("currentIp - " + currentIp);
  //   try {
  //     const response = await axios.post(
  //       `${this.MONGODB_ATLAS_API_URL}/groups/${this.MONGODB_ATLAS_GROUP_ID}/accessList`,
  //       [
  //         {
  //           ipAddress: currentIp,
  //           comment: "Updated by script",
  //         },
  //       ],
  //       {
  //         auth: {
  //           username: this.MONGODB_ATLAS_API_URL,
  //           password: this.MONGODB_ATLAS_API_SECRET,
  //         },
  //       }
  //     );

  //     console.log(
  //       "IP address successfully added to the IP access list:",
  //       response.data
  //     );
  //   } catch (error) {
  //     console.error("Error updating the IP access list:", error);
  //   }
  // }

  start() {
    this.app.listen(this.port, async () => {
      console.log(`Сервер працює на порту ${this.port}`);
      console.log(`IP серверу: ${this._currentIP}`)
    });
  }
}

module.exports = App;
