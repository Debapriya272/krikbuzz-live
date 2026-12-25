import { useState, useEffect } from "react";
function Chat() {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    useEffect(() => {
    const fetchMessages = async () => {
        try {
            const response = await fetch(
                "http://localhost:5000/api/chat",
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem("token")}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to load messages");
            }

            setMessages(data.messages);

        } catch (error) {
            console.error("Chat history error:", error.message);
        }
    };
    const ws = new WebSocket("ws://localhost:5000/ws");

    ws.onmessage = (event) => {
    try {
        const message = JSON.parse(event.data);

        if (message.type === "CHAT_MESSAGE") {
            setMessages((prevMessages) => [
                ...prevMessages,
                message.data
            ]);
        }
    } catch (error) {
        console.error("Chat WebSocket error:", error.message);
    }
};
    fetchMessages();
    return () => {
       ws.close();
    };
}, []);
    const handleSendMessage = async () => {
    if (!newMessage.trim()) {
        return;
    }

    try {
        const response = await fetch(
            "http://localhost:5000/api/chat",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                },
                body: JSON.stringify({
                    message: newMessage
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Failed to send message");
        }

        setNewMessage("");

    } catch (error) {
        console.error("Send message error:", error.message);
        alert(error.message);
    }
};
    return (
        <div>
            <h2>Fan Chat</h2>

            <div>
                {messages.map((msg) => (
                    <div key={msg._id}>
                        <strong>{msg.username}</strong>
                        <p>{msg.message}</p>
                    </div>
                ))}
            </div>

            <div>
                <input
                    type="text"
                    placeholder="Type your message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                />

                <button onClick={handleSendMessage}>
                    Send
                </button>
            </div>
        </div>
    );
}

export default Chat;