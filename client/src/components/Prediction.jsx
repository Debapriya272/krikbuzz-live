import { useState, useEffect } from "react";

function Prediction({ matchId, team1, team2, currentInnings, nextOver }) {
    const [selectedWinner, setSelectedWinner] = useState("");
    const [isSubmitted, setIsSubmitted] = useState(false);

    const [selectedBucket, setSelectedBucket] = useState("");
    const [overSubmitted, setOverSubmitted] = useState(false);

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

                const winnerPrediction = data.predictions.find(
                    prediction =>
                        prediction.matchId?._id === matchId &&
                        prediction.predictionType === "winner"
                );

                if (winnerPrediction) {
                    setSelectedWinner(winnerPrediction.predictedWinner);
                    setIsSubmitted(true);
                }

                const overPrediction = data.predictions.find(
                    prediction =>
                        prediction.matchId?._id === matchId &&
                        prediction.predictionType === "over" &&
                        prediction.innings === currentInnings &&
                        prediction.over === nextOver
                );

                if (overPrediction) {
                    setSelectedBucket(overPrediction.bucket);
                    setOverSubmitted(true);
                }
            } catch (error) {
                console.error("Prediction check error:", error.message);
            }
        };

        checkExistingPrediction();
    }, [matchId, currentInnings, nextOver]);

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

            alert("Winner prediction submitted successfully!");
            setIsSubmitted(true);
        } catch (error) {
            alert(error.message);
        }
    };

    const handleOverSubmit = async () => {
        try {
            const response = await fetch(
                `http://localhost:5000/api/matches/${matchId}/predictions`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("token")}`
                    },
                    body: JSON.stringify({
                        innings: currentInnings,
                        over: nextOver,
                        bucket: selectedBucket
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Over prediction failed");
            }

            alert("Over prediction submitted successfully!");
            setOverSubmitted(true);
        } catch (error) {
            alert(error.message);
        }
    };

    return (
        <div>
            <h2>Match Prediction</h2>
            <p>Choose which team you think will win!</p>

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
                <p>Your prediction: {selectedWinner}</p>
            )}

            <button
                onClick={handleSubmit}
                disabled={!selectedWinner || isSubmitted}
            >
                Submit Winner Prediction
            </button>

            <hr />

            <h2>Over Prediction</h2>
            <p>
                Predict the total runs in over {nextOver}
                {" "}of innings {currentInnings}.
            </p>

            <div>
                {["0-5", "6-10", "11+"].map(bucket => (
                    <button
                        key={bucket}
                        onClick={() => setSelectedBucket(bucket)}
                        disabled={overSubmitted}
                    >
                        {bucket} runs
                    </button>
                ))}
            </div>

            {selectedBucket && (
                <p>Your prediction: {selectedBucket} runs</p>
            )}

            <button
                onClick={handleOverSubmit}
                disabled={!selectedBucket || overSubmitted}
            >
                Submit Over Prediction
            </button>
        </div>
    );
}

export default Prediction;
