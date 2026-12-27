const express = require("express");
const router = express.Router();
const {
    createPrediction,
    createOverPrediction,
    getMyPredictions
} = require("../controllers/predictionController");
const { protect } = require("../middleware/authMiddleware");
// Submit a prediction
router.post("/", protect, createPrediction);
router.post("/:id/predictions", protect, createOverPrediction);
// Get logged-in user's predictions
router.get("/my", protect, getMyPredictions);

module.exports = router;