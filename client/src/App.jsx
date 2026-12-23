import { useEffect } from "react";
function App() {

  useEffect(() => {
    const ws = new WebSocket("ws://localhost:5000/ws");

    ws.onopen = () => {
      console.log("Connected to Krikbuzz Live WebSocket!");
    };
    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        console.log("Message received:", message);
      } catch {
        console.log("Text message received:", event.data);
      }
    };
    return () => {
      ws.close();
    };
  }, []);

  return (
    <div>
      <h1>Krikbuzz Live</h1>
      <p>Welcome to your live cricket match centre!</p>
    </div>
  );
}

export default App;