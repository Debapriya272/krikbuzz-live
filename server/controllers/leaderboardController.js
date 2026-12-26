const Prediction = require("../models/Prediction");
const getLeaderboard = async (req, res) => {
    try {
        const leaderboard = await Prediction.aggregate([
            {
                $group: {
                    _id: "$userId",
                    totalPoints: { $sum: "$points" },
                    predictionsCount: { $sum: 1 }
                }
            },
            {
                $sort: {
                    totalPoints: -1,
                    _id: 1
                }
            },
            {
                $lookup: {
                    from: "users",
                    localField: "_id",
                    foreignField: "_id",
                    as: "user"
                }
            },
            {
                $unwind: "$user"
            },
            {
                $project: {
                    _id: 0,
                    userId: "$_id",
                    name: "$user.name",
                    totalPoints: 1,
                    predictionsCount: 1
                }
            }
        ]);
        return res.status(200).json({
            count: leaderboard.length,
            leaderboard
        });

    } catch (error) {
        res.status(500).json({
            message: "Server error",
            error: error.message
        });
    }
};
module.exports = {
    getLeaderboard
};