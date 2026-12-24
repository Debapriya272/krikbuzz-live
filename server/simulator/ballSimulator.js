const Ball = require("../models/Ball");
const ballEvents = require("../events/ballEvents");
const Match = require("../models/Match");
const calculateScore = require("../utils/scoreCalculator");
// Generate a random ball outcome
const generateBall = () => {
    const outcomes = [
        { runs: 0, extras: 0, wicket: false, wicketType: null, deliveryType: "legal" },
        { runs: 1, extras: 0, wicket: false, wicketType: null, deliveryType: "legal" },
        { runs: 2, extras: 0, wicket: false, wicketType: null, deliveryType: "legal" },
        { runs: 3, extras: 0, wicket: false, wicketType: null, deliveryType: "legal" },
        { runs: 4, extras: 0, wicket: false, wicketType: null, deliveryType: "legal" },
        { runs: 6, extras: 0, wicket: false, wicketType: null, deliveryType: "legal" },
        { runs: 0, extras: 0, wicket: true, wicketType: "bowled", deliveryType: "legal" },
        { runs: 0, extras: 1, wicket: false, wicketType: null, deliveryType: "wide" },
        { runs: 0, extras: 1, wicket: false, wicketType: null, deliveryType: "no-ball" }
    ];
    const randomIndex = Math.floor(
        Math.random() * outcomes.length
    );
    return outcomes[randomIndex];
};
// Simulate one ball
const simulateBall = async (matchId) => {
    try {
        const match = await Match.findById(matchId);

        if (!match || match.status !== "live") {
            console.log("Match is not live.");
            return;
        }
        // Check whether the current innings is complete
        const inningsBalls = await Ball.find({
            matchId,
            innings: match.currentInnings
        });

        const inningsScore = calculateScore(inningsBalls);

        const legalBalls = inningsBalls.filter(
            ball => ball.deliveryType === "legal"
        ).length;

        // Check second-innings target
        if (match.currentInnings === 2) {
            const firstInningsBalls = await Ball.find({
                matchId,
                innings: 1
            });

            const firstInningsScore = calculateScore(firstInningsBalls);

            const target = firstInningsScore.totalRuns + 1;

            if (inningsScore.totalRuns >= target) {
                const wicketsRemaining = 10 - inningsScore.totalWickets;

                const result = `${match.team2.name} won by ${wicketsRemaining} ${
                    wicketsRemaining === 1 ? "wicket" : "wickets"
                }`;

                await Match.findByIdAndUpdate(matchId, {
                    status: "completed",
                    result
                });
                // Notify connected clients
                ballEvents.emit("matchCompleted", {
                    matchId,
                    result
                });
                console.log(result);
                return;
            }
        }

        if (legalBalls >= 120 || inningsScore.totalWickets >= 10) {
            console.log(`Innings ${match.currentInnings} completed.`);

            if (match.currentInnings === 1) {
                await Match.findByIdAndUpdate(matchId, {
                    currentInnings: 2
                });

                console.log("Starting second innings.");
            } else {
                const firstInningsBalls = await Ball.find({
                    matchId,
                    innings: 1
                });

                const firstInningsScore = calculateScore(firstInningsBalls);

                let result;

                if (firstInningsScore.totalRuns === inningsScore.totalRuns) {
                    result = "Match tied";
                } else {
                    result = `${match.team1.name} won by ${
                        firstInningsScore.totalRuns - inningsScore.totalRuns
                    } runs`;
                }

                await Match.findByIdAndUpdate(matchId, {
                    status: "completed",
                    result
                });
                // Notify connected clients
                ballEvents.emit("matchCompleted", {
                    matchId,
                    result
                });

                console.log(result);
            }

            return;
        }
        const lastBall = await Ball.findOne({ matchId })
            .sort({ sequenceNumber: -1 });
        const sequenceNumber = lastBall
            ? lastBall.sequenceNumber + 1
            : 1;
        const outcome = generateBall();
        
        const overNumber = Math.floor(legalBalls / 6) + 1;
        const ballNumber = (legalBalls % 6) + 1;
        const newBall = await Ball.create({
            matchId,
            innings: match.currentInnings,
            sequenceNumber,
            overNumber,
            ballNumber,
            battingTeam: match.currentInnings === 1
                ? match.team1.shortName
                : match.team2.shortName,
            bowlingTeam: match.currentInnings === 1
                ? match.team2.shortName
                : match.team1.shortName,
            batsman: "Player 1",
            bowler: "Player 2",
            runs: outcome.runs,
            extras: outcome.extras,
            wicket: outcome.wicket,
            wicketType: outcome.wicketType,
            deliveryType: outcome.deliveryType
    });
        ballEvents.emit("ballCreated", newBall);
        console.log("New ball simulated:", newBall);
    } catch (error) {
        console.error("Ball simulation error:", error.message);
    }
};
module.exports = simulateBall;
