import { useEffect, useState, useRef} from "react";
import AICommentary from "./components/AICommentary";
import Prediction from "./components/Prediction";
import Leaderboard from "./components/Leaderboard";
import Login from "./components/Login";
import Signup from "./components/Signup";
import MyPredictions from "./components/MyPredictions";
import Chat from "./components/Chat";
import AskMatch from "./components/AskMatch";
function App() {
const MATCH_ID = "6b30fdf1ef5a939bbcc82832";
const [isLoggedIn, setIsLoggedIn] = useState(
    Boolean(localStorage.getItem("token"))
);

const [showSignup, setShowSignup] = useState(false);
const [latestBall, setLatestBall] = useState(null);
const [score, setScore] = useState({
  runs: 0,
  wickets: 0,
  overs: "0.0",
  legalBalls: 0
});
const [currentInnings, setCurrentInnings] = useState(1);
const [firstInningsScore, setFirstInningsScore] = useState(null);
const [matchResult, setMatchResult] = useState(null);
const currentInningsRef = useRef(1);
const scoreRef = useRef({
  runs: 0,
  wickets: 0,
  overs: "0.0",
  legalBalls: 0
});
const lastSequenceNumber = useRef(0);
  useEffect(() => {
  let ws;
  let reconnectTimer;
  let shouldReconnect = true;

  const connectWebSocket = () => {
    ws = new WebSocket("ws://localhost:5000/ws");
    ws.onopen = () => {
      console.log("Connected to Krikbuzz Live WebSocket!");
      ws.send(JSON.stringify({
        type: "RECONNECT",
        matchId: MATCH_ID,
        lastSequenceNumber: lastSequenceNumber.current
      }));
    };
    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);

        console.log("WebSocket message received:", message);
        if (message.type === "MATCH_COMPLETE") {
          if (String(message.data.matchId) === MATCH_ID) {
            setMatchResult(message.data.result);
          }
          return;
        }
        if (
          message.type === "BALL_UPDATE" ||
          message.type === "BALL_REPLAY"
        ) {
          const ball = message.data;
          if (String(ball.matchId) !== MATCH_ID) {
            return;
          }
          if (message.type === "BALL_UPDATE") {
              setLatestBall(ball);
          }
          if (ball.sequenceNumber <= lastSequenceNumber.current) {
            return;
          }

          lastSequenceNumber.current = ball.sequenceNumber;

          // Detect innings change
        if (ball.innings !== currentInningsRef.current) {
          // Save first innings score
          if (ball.innings === 2) {
            setFirstInningsScore({ ...scoreRef.current });
          }

          // Switch to the new innings
          currentInningsRef.current = ball.innings;
          setCurrentInnings(ball.innings);

          // Reset current innings score
          scoreRef.current = {
            runs: 0,
            wickets: 0,
            overs: "0.0",
            legalBalls: 0
          };
        }

        // Calculate the new score
        const previousScore = scoreRef.current;

        const nextScore = {
          runs: previousScore.runs + ball.runs + ball.extras,

          wickets: previousScore.wickets + (ball.wicket ? 1 : 0),

          overs: ball.deliveryType === "legal"
            ? `${Math.floor((previousScore.legalBalls + 1) / 6)}.${(previousScore.legalBalls + 1) % 6}`
            : previousScore.overs,

          legalBalls: ball.deliveryType === "legal"
            ? previousScore.legalBalls + 1
            : previousScore.legalBalls
        };

        // Keep the latest score and update React
        scoreRef.current = nextScore;
        setScore(nextScore);
        }
      } catch (error) {
        console.log("Non-JSON WebSocket message:", event.data);
      }
    };

    ws.onclose = () => {
      console.log("WebSocket disconnected.");

      if (shouldReconnect) {
        reconnectTimer = setTimeout(() => {
          connectWebSocket();
        }, 3000);
      }
    };

    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
    };
  };

  connectWebSocket();

  return () => {
    shouldReconnect = false;
    clearTimeout(reconnectTimer);

    if (ws) {
      ws.close();
    }
  };
}, []);

  return (
    <div>
      {!isLoggedIn && (
          <div>
              {showSignup ? (
                  <>
                      <Signup onSignupSuccess={() => setShowSignup(false)} />
                      <button onClick={() => setShowSignup(false)}>
                          Already have an account? Login
                      </button>
                  </>
              ) : (
                  <>
                      <Login onLoginSuccess={() => setIsLoggedIn(true)} />
                      <button onClick={() => setShowSignup(true)}>
                          Don't have an account? Signup
                      </button>
                  </>
              )}
        </div>
      )}
      {isLoggedIn && (
      <>
      <h1>Krikbuzz Live</h1>
      <p>Welcome to your live cricket match centre!</p>

      <h2>Live Score</h2>

      <h3>Innings: {currentInnings}</h3>

      <h1>{score.runs}/{score.wickets}</h1>

      <h3>Overs: {score.overs}</h3>

      {firstInningsScore && (
        <div>
          <h3>First Innings</h3>
          <p>
            {firstInningsScore.runs}/{firstInningsScore.wickets}
            {" "}({firstInningsScore.overs} overs)
          </p>
        </div>
      )}
      {matchResult && (
        <div>
          <h2>Match Completed</h2>
          <h3>{matchResult}</h3>
        </div>
      )}
      {!matchResult && (
          <Prediction
              matchId={MATCH_ID}
              team1="India"
              team2="Australia"
              currentInnings={currentInnings}
              nextOver={
                  Math.floor(score.legalBalls / 6) +
                  (score.legalBalls % 6 === 0 ? 1 : 2)
              }
          />
      )}

      <MyPredictions />
      <Leaderboard />
      <Chat />
      <AICommentary latestBall={latestBall} />
      <AskMatch matchId={MATCH_ID} />
      </>
      )}
      </div>
    );
  }
  export default App