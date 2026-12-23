require("dotenv").config();

const connectDB = require("../config/db");
const Match = require("../models/Match");
const Ball = require("../models/Ball");
const simulateBall = require("../simulator/ballSimulator");

const runTieTest = async () => {
    try {
        await connectDB();

        // Create a dedicated test match
        const match = await Match.create({
            team1: {
                name: "India",
                shortName: "IND"
            },
            team2: {
                name: "Australia",
                shortName: "AUS"
            },
            venue: "Tie Integration Test Ground",
            startTime: new Date(),
            status: "live",
            currentInnings: 2
        });

        const testBalls = [];

        // Both innings: 180 runs from 120 legal balls
        // 30 fours + 30 twos + 60 dot balls = 180 runs
        for (let innings = 1; innings <= 2; innings++) {
            for (let i = 0; i < 120; i++) {
                let runs = 0;

                if (i < 30) {
                    runs = 4;
                } else if (i < 60) {
                    runs = 2;
                }

                testBalls.push({
                    matchId: match._id,
                    innings,
                    overNumber: Math.floor(i / 6) + 1,
                    ballNumber: (i % 6) + 1,
                    battingTeam: innings === 1 ? "IND" : "AUS",
                    bowlingTeam: innings === 1 ? "AUS" : "IND",
                    batsman: "Test Batsman",
                    bowler: "Test Bowler",
                    runs,
                    extras: 0,
                    wicket: false,
                    wicketType: null,
                    deliveryType: "legal",
                    sequenceNumber: testBalls.length + 1
                });
            }
        }

        await Ball.insertMany(testBalls);

        console.log("Test match created.");
        console.log("India: 180 runs");
        console.log("Australia: 180 runs");

        // Execute the actual simulator completion logic
        await simulateBall(match._id.toString());

        // Verify the saved match
        const updatedMatch = await Match.findById(match._id);

        console.log("\nFINAL TEST RESULT:");
        console.log("Status:", updatedMatch.status);
        console.log("Result:", updatedMatch.result);

        if (
            updatedMatch.status === "completed" &&
            updatedMatch.result === "Match tied"
        ) {
            console.log("\nTIE INTEGRATION TEST PASSED!");
        } else {
            console.log("\nTIE INTEGRATION TEST FAILED!");
        }

    } catch (error) {
        console.error("Tie test error:", error);
    } finally {
        process.exit();
    }
};

runTieTest();
