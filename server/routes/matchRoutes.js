const { getMatchScore } = require("../controllers/scoreController");

const express = require("express");

const router = express.Router();

const { createMatch, startMatch, runBallSimulator, stopBallSimulator, getMatchBalls} = require("../controllers/matchController");

// Create match route
router.post("/", createMatch);
// Start a match
router.patch("/:id/start", startMatch);
// Run the ball simulator
router.post("/:id/simulate", runBallSimulator);
// Stop the ball simulator
router.post("/:id/stop-simulator", stopBallSimulator);
// Get match score
router.get("/:id/score", getMatchScore);
// Get ball history
router.get("/:id/balls", getMatchBalls);

module.exports = router;
