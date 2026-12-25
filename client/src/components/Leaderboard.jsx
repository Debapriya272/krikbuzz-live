import { useState, useEffect } from "react";

function Leaderboard() {

    const [leaderboard, setLeaderboard] = useState([]);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const response = await fetch(
                    "http://localhost:5000/api/leaderboard"
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Failed to load leaderboard"
                    );
                }

                setLeaderboard(data.leaderboard);

            } catch (error) {
                console.error("Leaderboard error:", error.message);
            }
        };

        fetchLeaderboard();
    }, []);

    return (
        <div>
            <h2>Global Leaderboard</h2>

            {leaderboard.length === 0 ? (
                <p>No leaderboard data available yet.</p>
            ) : (
                <ol
                    style={{
                        listStylePosition: "inside",
                        paddingLeft: "0",
                        textAlign: "center"
                    }}
                >
                    {leaderboard.map((user) => (
                        <li key={user.userId}>
                            <strong>{user.name}</strong>
                            {" - "}
                            {user.totalPoints} points
                            {" - "}
                            {user.predictionsCount} predictions
                        </li>
                    ))}
                </ol>
            )}
        </div>
    );
}

export default Leaderboard;