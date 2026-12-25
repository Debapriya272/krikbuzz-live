import { useState } from "react";

function AskMatch({ matchId }) {
    const [question, setQuestion] = useState("");
    const [answer, setAnswer] = useState("");
    const [loading, setLoading] = useState(false);

    const handleAsk = async () => {
        if (!question.trim()) {
            alert("Please enter a question.");
            return;
        }

        setLoading(true);
        setAnswer("");

        try {
            const response = await fetch(
                "http://localhost:5000/api/ask-match",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("token")}`
                    },
                    body: JSON.stringify({
                        matchId,
                        question: question.trim()
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to get an answer");
            }

            setAnswer(data.answer);

        } catch (error) {
            console.error("Ask Match error:", error.message);
            alert(error.message);

        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <h2>Ask the Match</h2>

            <input
                type="text"
                placeholder="Ask anything about this match..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
            />

            <button onClick={handleAsk} disabled={loading || !matchId}>
                {loading ? "Thinking..." : "Ask"}
            </button>

            {answer && (
                <div>
                    <h3>AI Answer</h3>
                    <p>{answer}</p>
                </div>
            )}
        </div>
    );
}

export default AskMatch;
