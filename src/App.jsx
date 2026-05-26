import { useState } from "react";
import "./App.css";

function App() {
  const [wsUrl, setWsUrl] = useState("");
  const [status, setStatus] = useState("Disconnected");
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([]);
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [tableFilter, setTableFilter] = useState("");

  const parseMessage = (data) => {
    try {
      return JSON.parse(data);
    } catch {
      return null;
    }
  };

  const extractTableRows = (root) => {
    const result = [];

    if (!root || typeof root !== "object") return result;

    const addTable = (id, payload) => {
      if (id !== undefined && id !== null) {
        result.push({
          tableId: String(id),
          payload,
        });
      }
    };

    // Case 1: root.baccarat.tables, root.roulette.tables, etc.
    for (const value of Object.values(root)) {
      if (value && typeof value === "object" && Array.isArray(value.tables)) {
        value.tables.forEach((table) => {
          const id = table.TableID ?? table.tableId ?? table.table_id;
          addTable(id, table);
        });
      }
    }

    // Case 2: root.data as a map of tables
    if (root.data && typeof root.data === "object" && !Array.isArray(root.data)) {
      Object.entries(root.data).forEach(([id, table]) => {
        const payload = table?.mess?.data || table;
        addTable(id, payload);
      });
    }

    // Case 3: deep search fallback for TableID/tableId/table_id
    const walk = (node) => {
      if (!node || typeof node !== "object") return;

      if (Array.isArray(node)) {
        node.forEach(walk);
        return;
      }

      const id = node.TableID ?? node.tableId ?? node.table_id;

      if (id !== undefined && id !== null) {
        addTable(id, node);
      }

      Object.values(node).forEach(walk);
    };

    walk(root);

    return result;
  };

  const getDetailsContent = () => {
    if (!selectedMessage) {
      return "Select a message to view details.";
    }

    if (!selectedMessage.parsed) {
      return selectedMessage.raw;
    }

    if (!tableFilter.trim()) {
      return JSON.stringify(selectedMessage.parsed, null, 2);
    }

    const tables = extractTableRows(selectedMessage.parsed);

    const found = tables.find(
      (table) => String(table.tableId) === tableFilter.trim()
    );

    if (!found) {
      return `TableID ${tableFilter.trim()} was not found in this message.`;
    }

    return JSON.stringify(found.payload, null, 2);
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

    ws.onopen = () => {
      setStatus("Connected");
    };

    ws.onmessage = (event) => {
      const parsed = parseMessage(event.data);

      const newMessage = {
        id: Date.now() + Math.random(),
        time: new Date().toLocaleTimeString(),
        raw: event.data,
        parsed,
      };

      setMessages((prev) => [newMessage, ...prev]);
      setSelectedMessage(newMessage);
    };

    ws.onerror = () => {
      setStatus("Connection Error");

      const errorMessage = {
        id: Date.now() + Math.random(),
        time: new Date().toLocaleTimeString(),
        raw: "Connection error detected.",
        parsed: null,
      };

      setMessages((prev) => [errorMessage, ...prev]);
    };

    ws.onclose = () => {
      setStatus("Disconnected");
      setSocket(null);
    };

    setSocket(ws);
  };

  const disconnect = () => {
    if (socket) {
      socket.close();
      setSocket(null);
      setStatus("Disconnected");
    }
  };

  const clearMessages = () => {
    setMessages([]);
    setSelectedMessage(null);
    setTableFilter("");
  };

  const downloadFile = (filename, content, type) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();

    URL.revokeObjectURL(url);
  };

  const exportJSON = () => {
    if (messages.length === 0) {
      alert("There are no messages to export.");
      return;
    }

    const data = messages.map((msg, index) => ({
      index: index + 1,
      time: msg.time,
      type: msg.parsed ? "JSON" : "Text",
      raw: msg.raw,
      parsed: msg.parsed,
    }));

    downloadFile(
      "websocket-messages.json",
      JSON.stringify(data, null, 2),
      "application/json"
    );
  };

  const exportCSV = () => {
    if (messages.length === 0) {
      alert("There are no messages to export.");
      return;
    }

    const headers = "Index,Time,Type,Raw Message\n";

    const rows = messages
      .map((msg, index) => {
        const type = msg.parsed ? "JSON" : "Text";
        const raw = String(msg.raw).replace(/"/g, '""');

        return `${index + 1},"${msg.time}","${type}","${raw}"`;
      })
      .join("\n");

    downloadFile("websocket-messages.csv", headers + rows, "text/csv");
  };

  const copyDetails = async () => {
    const text = getDetailsContent();

    if (!text || text === "Select a message to view details.") {
      alert("Select a message first.");
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
      alert("Details copied to clipboard.");
    } catch {
      alert("Could not copy details.");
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
          <p>{messages[0]?.time || "No messages yet"}</p>
        </div>
      </div>

      <div className="layout">
        <div className="panel">
          <h2>Messages</h2>

          <div className="message-list">
            {messages.length === 0 ? (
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
                placeholder="Filter TableID"
                value={tableFilter}
                onChange={(e) => setTableFilter(e.target.value)}
              />

              <button onClick={copyDetails}>Copy Details</button>
            </div>
          </div>

          <pre className="json-viewer">{getDetailsContent()}</pre>
        </div>
      </div>
    </div>
  );
}

export default App;