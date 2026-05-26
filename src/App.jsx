import { useState } from "react";
import "./App.css";

import { parseMessage } from "./utils/messageParser";
import { findObjectsByField } from "./utils/messageFilter";
import {
  buildCsvExport,
  buildJsonExport,
  downloadFile,
  getExportFileName,
} from "./utils/exportUtils";

function App() {
  const [wsUrl, setWsUrl] = useState("");
  const [status, setStatus] = useState("Disconnected");
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [filterField, setFilterField] = useState("");
  const [filterValue, setFilterValue] = useState("");
  const [lastMessageTime, setLastMessageTime] = useState("");
  const [copied, setCopied] = useState(false);

  const addMessage = (raw) => {
    const now = new Date();

    const newMessage = {
      id: Date.now() + Math.random(),
      time: now.toLocaleTimeString(),
      isoTime: now.toISOString(),
      raw,
      parsed: parseMessage(raw),
    };

    setMessages((prev) => [...prev, newMessage]);
    setSelectedMessage((prevSelected) => prevSelected || newMessage);
    setLastMessageTime(newMessage.time);
  };

  const getDetailsContent = () => {
    if (!selectedMessage) {
      return "Select a message to view details.";
    }

    if (!selectedMessage.parsed) {
      return selectedMessage.raw;
    }

    if (!filterField.trim()) {
      return JSON.stringify(selectedMessage.parsed, null, 2);
    }

    const results = findObjectsByField(
      selectedMessage.parsed,
      filterField,
      filterValue
    );

    if (!results.length) {
      return `No results found for field "${filterField}"${
        filterValue.trim() ? ` with value "${filterValue}"` : ""
      }.`;
    }

    return JSON.stringify(results, null, 2);
  };

  const connect = () => {
    if (!wsUrl.trim()) {
      alert("Please enter a WebSocket URL.");
      return;
    }

    if (socket) {
      alert("A connection is already active.");
      return;
    }

    const ws = new WebSocket(wsUrl);

    ws.onopen = () => setStatus("Connected");

    ws.onmessage = (event) => {
      addMessage(event.data);
    };

    ws.onerror = () => {
      setStatus("Connection Error");
      addMessage("Connection error detected.");
    };

    ws.onclose = () => {
      setStatus("Disconnected");
      setSocket(null);
    };

    setSocket(ws);
  };

  const disconnect = () => {
    if (!socket) return;

    socket.close();
    setSocket(null);
    setStatus("Disconnected");
  };

  const clearMessages = () => {
    setMessages([]);
    setSelectedMessage(null);
    setFilterField("");
    setFilterValue("");
    setLastMessageTime("");
    setCopied(false);
  };

  const exportJSON = () => {
    if (!messages.length) {
      alert("There are no messages to export.");
      return;
    }

    downloadFile(
      getExportFileName(wsUrl, "json"),
      JSON.stringify(buildJsonExport(messages), null, 2),
      "application/json"
    );
  };

  const exportCSV = () => {
    if (!messages.length) {
      alert("There are no messages to export.");
      return;
    }

    downloadFile(
      getExportFileName(wsUrl, "csv"),
      buildCsvExport(messages),
      "text/csv"
    );
  };

  const copyDetails = async () => {
    const text = getDetailsContent();

    if (text === "Select a message to view details.") {
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="app">
      <h1>WebSocket Feed Monitor</h1>

      <div className="toolbar">
        <input
          type="text"
          placeholder="wss://example.com/feed"
          value={wsUrl}
          onChange={(e) => setWsUrl(e.target.value)}
        />

        <button onClick={connect}>Connect</button>
        <button onClick={disconnect}>Stop</button>
        <button onClick={clearMessages}>Clear</button>
        <button onClick={exportCSV}>Export CSV</button>
        <button onClick={exportJSON}>Export JSON</button>
      </div>

      <div
        className={`status ${
          status === "Connected" ? "connected" : "disconnected"
        }`}
      >
        Status: {status}
      </div>

      <div className="cards">
        <div className="card">
          <h3>Total Messages</h3>
          <p>{messages.length}</p>
        </div>

        <div className="card">
          <h3>Connection</h3>
          <p>{status}</p>
        </div>

        <div className="card">
          <h3>Last Message</h3>
          <p>{lastMessageTime || "No messages yet"}</p>
        </div>
      </div>

      <div className="layout">
        <div className="panel">
          <h2>Messages</h2>

          <div className="message-list">
            {!messages.length ? (
              <p className="empty">No messages received yet.</p>
            ) : (
              messages.map((msg, index) => (
                <div
                  key={msg.id}
                  className={`message-row ${
                    selectedMessage?.id === msg.id ? "selected" : ""
                  }`}
                  onClick={() => setSelectedMessage(msg)}
                >
                  <span>[{index + 1}]</span>
                  <span>{msg.time}</span>
                  <span>{msg.parsed ? "JSON" : "Text"}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="panel details-panel">
          <div className="details-header">
            <h2>Details</h2>

            <div className="details-actions">
              <input
                type="text"
                placeholder="Field"
                value={filterField}
                onChange={(e) => setFilterField(e.target.value)}
              />

              <input
                type="text"
                placeholder="Value optional"
                value={filterValue}
                onChange={(e) => setFilterValue(e.target.value)}
              />

              <button onClick={copyDetails}>
                {copied ? "Copied!" : "Copy Details"}
              </button>
            </div>
          </div>

          <pre className="json-viewer">{getDetailsContent()}</pre>
        </div>
      </div>
    </div>
  );
}

export default App;