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
        },
        battingState: {
            striker: {
                type: String,
                default: null
            },
            nonStriker: {
                type: String,
                default: null
            },
            nextBatsmanIndex: {
                type: Number,
                default: 2
            },
            currentBowler: {
                type: String,
                default: null
            },
            currentBowlerIndex: {
                type: Number,
                default: 0
            }
        }
    },
    {
        timestamps: true
    }
);
const Match = mongoose.model("Match", matchSchema);
module.exports = Match;
