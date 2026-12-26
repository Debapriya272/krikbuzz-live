const Ball = require("../models/Ball");
const ballEvents = require("../events/ballEvents");
const Match = require("../models/Match");
const calculateScore = require("../utils/scoreCalculator");
const teamPlayers = {
    IND: [
        "Rohit Sharma",
        "Virat Kohli",
        "Shubman Gill",
        "KL Rahul",
        "Hardik Pandya",
        "Ravindra Jadeja",
        "Rishabh Pant",
        "Jasprit Bumrah",
        "Mohammed Siraj",
        "Kuldeep Yadav",
        "Axar Patel"
    ],

    AUS: [
        "Travis Head",
        "David Warner",
        "Steve Smith",
        "Marnus Labuschagne",
        "Glenn Maxwell",
        "Mitchell Marsh",
        "Alex Carey",
        "Pat Cummins",
        "Mitchell Starc",
        "Josh Hazlewood",
        "Adam Zampa"
    ]
};
const openingBowlers = {
    IND: "Jasprit Bumrah",
    AUS: "Mitchell Starc"
};

const rotateStrike = (striker, nonStriker) => {
    return {
        striker: nonStriker,
        nonStriker: striker
    };
};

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
                    currentInnings: 2,
                    battingState: {
                        striker: null,
                        nonStriker: null,
                        nextBatsmanIndex: 2,
                        currentBowler: openingBowlers[match.team1.shortName],
                        currentBowlerIndex: 0
                    }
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
        const battingPlayers = teamPlayers[
            match.currentInnings === 1
                ? match.team1.shortName
                : match.team2.shortName
        ];
        const bowlingPlayers = teamPlayers[
            match.currentInnings === 1
                ? match.team2.shortName
                : match.team1.shortName
        ];

        if (!match.battingState || !match.battingState.striker) {
            match.battingState = {
                striker: battingPlayers[0],
                nonStriker: battingPlayers[1],
                nextBatsmanIndex: 2,
                currentBowler:
                    openingBowlers[
                        match.currentInnings === 1
                            ? match.team2.shortName
                            : match.team1.shortName
                    ],
                currentBowlerIndex: 0
            };
            await match.save();
        }
        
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
            batsman: match.battingState.striker,
            bowler: match.battingState.currentBowler,
            runs: outcome.runs,
            extras: outcome.extras,
            wicket: outcome.wicket,
            wicketType: outcome.wicketType,
            deliveryType: outcome.deliveryType
    });
    // Calculate total delivery runs
const totalDeliveryRuns = outcome.runs + outcome.extras;

// Handle wicket first
if (outcome.wicket) {
    const nextBatsman =
        battingPlayers[match.battingState.nextBatsmanIndex];

    if (nextBatsman) {
        match.battingState.striker = nextBatsman;
        match.battingState.nextBatsmanIndex++;
    }
} else {
    // Rotate strike after odd total runs
    if (totalDeliveryRuns % 2 === 1) {
        const rotated = rotateStrike(
            match.battingState.striker,
            match.battingState.nonStriker
        );

        match.battingState.striker = rotated.striker;
        match.battingState.nonStriker = rotated.nonStriker;
    }
}

// Handle completed over
if (
    outcome.deliveryType === "legal" &&
    (legalBalls + 1) % 6 === 0
) {
    // Rotate strike at the end of the over
    const rotated = rotateStrike(
        match.battingState.striker,
        match.battingState.nonStriker
    );

    match.battingState.striker = rotated.striker;
    match.battingState.nonStriker = rotated.nonStriker;

    // Select the next bowler
    match.battingState.currentBowlerIndex =
        (match.battingState.currentBowlerIndex + 1) %
        bowlingPlayers.length;

    match.battingState.currentBowler =
        bowlingPlayers[match.battingState.currentBowlerIndex];
}
// Save updated batting state
await match.save();
        ballEvents.emit("ballCreated", newBall);
        console.log("New ball simulated:", newBall);
    } catch (error) {
        console.error("Ball simulation error:", error.message);
    }
};
module.exports = simulateBall;
