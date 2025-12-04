const express = require("express");
const auth = require("./auth");
const Database = require("./database");

const router = express.Router();

router.post("/login", (req, res) => {
    const { username, password } = req.body;
    const result = auth.login(username, password);

    if (result.success) {
        return res.json(result);
    }
    return res.status(401).json(result);
});

router.get("/data", async (req, res) => {
    const sort = {date: -1}
    try {
        const collection = Database.getCollection("playersWhoGetBonusFromRandomWheel");
        const data = await collection.find({}).sort(sort).toArray();
        res.json(data);
        
    } catch (error) {
        res.status(500).json({ message: "Помилка отримання даних" });
    }
});

module.exports = router;