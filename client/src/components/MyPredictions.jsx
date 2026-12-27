
import { useState, useEffect } from "react";

function MyPredictions() {
    const [predictions, setPredictions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchPredictions = async () => {
            try {
                const token = localStorage.getItem("token");

                if (!token) {
                    throw new Error("Please log in to view predictions.");
                }

                const response = await fetch(
                    "http://localhost:5000/api/predictions/my",
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Failed to load predictions"
                    );
                }

                setPredictions(
                    Array.isArray(data.predictions)
                        ? data.predictions
                        : []
                );

            } catch (error) {
                console.error("Prediction history error:", error);
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchPredictions();
    }, []);

    if (loading) {
        return <p>Loading your predictions...</p>;
    }

    if (error) {
        return <p>Unable to load predictions: {error}</p>;
    }

    return (
        <div>
            <h2>My Predictions</h2>

            {predictions.length === 0 ? (
                <p>You haven't made any predictions yet.</p>
            ) : (
                predictions.map((prediction) => (
                    <div key={prediction._id}>
                        <h3>
                            {prediction.matchId?.team1?.name}
                            {" vs "}
                            {prediction.matchId?.team2?.name}
                        </h3>

                        {prediction.predictionType === "winner" ? (
                            <p>
                                Predicted Winner:{" "}
                                {prediction.predictedWinner}
                            </p>
                        ) : prediction.predictionType === "over" ? (
                            <>
                                <p>
                                    Over Prediction: Innings{" "}
                                    {prediction.innings}, Over{" "}
                                    {prediction.over}
                                </p>

                                <p>
                                    Predicted Runs: {prediction.bucket}
                                </p>
                            </>
                        ) : (
                            <p>Unknown prediction type</p>
                        )}

                        <p>Points: {prediction.points}</p>

                        <p>
                            Status:{" "}
                            {prediction.isEvaluated
                                ? "Evaluated"
                                : "Pending"}
                        </p>

                        <hr />
                    </div>
                ))
            )}
        </div>
    );
}

export default MyPredictions;
