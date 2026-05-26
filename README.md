# WebSocket Feed Monitor

WebSocket Feed Monitor is a React application created to monitor WebSocket feed messages in real time. The project works as a technical support dashboard for inspecting live data, reviewing JSON payloads, filtering information by TableID, and exporting captured messages.

## Purpose

The goal of this project is to demonstrate how a technical support engineer can use a simple web interface to troubleshoot real-time WebSocket feeds.

The application helps visualize incoming messages, inspect message details, filter specific table information, copy payloads, and export captured data for further analysis.

## Why This Project Is Relevant

This project is related to technical support workflows where real-time data feeds, APIs, WebSocket connections, logs, and JSON payloads need to be reviewed during troubleshooting.

It demonstrates practical skills in:

- Monitoring live WebSocket data
- Inspecting structured JSON messages
- Filtering technical payloads by TableID
- Exporting logs for analysis
- Building a support-focused dashboard with React

## Features

- Connect to a WebSocket endpoint
- Display connection status
- Capture messages in real time
- Show total received messages
- Show the latest received message time
- View formatted JSON details
- Filter selected message details by JSON field and optional value
- Copy message details to clipboard
- Export captured messages as CSV
- Export captured messages as JSON
- Scrollable message list
- Scrollable JSON details panel
- Responsive React interface

## Technologies Used

- React
- Vite
- JavaScript
- HTML5
- CSS3
- WebSocket API

## How to Run the Project

### 1. Clone or download the repository

Download the project or clone it from GitHub.

### 2. Open the project folder

Open the project in Visual Studio Code or another code editor.

### 3. Install dependencies

Run the following command in the project folder:

```bash
npm install
```

### 4. Start the development server

Run:

```bash
npm run dev
```

### 5. Open the application

The terminal will show a local URL similar to:

```bash
http://localhost:5173/
```

Open that URL in your browser.

## How to Use the Application

1. Enter a valid WebSocket URL in the input field.
2. Click **Connect**.
3. Incoming messages will appear in the **Messages** panel.
4. Select a message to view its details.
5. The selected message will be displayed in formatted JSON when possible.
6. Use the Field and Value filters to search for specific information inside the selected JSON message.
7. Click **Copy Details** to copy the selected payload.
8. Click **Export CSV** or **Export JSON** to download captured messages.
9. Click **Clear** to remove the captured messages from the interface.
10. Click **Stop** to close the WebSocket connection.

## TableID Filter

The TableID filter is useful when a WebSocket message contains multiple table objects or nested data structures.

For example, if the selected message contains information for multiple tables, entering a value such as:

```text
123
```

will display only the payload related to that specific TableID, when available.

If the TableID is not found, the application displays a message indicating that the table was not found in the selected message.

## Project Structure

```text
websocket-feed-monitor/
│
├── public/
│
├── src/
│   ├── utils/
│   │   ├── exportUtils.js
│   │   ├── messageFilter.js
│   │   └── messageParser.js
│   │
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
│
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## Skills Demonstrated

This project demonstrates the following technical skills:

- React component-based development
- React state management with useState
- WebSocket connection handling
- Real-time message rendering
- JSON parsing and formatting
- Conditional rendering
- Data filtering
- CSV and JSON export
- Clipboard interaction
- Responsive interface design
- Troubleshooting-oriented UI design

## Notes

This project does not require a backend server. It connects directly to a WebSocket endpoint from the browser using the WebSocket API.

If no WebSocket URL is available, the application interface can still be reviewed, but real-time messages will only appear after connecting to a valid WebSocket feed.

## Possible Improvements

Future improvements could include:

- Automatic reconnection
- Pause and resume capture
- Message search
- Error counters
- Connection history
- Saved WebSocket URL presets
- JSON syntax highlighting
- Message type classification
- Importing sample payloads for offline testing
- Better handling of very large payloads

## Project Context

This project was created as a small technical support tool focused on real-time feed monitoring and troubleshooting.

It was designed to show how React can be used to build a practical monitoring dashboard for support engineers who need to inspect WebSocket messages, review JSON data, identify specific table payloads, and export logs for analysis.
