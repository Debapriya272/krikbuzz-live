require("dotenv").config();
const http = require("http");
const authRoutes = require("./routes/authRoutes");
const matchRoutes = require("./routes/matchRoutes");
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const { Server } = require("ws");
const Ball = require("./models/Ball");
const ballEvents = require("./events/ballEvents");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
// Authentication routes
app.use("/api/auth", authRoutes);
app.use("/api/matches", matchRoutes);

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
        ballEvents.on("ballCreated", (ball) => {
            broadcastMessage({
                type: "BALL_UPDATE",
                data: ball
            });
        });
        ballEvents.on("matchCompleted", (data) => {
          broadcastMessage({
            type: "MATCH_COMPLETE",
            data
          });
        });
        wss.on("connection", (ws) => {
            console.log("New WebSocket client connected");

            ws.send("Welcome to Krikbuzz Live!");

            ws.on("message", async (message) => {
                const data = JSON.parse(message.toString());

                if (data.type === "RECONNECT") {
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
