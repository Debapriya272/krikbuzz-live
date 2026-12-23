
require("dotenv").config();

const connectDB = require("../config/db");
const Match = require("../models/Match");
const Ball = require("../models/Ball");
const simulateBall = require("../simulator/ballSimulator");

const runOversTest = async () => {
    try {
        await connectDB();

        const match = await Match.create({
            team1: {
                name: "India",
                shortName: "IND"
            },
            team2: {
                name: "Australia",
                shortName: "AUS"
            },
            venue: "Overs Completion Test Ground",
            startTime: new Date(),
            status: "live",
            currentInnings: 1
        });

        const testBalls = [];

        // Insert 120 legal deliveries in the first innings
        for (let i = 0; i < 120; i++) {
            testBalls.push({
                matchId: match._id,
                innings: 1,
                overNumber: Math.floor(i / 6) + 1,
                ballNumber: (i % 6) + 1,
                battingTeam: "IND",
                bowlingTeam: "AUS",
                batsman: "Test Batsman",
                bowler: "Test Bowler",
                runs: 1,
                extras: 0,
                wicket: false,
                wicketType: null,
                deliveryType: "legal",
                sequenceNumber: i + 1
            });
        }

        await Ball.insertMany(testBalls);

        console.log("Overs completion test match created.");
        console.log("First innings: 120 legal deliveries.");

        // Execute actual simulator logic
        await simulateBall(match._id.toString());

        const updatedMatch = await Match.findById(match._id);

        console.log("\nFINAL TEST RESULT:");
        console.log("Status:", updatedMatch.status);
        console.log("Current innings:", updatedMatch.currentInnings);

        if (
            updatedMatch.status === "live" &&
            updatedMatch.currentInnings === 2
        ) {
            console.log("\n20-OVER COMPLETION TEST PASSED!");
        } else {
            console.log("\n20-OVER COMPLETION TEST FAILED!");
        }

    } catch (error) {
        console.error("Overs test error:", error);
    } finally {
        process.exit();
    }
};

runOversTest();
