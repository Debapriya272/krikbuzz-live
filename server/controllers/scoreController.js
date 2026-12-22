const Ball = require("../models/Ball");
const calculateScore = require("../utils/scoreCalculator");
// Get match score
const getMatchScore = async (req, res) => {
    try {
        const { id } = req.params;

        const innings1Balls = await Ball.find({
            matchId: id,
            innings: 1
        }).sort({ sequenceNumber: 1 });

        const innings2Balls = await Ball.find({
            matchId: id,
            innings: 2
        }).sort({ sequenceNumber: 1 });
        
        const innings1Score = calculateScore(innings1Balls);
        const innings2Score = calculateScore(innings2Balls);

        return res.status(200).json({
            message: "Score fetched successfully",
            innings1: innings1Score,
            innings2: innings2Score
        });

    } catch (error) {
        console.error("Score calculation error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};

module.exports = { getMatchScore };