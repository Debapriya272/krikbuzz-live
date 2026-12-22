const mongoose = require("mongoose");
const matchSchema = new mongoose.Schema(
    {
        team1: {
            name: {
                type: String,
                required: true,
                trim: true
            },
            shortName: {
                type: String,
                required: true,
                trim: true
            }
        },
        team2: {
            name: {
                type: String,
                required: true,
                trim: true
            },
            shortName: {
                type: String,
                required: true,
                trim: true
            }
        },
        venue: {
            type: String,
            required: true,
            trim: true
        },
        startTime: {
            type: Date,
            required: true
        },
        status: {
            type: String,
            enum: ["upcoming", "live", "completed"],
            default: "upcoming"
        },
        currentInnings: {
            type: Number,
            enum: [1, 2],
            default: 1
        },
        result: {
            type: String,
            default: null,
            trim: true
        }
    },
    {
        timestamps: true
    }
);
const Match = mongoose.model("Match", matchSchema);
module.exports = Match;
