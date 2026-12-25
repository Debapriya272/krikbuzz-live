const { generateCommentary } = require("../services/geminiService");

const getCommentary = async (req, res) => {
    try {
        const {
            battingTeam,
            bowlingTeam,
            batsman,
            bowler,
            runs,
            wicket,
            overNumber,
            ballNumber
        } = req.body;

        if (
            !battingTeam ||
            !bowlingTeam ||
            !batsman ||
            !bowler ||
            runs === undefined ||
            wicket === undefined
        ) {
            return res.status(400).json({
                message: "Missing required match information"
            });
        }

        const prompt = `
            You are a professional cricket commentator.

            Generate one short, exciting cricket commentary sentence.

            Match details:
            Batting team: ${battingTeam}
            Bowling team: ${bowlingTeam}
            Batsman: ${batsman}
            Bowler: ${bowler}
            Runs scored: ${runs}
            Wicket: ${wicket}
            Over: ${overNumber}
            Ball: ${ballNumber}

            Keep the commentary natural, engaging and under 40 words.
            Do not invent events that are not provided.
        `;

        const commentary = await generateCommentary(prompt);

        return res.status(200).json({
            commentary
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to generate AI commentary",
            error: error.message
        });
    }
};

module.exports = { getCommentary };