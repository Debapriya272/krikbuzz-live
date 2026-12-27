require("dotenv").config();
const aiRoutes = require("./routes/aiRoutes");
const mongoose = require("mongoose");
const http = require("http");
const authRoutes = require("./routes/authRoutes");
const matchRoutes = require("./routes/matchRoutes");
const predictionRoutes = require("./routes/predictionRoutes");
const leaderboardRoutes = require("./routes/leaderboardRoutes");
const { evaluatePredictions, evaluateOverPredictions } = require("./controllers/predictionController");
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const { Server } = require("ws");
const Ball = require("./models/Ball");
const Match = require("./models/Match");
const ballEvents = require("./events/ballEvents");
const { startSimulator } = require("./simulator/startSimulator");
const askMatchRoutes = require("./routes/askMatchRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
// Authentication routes
app.use("/api/ai", aiRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/ask-match", askMatchRoutes);
app.use("/api/matches", matchRoutes);
app.use("/api/matches", predictionRoutes);
app.use("/api/predictions", predictionRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
const chatRoutes = require("./routes/chatRoutes");
app.use("/api/chat", chatRoutes);

// Health check API
app.get("/api/health", (req, res) => {
    res.json({
        status: "ok"
    });
});

// Start server after database connection
const startServer = async () => {
    try {
        await connectDB();
        // Resume simulators for matches that were live before server restart
        const liveMatches = await Match.find({ status: "live" });

        liveMatches.forEach((match) => {
            startSimulator(match._id.toString());
        });

        console.log(`Resumed ${liveMatches.length} live match simulator(s).`);
        const PORT = process.env.PORT || 5000;
        
        const server = http.createServer(app);
        const wss = new Server({
            server,
            path: "/ws"
        });
        const broadcastMessage = (data) => {
            wss.clients.forEach((client) => {
                if (client.readyState === client.OPEN) {
                    client.send(JSON.stringify(data));
                }
            });
        };
        ballEvents.on("ballCreated", async (ball) => {
            // Broadcast ball update to connected clients
            broadcastMessage({
                type: "BALL_UPDATE",
                data: ball
            });
            // Evaluate over predictions
            try {
                const evaluated = await evaluateOverPredictions(
                    ball.matchId,
                    ball.innings,
                    ball.overNumber
                );

                if (evaluated > 0) {
                    console.log(
                        `Over ${ball.overNumber}: ${evaluated} predictions evaluated`
                    );
                }
            } catch (error) {
                console.error(
                   "Over prediction evaluation error:",
                    error.message
                );
            }
        });
        // Broadcast new chat messages
        ballEvents.on("chatMessage", (message) => {
            broadcastMessage({
                type: "CHAT_MESSAGE",
                data: message
            });
        });
        ballEvents.on("matchCompleted", async (data) => {
            try {
                await evaluatePredictions(data.matchId);

                console.log("Predictions evaluated for match:", data.matchId);

            } catch (error) {
                console.error("Prediction evaluation error:", error.message);
            }
          broadcastMessage({
            type: "MATCH_COMPLETE",
            data
          });
        });
        wss.on("connection", (ws) => {
            console.log("New WebSocket client connected");

            ws.send("Welcome to Krikbuzz Live!");

            ws.on("message", async (message) => {
                let data;
                try {
                    data = JSON.parse(message.toString());
                } catch (error) {
                    console.log("Invalid WebSocket JSON received");
                    return;
                }
                if (data.type !== "RECONNECT") {
                    console.log("Unsupported WebSocket message type:", data.type);
                    return;
                }

                if (data.type === "RECONNECT") {
                    if (!mongoose.Types.ObjectId.isValid(data.matchId)) {
                        console.log("Invalid match ID received");
                        return;
                    }
                    // ADD NEW VALIDATION
                    if (
                        !Number.isInteger(data.lastSequenceNumber) ||
                        data.lastSequenceNumber < 0
                    ) {
                        console.log("Invalid sequence number received");
                        return;
                    }
                    const missedBalls = await Ball.find({
                       matchId: data.matchId,
                       sequenceNumber: { $gt: data.lastSequenceNumber }
                    }).sort({ sequenceNumber: 1 });

                    missedBalls.forEach((ball) => {
                        ws.send(JSON.stringify({
                            type: "BALL_REPLAY",
                            data: ball
                        }));
                    });

                    console.log("Missed balls sent:", missedBalls.length);
                    const match = await Match.findById(data.matchId);
                    if (match && match.status === "completed") {
                       ws.send(JSON.stringify({
                           type: "MATCH_COMPLETE",
                           data: {
                               matchId: match._id,
                               result: match.result
                            }
                        }));
                    }
                }
            });
        });
        server.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};
startServer();
