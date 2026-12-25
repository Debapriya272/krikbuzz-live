const express = require("express");
const router = express.Router();

const { getLeaderboard } = require("../controllers/leaderboardController");

// Get global leaderboard
router.get("/", getLeaderboard);

module.exports = router;