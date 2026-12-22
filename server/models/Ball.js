const mongoose = require("mongoose");

const ballSchema = new mongoose.Schema(
    {
        matchId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Match",
            required: true
        },

        innings: {
            type: Number,
            enum: [1, 2],
            required: true
        },

        overNumber: {
            type: Number,
            required: true,
            min: 1
        },

        ballNumber: {
            type: Number,
            required: true,
            min: 1,
            max: 6
        },

        battingTeam: {
            type: String,
            required: true
        },

        bowlingTeam: {
            type: String,
            required: true
        },

        batsman: {
            type: String,
            required: true
        },

        bowler: {
            type: String,
            required: true
        },

        runs: {
            type: Number,
            default: 0,
            min: 0
        },

        extras: {
            type: Number,
            default: 0,
            min: 0
        },

        wicket: {
            type: Boolean,
            default: false
        },

        wicketType: {
            type: String,
            default: null
        },

        deliveryType: {
        type: String,
        enum: ["legal", "wide", "no-ball"],
        default: "legal"
        },

        sequenceNumber: {
            type: Number,
            required: true,
            min: 1
        }
    },
    {
        timestamps: true
    }
);

ballSchema.index(
    { matchId: 1, sequenceNumber: 1 },
    { unique: true }
);

const Ball = mongoose.model("Ball", ballSchema);
module.exports = Ball;
