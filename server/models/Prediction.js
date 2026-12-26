const mongoose = require("mongoose");
const predictionSchema = new mongoose.Schema({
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
    predictedWinner: {
        type: String,
        required: true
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
    { timestamps: true});
predictionSchema.index(
    { userId: 1, matchId: 1 },
    { unique: true }
);
module.exports = mongoose.model("Prediction", predictionSchema);