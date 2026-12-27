const mongoose = require("mongoose");
const Match = require("../models/Match");
const Ball = require("../models/Ball");
const {
    startSimulator,
    stopSimulator
} = require("../simulator/startSimulator");
// Create a new cricket match
const createMatch = async (req, res) => {
    try {
        const {
            team1,
            team2,
            venue,
            startTime
        } = req.body;

        // Validate required fields
        if (!team1 || !team2 || !venue || !startTime) {
            return res.status(400).json({
                message: "All match fields are required"
            });
        }
        const parsedDate = new Date(startTime);

        if (isNaN(parsedDate.getTime())) {
            return res.status(400).json({
                message: "Invalid match start date"
            });
        }
        // Create match in MongoDB
        const newMatch = await Match.create({
            team1,
            team2,
            venue,
            startTime,
            status: "upcoming"
        });

        return res.status(201).json({
            message: "Match created successfully",
            match: newMatch
        });

    } catch (error) {
        console.error("Match creation error:", error.message);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
};
// Start a cricket match
const startMatch = async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid match ID"
            });
        }
        const match = await Match.findByIdAndUpdate(
            req.params.id,
            { status: "live" },
            { returnDocument: "after", runValidators: true }
        );

        if (!match) {
            return res.status(404).json({
                message: "Match not found"
            });
        }
        startSimulator(match._id.toString());
        return res.status(200).json({
            message: "Match started successfully",
            match
        });

    } catch (error) {
        return res.status(500).json({
            message: "Internal server error"
        });
    }
};
// Start the ball simulator
const runBallSimulator = (req, res) => {
    const { id } = req.params;

    const started = startSimulator(id);

    if (!started) {
        return res.status(409).json({
           message: "Simulator is already running for this match"
        });
    }

    return res.status(200).json({
        message: "Ball simulator started successfully"
    });
};
// Stop the ball simulator
const stopBallSimulator = (req, res) => {
    const { id } = req.params;

    const stopped = stopSimulator(id);

    if (!stopped) {
        return res.status(409).json({
            message: "Simulator is not running for this match"
        });
    }

    return res.status(200).json({
        message: "Ball simulator stopped successfully"
    });
};
// Get ball history after a specific sequence number
const getMatchBalls = async (req, res) => {
    try {
        const { id } = req.params;
        const since = Number(req.query.since || 0);

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid match ID"
            });
        }

        if (!Number.isSafeInteger(since) || since < 0) {
            return res.status(400).json({
                message: "Invalid sequence number"
            });
        }

        const match = await Match.findById(id);

        if (!match) {
            return res.status(404).json({
                message: "Match not found"
            });
        }

        const balls = await Ball.find({
            matchId: id,
            sequenceNumber: { $gt: since }
        }).sort({ sequenceNumber: 1 });

        return res.status(200).json({ balls });

    } catch (error) {
        console.error("Get match balls error:", error);

        return res.status(500).json({
            message: "Failed to retrieve match balls"
        });
    }
};
module.exports = { createMatch, startMatch, runBallSimulator, stopBallSimulator, getMatchBalls };
