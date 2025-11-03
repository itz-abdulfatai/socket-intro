import { useEffect, useState } from "react";
import "./index.css";
import { io } from "socket.io-client";

const socket = io("http://localhost:3001");
type MessageType = {
  input: string;
  type: "mine" | "others";
};
function App() {
  const [input, setInput] = useState("");
  const [messageRecieved, setMessageRecieved] = useState<MessageType[]>([]);
  const [room, setRoom] = useState<string | null>(null);

  const sendMessage = () => {
    if (!room) {
      alert("create a room or join one");
      return;
    }
    socket.emit("send_message", { message: input, room });
    setMessageRecieved((prev) => [...prev, { input, type: "mine" }]);
    setInput("");
  };

  useEffect(() => {
    socket.on("recieve_message", (data) => {
      setMessageRecieved((prev) => [
        ...prev,
        { input: data.message, type: "others" },
      ]);
    });
  }, [socket]);

  const createRoom = () => {
    const room = Math.floor(Math.random() * 999).toString();
    socket.emit("join_room", { room });
    setRoom(room);
  };

  const joinRoom = () => {
    const room = prompt("Input room number");
    if (room) {
      socket.emit("join_room", { room });
      setRoom(room);
    }
  };

  return (
    <div className="chat-container">
      <h1 className="room-label">Room: {room}</h1>

      <div className="room-buttons">
        <button className="btn" onClick={createRoom}>
          Create Room
        </button>
        <button className="btn secondary" onClick={joinRoom}>
          Join Room
        </button>
      </div>

      <form className="message-box" onSubmit={(e) => e.preventDefault()}>
        <input
          value={input}
          className="message-input"
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
        />
        <button className="btn send-btn" onClick={sendMessage}>
          Send
        </button>
      </form>

      <h2 className="messages-title">Messages:</h2>

      <ul className="messages-list">
        {messageRecieved.map((message, idx) => (
          <li
            className={`message-item ${
              message.type === "mine" ? "message-mine" : "message-not"
            }`}
            key={idx}
          >
            {message.input}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
