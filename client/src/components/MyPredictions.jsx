import { useState, useEffect } from "react";
function MyPredictions() {
    const [predictions, setPredictions] = useState([]);
    useEffect(() => {
        const fetchPredictions = async () => {
            try {
                const response = await fetch(
                    "http://localhost:5000/api/predictions/my",
                    {
                        headers: {
                            Authorization: `Bearer ${localStorage.getItem("token")}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Failed to load predictions"
                    );
                }

                setPredictions(data.predictions);

            } catch (error) {
                console.error(
                    "Prediction history error:",
                    error.message
                );
            }
        };

        fetchPredictions();
    }, []);

    return (
        <div>
            <h2>My Predictions</h2>

            {predictions.length === 0 ? (
                <p>You haven't made any predictions yet.</p>
            ) : (
                <div>
                    {predictions.map((prediction) => (
                        <div key={prediction._id}>
                            <h3>
                                {prediction.matchId?.team1?.name}
                                {" vs "}
                                {prediction.matchId?.team2?.name}
                            </h3>

                            <p>
                                Predicted Winner: {prediction.predictedWinner}
                            </p>

                            <p>
                                Points: {prediction.points}
                            </p>

                            <p>
                                Status: {
                                    prediction.isEvaluated
                                        ? "Evaluated"
                                        : "Pending"
                                }
                            </p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
export default MyPredictions;