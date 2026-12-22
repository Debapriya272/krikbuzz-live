require("dotenv").config();
const authRoutes = require("./routes/authRoutes");
const matchRoutes = require("./routes/matchRoutes");
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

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

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
