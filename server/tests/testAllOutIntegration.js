require("dotenv").config();

const connectDB = require("../config/db");
const Match = require("../models/Match");
const Ball = require("../models/Ball");
const simulateBall = require("../simulator/ballSimulator");

const runChaseTest = async () => {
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
            venue: "Chase Integration Test Ground",
            startTime: new Date(),
            status: "live",
            currentInnings: 2
        });

        const testBalls = [];

        // First innings: India scores 180 runs
        for (let i = 0; i < 120; i++) {
            let runs = 0;

            if (i < 30) {
                runs = 4;
            } else if (i < 60) {
                runs = 2;
            }

            testBalls.push({
                matchId: match._id,
                innings: 1,
                overNumber: Math.floor(i / 6) + 1,
                ballNumber: (i % 6) + 1,
                battingTeam: "IND",
                bowlingTeam: "AUS",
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

        // Second innings: Australia scores 100 and loses 10 wickets
        const secondInningsRuns = [
            ...Array(10).fill(0),    // 10 wickets
            ...Array(20).fill(4),    // 80 runs
            ...Array(20).fill(1),    // 20 runs
            ...Array(70).fill(0)     // Dot balls
        ];
        secondInningsRuns.forEach((runs, i) => {
            testBalls.push({
                matchId: match._id,
                innings: 2,
                overNumber: Math.floor(i / 6) + 1,
                ballNumber: (i % 6) + 1,
                battingTeam: "AUS",
                bowlingTeam: "IND",
                batsman: "Test Batsman",
                bowler: "Test Bowler",
                runs,
                extras: 0,
                wicket: i < 10,
                wicketType: i < 10 ? "bowled" : null,
                deliveryType: "legal",
                sequenceNumber: testBalls.length + 1
            });
        });

        await Ball.insertMany(testBalls);

        console.log("Chase test match created.");
        console.log("India: 180 runs");
        console.log("Australia: 100 runs, 10 wickets lost");

        await simulateBall(match._id.toString());

        const updatedMatch = await Match.findById(match._id);

        console.log("\nFINAL TEST RESULT:");
        console.log("Status:", updatedMatch.status);
        console.log("Result:", updatedMatch.result);

        if (
            updatedMatch.status === "completed" &&
            updatedMatch.result === "India won by 80 runs"
        ) {
            console.log("\nALL-OUT TEST PASSED");
        } else {
            console.log("\nALL-OUT TEST FAILED!");
        }

    } catch (error) {
        console.error("Chase test error:", error);
    } finally {
        process.exit();
    }
};

runChaseTest();
