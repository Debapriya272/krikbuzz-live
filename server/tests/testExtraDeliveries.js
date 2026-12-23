
require("dotenv").config();

const connectDB = require("../config/db");
const Match = require("../models/Match");
const Ball = require("../models/Ball");
const simulateBall = require("../simulator/ballSimulator");

const runExtraTest = async () => {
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
            venue: "Extra Deliveries Test Ground",
            startTime: new Date(),
            status: "live",
            currentInnings: 1
        });

        const testBalls = [];

        // Insert 118 legal deliveries
        for (let i = 0; i < 118; i++) {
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

        // Add one wide delivery
        testBalls.push({
            matchId: match._id,
            innings: 1,
            overNumber: 20,
            ballNumber: 5,
            battingTeam: "IND",
            bowlingTeam: "AUS",
            batsman: "Test Batsman",
            bowler: "Test Bowler",
            runs: 0,
            extras: 1,
            wicket: false,
            wicketType: null,
            deliveryType: "wide",
            sequenceNumber: 119
        });

        // Add one no-ball delivery
        testBalls.push({
            matchId: match._id,
            innings: 1,
            overNumber: 20,
            ballNumber: 5,
            battingTeam: "IND",
            bowlingTeam: "AUS",
            batsman: "Test Batsman",
            bowler: "Test Bowler",
            runs: 0,
            extras: 1,
            wicket: false,
            wicketType: null,
            deliveryType: "no-ball",
            sequenceNumber: 120
        });

        await Ball.insertMany(testBalls);

        console.log("Extra deliveries test match created.");
        console.log("Legal deliveries: 118");
        console.log("Wide deliveries: 1");
        console.log("No-ball deliveries: 1");

        await simulateBall(match._id.toString());

        const updatedMatch = await Match.findById(match._id);

        console.log("\nFINAL TEST RESULT:");
        console.log("Status:", updatedMatch.status);
        console.log("Current innings:", updatedMatch.currentInnings);

        if (
            updatedMatch.status === "live" &&
            updatedMatch.currentInnings === 1
        ) {
            console.log("\nEXTRA DELIVERIES TEST PASSED!");
        } else {
            console.log("\nEXTRA DELIVERIES TEST FAILED!");
        }

    } catch (error) {
        console.error("Extra deliveries test error:", error);
    } finally {
        process.exit();
    }
};

runExtraTest();
