import { useState, useEffect } from "react";
function Prediction({ matchId, team1, team2 }) {
    const [selectedWinner, setSelectedWinner] = useState("");
    const [isSubmitted, setIsSubmitted] = useState(false);
    useEffect(() => {
    const checkExistingPrediction = async () => {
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
                throw new Error(data.message || "Failed to check prediction");
            }

            const existingPrediction = data.predictions.find(
                (prediction) => prediction.matchId?._id === matchId
            );

            if (existingPrediction) {
                setSelectedWinner(existingPrediction.predictedWinner);
                setIsSubmitted(true);
            }
        } catch (error) {
            console.error("Prediction check error:", error.message);
        }
    };

    checkExistingPrediction();
}, [matchId]);
    const handleSubmit = async () => {
        try {
            const response = await fetch(
                "http://localhost:5000/api/predictions",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                         Authorization: `Bearer ${localStorage.getItem("token")}`
                    },
                    body: JSON.stringify({
                        matchId,
                        predictedWinner: selectedWinner
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Prediction failed");
            }

            alert("Prediction submitted successfully!");
            setIsSubmitted(true);

        } catch (error) {
            alert(error.message);
        }
    };

    return (
        <div>
            <h2>Match Prediction</h2>
            <p>Choose which team you think will win!</p>
            <div>
                <div>
                    <button
                        onClick={() => setSelectedWinner(team1)}
                        disabled={isSubmitted}
                    >
                        {team1}
                    </button>

                    <button
                        onClick={() => setSelectedWinner(team2)}
                        disabled={isSubmitted}
                    >
                        {team2}
                    </button>
                </div>
            {selectedWinner && (
                <p>
                    Your prediction: {selectedWinner}
                </p>
            )}
            <button
                onClick={handleSubmit}
                disabled={!selectedWinner || isSubmitted}
            >
                Submit Prediction
            </button>
        </div>
    </div>
    );
}
export default Prediction;