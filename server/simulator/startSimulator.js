const simulateBall = require("./ballSimulator");
// Store running simulator intervals
const simulators = new Map();
const activeRuns = new Set();
// Start simulator
const startSimulator = (matchId) => {
    if (simulators.has(matchId)) {
        return false;
    }
    console.log(`Simulator started for match: ${matchId}`);

    const intervalId = setInterval(async () => {
    try {
        if (activeRuns.has(matchId)) {
            return;
        }

        activeRuns.add(matchId);

        await simulateBall(matchId);

        const Match = require("../models/Match");
        const match = await Match.findById(matchId);

        if (!match || match.status === "completed") {
            stopSimulator(matchId);
        }

    } catch (error) {
        console.error("Simulator interval error:", error.message);

    } finally {
        activeRuns.delete(matchId);
    }
}, 3000);

    simulators.set(matchId, intervalId);
    return true;
};
// Stop simulator
const stopSimulator = (matchId) => {
    const intervalId = simulators.get(matchId);

    if (!intervalId) {
        return false;
    }

    clearInterval(intervalId);
    simulators.delete(matchId);

    console.log(`Simulator stopped for match: ${matchId}`);

    return true;
};
module.exports = {
    startSimulator,
    stopSimulator
};