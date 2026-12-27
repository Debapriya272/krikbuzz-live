const mongoose = require("mongoose");

const predictionSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        matchId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Match",
            required: true
        },

        predictionType: {
            type: String,
            enum: ["winner", "over"],
            default: "winner",
            required: true
        },

        predictedWinner: {
            type: String,
            required: function () {
                return this.predictionType === "winner";
            }
        },

        innings: {
            type: Number,
            required: function () {
                return this.predictionType === "over";
            }
        },

        over: {
            type: Number,
            required: function () {
                return this.predictionType === "over";
            }
        },

        bucket: {
            type: String,
            enum: ["0-5", "6-10", "11+"],
            required: function () {
                return this.predictionType === "over";
            }
        },

        points: {
            type: Number,
            default: 0
        },

        isEvaluated: {
            type: Boolean,
            default: false
        }
    },
    { timestamps: true }
);

// One winner prediction per user per match
predictionSchema.index(
    { userId: 1, matchId: 1 },
    {
        unique: true,
        partialFilterExpression: {
            predictionType: "winner"
        }
    }
);

// One over prediction per user, match, innings and over
predictionSchema.index(
    {
        userId: 1,
        matchId: 1,
        innings: 1,
        over: 1
    },
    {
        unique: true,
        partialFilterExpression: {
            predictionType: "over"
        }
    }
);
module.exports = mongoose.model("Prediction", predictionSchema);
