const mongoose = require("mongoose");
const Match = require("../models/Match");
const Ball = require("../models/Ball");
const calculateScore = require("../utils/scoreCalculator");
const { generateCommentary } = require("../services/geminiService");
const askMatch = async (req, res) => {
    try {
        const { matchId, question } = req.body;

        if (
           !matchId ||
           typeof question !== "string" ||
           !question.trim() ||
           question.trim().length > 500
        ) {
           return res.status(400).json({
               message: "A valid match ID and question (maximum 500 characters) are required"
            });
        }
        if (!mongoose.Types.ObjectId.isValid(matchId)) {
            return res.status(400).json({
                message: "Invalid match ID format"
            });
        }
        const match = await Match.findById(matchId);

        if (!match) {
            return res.status(404).json({
                message: "Match not found"
            });
        }

        const balls = await Ball.find({ matchId })
            .sort({ sequenceNumber: 1 });
        const firstInningsBalls = balls.filter(
            (ball) => ball.innings === 1
        );

        const secondInningsBalls = balls.filter(
            (ball) => ball.innings === 2
        );

        const firstInningsScore = calculateScore(firstInningsBalls);
        const secondInningsScore = calculateScore(secondInningsBalls);

        const currentInningsScore =
            match.currentInnings === 1
                ? firstInningsScore
                : secondInningsScore;
        const matchContext = {
            team1: match.team1.name,
            team2: match.team2.name,
            status: match.status,
            currentInnings: match.currentInnings,
            result: match.result,
            totalBalls: balls.length,
            scores: {
               innings1: firstInningsScore,
               innings2: secondInningsScore
            },

            currentInningsScore: currentInningsScore,
            recentBalls: balls.slice(-12).map((ball) => ({
                innings: ball.innings,
                runs: ball.runs,
                extras: ball.extras,
                wicket: ball.wicket,
                overNumber: ball.overNumber,
                ballNumber: ball.ballNumber
            }))
        };

        const prompt = `
    You are an expert cricket match assistant.

    Answer the user's question using only the match information provided below.

    Match information:
    ${JSON.stringify(matchContext)}

    User question:
    ${question.trim()}

    Instructions:
    1. Use the calculated innings scores when answering score-related questions.
    2. Clearly identify the batting team and current innings when relevant.
    3. Use the match result if the match is completed.
    4. If the information is insufficient, clearly say so.
    5. Never invent scores, statistics, players or events.
    6. Keep the answer simple, accurate and concise.
`;

        const answer = await generateCommentary(prompt);

        return res.status(200).json({
            answer
        });

    } catch (error) {
        console.error("Ask Match error:", error.message);

        return res.status(500).json({
            message: "Failed to answer match question",
            error: error.message
        });
    }
};
module.exports = { askMatch };