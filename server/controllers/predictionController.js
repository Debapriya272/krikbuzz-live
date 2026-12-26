const Prediction = require("../models/Prediction");
const Match = require("../models/Match");
const createPrediction = async (req, res) => {
    try {
        const { matchId, predictedWinner } = req.body;
        const userId = req.user.userId;
        const match = await Match.findById(matchId);

        if (!match) {
            return res.status(404).json({
                message: "Match not found"
            });
        }
        if (match.status === "completed") {
            return res.status(400).json({
                message: "Cannot predict a completed match"
            });
        }
        if (
           predictedWinner !== match.team1.name &&
           predictedWinner !== match.team2.name
        ) {
           return res.status(400).json({
               message: "Invalid predicted winner. Choose one of the participating teams."
           });
        }
        const existingPrediction = await Prediction.findOne({
            userId,
            matchId
        });
        if (existingPrediction) {
            return res.status(400).json({
                message: "You have already predicted this match"
            });
        }
        const prediction = await Prediction.create({
            userId,
            matchId,
            predictedWinner
        });
        res.status(201).json({
            message: "Prediction submitted successfully",
            prediction
        });
    } catch (error) {
        console.error("Prediction creation error:", error.message);

        if (error.code === 11000) {
            return res.status(400).json({
                message: "You have already predicted this match"
            });
        }

        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};
const getMyPredictions = async (req, res) => {
    try {
        const userId = req.user.userId;

        const predictions = await Prediction.find({ userId })
            .populate("matchId", "team1 team2 status result")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: predictions.length,
            predictions
        });
    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};
const evaluatePredictions = async (matchId) => {
    try {
        const match = await Match.findById(matchId);

        if (!match || match.status !== "completed") {
            throw new Error("Match is not completed");
        }

        const actualWinner = match.result === "Match tied"
            ? null
            : match.result.split(" won by ")[0];

        const predictions = await Prediction.find({
            matchId,
            isEvaluated: false
        });

        for (const prediction of predictions) {
            prediction.points =
                actualWinner && prediction.predictedWinner === actualWinner ? 10 : 0;

            prediction.isEvaluated = true;

            await prediction.save();
        }

        return predictions.length;

    } catch (error) {
        console.error("Prediction evaluation failed:", error.message);
        throw error;
    }
};
module.exports = {
    createPrediction,
    getMyPredictions,
    evaluatePredictions
};