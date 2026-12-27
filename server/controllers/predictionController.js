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
            predictionType: "winner",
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

const createOverPrediction = async (req, res) => {
    try {
        const { innings, over, bucket } = req.body;
        const { id: matchId } = req.params;
        const userId = req.user.userId;

        if (
            !Number.isInteger(innings) ||
            ![1, 2].includes(innings) ||
            !Number.isInteger(over) ||
            over < 1 ||
            !["0-5", "6-10", "11+"].includes(bucket)
        ) {
            return res.status(400).json({
                message: "Invalid prediction details"
            });
        }

        const match = await Match.findById(matchId);

        if (!match) {
            return res.status(404).json({
                message: "Match not found"
            });
        }

        if (match.status !== "live" || match.currentInnings !== innings) {
            return res.status(400).json({
                message: "Predictions are only allowed for the current live innings"
            });
        }

        const Ball = require("../models/Ball");

        const lastBall = await Ball.findOne({
            matchId,
            innings
        }).sort({ sequenceNumber: -1 });

        let nextOver = 1;

        if (lastBall) {
            const currentOverBalls = await Ball.find({
                matchId,
                innings,
                overNumber: lastBall.overNumber
            });

            const legalBallsInOver = currentOverBalls.filter(
                ball => ball.deliveryType === "legal"
            ).length;

            nextOver = legalBallsInOver >= 6
                ? lastBall.overNumber + 1
                : lastBall.overNumber + 1;
        }

        if (over !== nextOver) {
            return res.status(400).json({
                message: "You can only predict the next over"
            });
        }

        const prediction = await Prediction.create({
            userId,
            matchId,
            predictionType: "over",
            innings,
            over,
            bucket
        });

        return res.status(201).json({
            message: "Over prediction submitted successfully",
            prediction
        });

    } catch (error) {
        console.error("Over prediction error:", error.message);

        if (error.code === 11000) {
            return res.status(400).json({
                message: "You have already predicted this over"
            });
        }

        return res.status(500).json({
            message: "Server error"
        });
    }
};
const evaluateOverPredictions = async (matchId, innings, overNumber) => {
    try {
        const Ball = require("../models/Ball");
        const match = await Match.findById(matchId);

        if (!match) {
            throw new Error("Match not found");
        }
        // Get all deliveries in the predicted over
        const balls = await Ball.find({
            matchId,
            innings,
            overNumber
        });

        const legalBalls = balls.filter(
            ball => ball.deliveryType === "legal"
        ).length;

        // Count wickets across the entire innings
        const allInningsBalls = await Ball.find({
            matchId,
            innings
        });

        const totalWickets = allInningsBalls.filter(
            ball => ball.wicket
        ).length;

        // Check whether the innings has ended
        const inningsEnded =
            match.status === "completed" ||
            match.currentInnings !== innings ||
            balls.filter(ball => ball.wicket).length >= 10 ||
            totalWickets >= 10;

        // Wait until 6 legal balls or innings completion
        if (legalBalls < 6 && !inningsEnded) {
            return 0;
        }

        // Calculate total runs, including extras
        const totalRuns = balls.reduce(
            (sum, ball) => sum + ball.runs + ball.extras,
            0
        );

        let actualBucket;

        if (totalRuns <= 5) {
            actualBucket = "0-5";
        } else if (totalRuns <= 10) {
            actualBucket = "6-10";
        } else {
            actualBucket = "11+";
        }

        const bucketOrder = ["0-5", "6-10", "11+"];

        const actualIndex = bucketOrder.indexOf(actualBucket);

        const predictions = await Prediction.find({
            matchId,
            predictionType: "over",
            innings,
            over: overNumber,
            isEvaluated: false
        });

        for (const prediction of predictions) {
            const predictedIndex = bucketOrder.indexOf(
                prediction.bucket
            );

            const difference = Math.abs(
                actualIndex - predictedIndex
            );

            prediction.points =
                difference === 0 ? 10 :
                difference === 1 ? 3 : 0;

            prediction.isEvaluated = true;

            await prediction.save();
        }

        return predictions.length;

    } catch (error) {
        console.error(
            "Over prediction evaluation failed:",
            error.message
        );

        throw error;
    }
};
module.exports = {
    createPrediction,
    createOverPrediction,
    getMyPredictions,
    evaluatePredictions,
    evaluateOverPredictions
};