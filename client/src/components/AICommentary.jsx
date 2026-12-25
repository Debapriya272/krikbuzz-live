import { useState } from "react";

function AICommentary({ latestBall }) {
    const [commentary, setCommentary] = useState("");
    const [loading, setLoading] = useState(false);

    const generateCommentary = async () => {
        setLoading(true);

        try {
            const response = await fetch(
                "http://localhost:5000/api/ai/commentary",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("token")}`
                    },
                    body: JSON.stringify({
                        battingTeam: latestBall.battingTeam,
                        bowlingTeam: latestBall.bowlingTeam,
                        batsman: latestBall.batsman,
                        bowler: latestBall.bowler,
                        runs: latestBall.runs,
                        wicket: latestBall.wicket,
                        overNumber: latestBall.overNumber,
                        ballNumber: latestBall.ballNumber
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Commentary generation failed");
            }

            setCommentary(data.commentary);

        } catch (error) {
            console.error("AI commentary error:", error.message);
            alert(error.message);

        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <h2>AI Cricket Commentary</h2>

            <button
                onClick={generateCommentary}
                disabled={loading || !latestBall}
            >
                {loading
                    ? "Generating..."
                    : !latestBall
                        ? "Waiting for live ball..."
                        : "Generate AI Commentary"}
            </button>

            {commentary && (
                <p>{commentary}</p>
            )}
        </div>
    );
}

export default AICommentary;
