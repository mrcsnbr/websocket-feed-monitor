export const getExportFileName = (wsUrl, extension) => {
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  let hostname = "websocket_incoming";

  try {
    hostname = new URL(wsUrl).hostname.replace(/[^\w.-]/g, "_");
  } catch {
    hostname = "websocket_incoming";
  }

  return `${hostname}_${timestamp}.${extension}`;
};

export const downloadFile = (filename, content, type) => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
};

export const buildJsonExport = (messages) => {
  return messages.map((msg) => ({
    time: msg.isoTime,
    data: msg.raw,
  }));
};

const escapeCSV = (value) => {
  if (value === null || value === undefined) {
    return '""';
  }

  return `"${String(value).replace(/"/g, '""')}"`;
};

const normalizeValueByKey = (key, value) => {
  if (value === null || value === undefined) {
    return '=""';
  }

  if (Array.isArray(value) || typeof value === "object") {
    const jsonText = JSON.stringify(value).slice(0, 5000);
    return `="${jsonText.replace(/"/g, '""')}"`;
  }

  return `="${String(value).replace(/"/g, '""')}"`;
};

const extractTableObjects = (parsed, captureTime) => {
  const rows = [];

  if (!parsed || typeof parsed !== "object") {
    return rows;
  }

  for (const [rootKey, value] of Object.entries(parsed)) {
    if (value && Array.isArray(value.tables)) {
      for (const table of value.tables) {
        rows.push({
          __captureTime: captureTime,
          __messageType: "root_tables",
          __game: rootKey,
          __tableKey: "",
          __sequence: parsed.sequence ?? "",
          __timeStamp: parsed.timeStamp ?? "",
          ...table,
        });
      }
    }
  }

  if (
    parsed.data &&
    typeof parsed.data === "object" &&
    !Array.isArray(parsed.data)
  ) {
    for (const [tableKey, entry] of Object.entries(parsed.data)) {
      const table = entry?.mess?.data;

      if (table && typeof table === "object" && !Array.isArray(table)) {
        rows.push({
          __captureTime: captureTime,
          __messageType: "nested_data_map",
          __game: parsed.game ?? "",
          __tableKey: tableKey,
          __sequence: entry?.mess?.sequence ?? parsed.sequence ?? "",
          __timeStamp: entry?.mess?.timeStamp ?? parsed.timeStamp ?? "",
          ...table,
        });
      }
    }
  }

  return rows;
};

export const buildCsvExport = (messages) => {
  const allRows = [];
  const allColumns = new Set([
    "__game",
    "__tableKey",
    "__sequence",
    "__timeStamp",
  ]);

  for (const msg of messages) {
    if (!msg.parsed) {
      continue;
    }

    const rows = extractTableObjects(msg.parsed, msg.isoTime);

    for (const row of rows) {
      allRows.push(row);
      Object.keys(row).forEach((key) => allColumns.add(key));
    }
  }

  if (!allRows.length) {
    alert("No valid structured rows found to export.");
    return "";
  }

  const orderedColumns = [...allColumns];
  const parts = [];

  parts.push(orderedColumns.join(",") + "\n");

  for (const row of allRows) {
    const line =
      orderedColumns
        .map((column) => escapeCSV(normalizeValueByKey(column, row[column])))
        .join(",") + "\n";

    parts.push(line);
  }

  return parts.join("");
};