import React, { useEffect, useState } from "react";
import io from "socket.io-client";

const socket = io("http://localhost:5000");

function Chat() {
  const username = localStorage.getItem("username");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [file, setFile] = useState(null);

  useEffect(() => {
    // ✅ When a message is received
    socket.on("receiveMessage", (data) => {
      setMessages((prev) => [...prev, data]);
    });

    // ✅ When an image is received
    socket.on("receiveImage", (data) => {
      setMessages((prev) => [...prev, { image: data.image, username: data.username, id: data.id }]);
    });

    // ✅ When a message is deleted
    socket.on("messageDeleted", (id) => {
      setMessages((prev) => prev.filter((msg) => msg.id !== id));
    });

    return () => {
      socket.off("receiveMessage");
      socket.off("receiveImage");
      socket.off("messageDeleted");
    };
  }, []);

  // ✅ Send text message
const sendMessage = () => {
  if (message.trim()) {
    const id = Date.now(); // temporary ID
    const msgData = { id, username, message };
    socket.emit("sendMessage", msgData);
    setMessage("");
  }
};

  // ✅ Send image
 const sendImage = () => {
  if (file) {
    const reader = new FileReader();
    reader.onload = () => {
      const id = Date.now();
      const imageData = { id, username, image: reader.result };
      socket.emit("sendImage", imageData);
    };
    reader.readAsDataURL(file);
    setFile(null);
  }
};

  // ✅ Delete message (real-time via socket)
  const handleDelete = (id) => {
    socket.emit("deleteMessage", id);
    setMessages((prev) => prev.filter((msg) => msg.id !== id));
  };

  // ✅ Logout
  const handleLogout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  return (
    <div className="chat-container" style={{ padding: "20px" }}>
      <div className="chat-header" style={{ display: "flex", justifyContent: "space-between" }}>
        <h2>Chat Room: general</h2>
        <div>
          <span style={{ marginRight: "10px" }}>You: {username}</span>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </div>

      <div
        className="chat-box"
        style={{
          height: "400px",
          overflowY: "auto",
          border: "1px solid #ccc",
          borderRadius: "8px",
          margin: "15px 0",
          padding: "10px",
        }}
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            style={{
              display: "flex",
              justifyContent: msg.username === username ? "flex-end" : "flex-start",
              alignItems: "center",
              marginBottom: "10px",
            }}
          >
            <div
              style={{
                backgroundColor: msg.username === username ? "#dcf8c6" : "#fff",
                padding: "8px 12px",
                borderRadius: "10px",
                position: "relative",
                maxWidth: "70%",
              }}
            >
              <b>{msg.username}</b>
              <div>
                {msg.image ? (
                  <img src={msg.image} alt="uploaded" width="150" />
                ) : (
                  <p>{msg.message}</p>
                )}
              </div>

              {/* 🗑️ Delete button only for your own messages */}
              {msg.username === username && (
                <button
                  onClick={() => handleDelete(msg.id)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "red",
                    cursor: "pointer",
                    position: "absolute",
                    right: "-25px",
                    top: "5px",
                    fontSize: "16px",
                  }}
                >
                  🗑️
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="chat-input" style={{ display: "flex", gap: "10px" }}>
        <input
          type="text"
          placeholder="Type a message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          style={{ flex: 1, padding: "10px", borderRadius: "5px", border: "1px solid #ccc" }}
        />
        <button onClick={sendMessage}>Send</button>

        <input type="file" onChange={(e) => setFile(e.target.files[0])} />
        <button onClick={sendImage}>Send Image</button>
      </div>
    </div>
  );
}

export default Chat;
