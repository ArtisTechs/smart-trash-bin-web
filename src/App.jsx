import { useEffect, useMemo, useState } from "react";

function resolveApiBaseUrl() {
  const configured = import.meta.env.VITE_API_BASE_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }

  if (import.meta.env.DEV) {
    return "http://localhost:8000";
  }

  return "";
}

const API_BASE_URL = resolveApiBaseUrl();
const API_KEY = import.meta.env.VITE_WEB_INPUT_API_KEY || "";

function App() {
  const [status, setStatus] = useState("Checking...");
  const [selectedMotor, setSelectedMotor] = useState("A");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({
    text: "No action yet.",
    type: "info",
  });
  const [logs, setLogs] = useState([]);

  const commonHeaders = useMemo(() => {
    const headers = {
      "Content-Type": "application/json",
    };
    if (API_KEY) {
      headers["x-api-key"] = API_KEY;
    }
    return headers;
  }, []);

  function addLog(line) {
    const timestamp = new Date().toLocaleTimeString();
    setLogs((prev) => [`[${timestamp}] ${line}`, ...prev].slice(0, 20));
  }

  async function checkHealth() {
    try {
      const response = await fetch(`${API_BASE_URL}/api/health`, {
        method: "GET",
        headers: API_KEY ? { "x-api-key": API_KEY } : {},
      });
      if (response.ok) {
        setStatus("Online");
      } else {
        setStatus("Offline");
      }
    } catch (error) {
      setStatus("Offline");
    }
  }

  useEffect(() => {
    checkHealth();
    const id = setInterval(checkHealth, 5000);
    return () => clearInterval(id);
  }, []);

  async function sendRequest(path, payload, actionLabel) {
    setLoading(true);
    setMessage({
      text: "Request in progress...",
      type: "info",
    });
    addLog(`${actionLabel} -> Sending...`);

    try {
      const response = await fetch(`${API_BASE_URL}${path}`, {
        method: "POST",
        headers: commonHeaders,
        body: JSON.stringify(payload),
      });

      let data = null;
      try {
        data = await response.json();
      } catch (error) {
        data = null;
      }

      if (!response.ok) {
        const errorText = data?.detail || data?.message || `HTTP ${response.status}`;
        const line = `${actionLabel} -> Error: ${errorText}`;
        setMessage({
          text: line,
          type: "error",
        });
        addLog(line);
        return;
      }

      const successText =
        data?.message || data?.detail || `${actionLabel} -> Success (HTTP ${response.status})`;
      const line = `${actionLabel} -> ${successText}`;
      setMessage({
        text: line,
        type: "success",
      });
      addLog(line);
      checkHealth();
    } catch (error) {
      const line = `${actionLabel} -> Network error: ${error.message}`;
      setMessage({
        text: line,
        type: "error",
      });
      addLog(line);
      setStatus("Offline");
    } finally {
      setLoading(false);
    }
  }

  function handleBin(bin) {
    sendRequest("/api/controls/bin", { bin }, `Bin ${bin}`);
  }

  function handleMotor(direction) {
    sendRequest(
      "/api/controls/motor",
      { motor: selectedMotor, direction },
      `Motor ${selectedMotor} ${direction}`
    );
  }

  return (
    <main className="container">
      <header className="hero">
        <h1>Smart Trash Bin Control</h1>
        <p>Quick actions for bin routing and motor direction.</p>
        <div className="status-row">
          <span className="status-label">Backend Status</span>
          <strong
            className={`status-pill ${
              status === "Online" ? "status-online" : status === "Offline" ? "status-offline" : ""
            }`}
          >
            {status}
          </strong>
        </div>
      </header>

      <section className="panel">
        <h2>Bin Controls</h2>
        <p className="section-text">Choose where to route the trash.</p>
        <div className="bin-grid">
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => handleBin(1)}
            disabled={loading}
          >
            Bin 1
          </button>
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => handleBin(2)}
            disabled={loading}
          >
            Bin 2
          </button>
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => handleBin(3)}
            disabled={loading}
          >
            Bin 3
          </button>
        </div>
      </section>

      <section className="panel">
        <h2>Motor Controls</h2>
        <p className="section-text">Select motor and direction.</p>
        <div className="row">
          <span className="chip-label">Motor</span>
          <div className="chip-group" role="radiogroup" aria-label="Select motor">
            {["A", "B", "C"].map((motor) => (
              <button
                key={motor}
                type="button"
                className={`chip ${selectedMotor === motor ? "chip-active" : ""}`}
                onClick={() => setSelectedMotor(motor)}
                disabled={loading}
                aria-pressed={selectedMotor === motor}
              >
                {motor}
              </button>
            ))}
          </div>
        </div>
        <div className="row">
          <button
            className="btn btn-secondary"
            type="button"
            onClick={() => handleMotor("CC")}
            disabled={loading}
          >
            Rotate CC
          </button>
          <button
            className="btn btn-secondary"
            type="button"
            onClick={() => handleMotor("CCW")}
            disabled={loading}
          >
            Rotate CCW
          </button>
        </div>
      </section>

      <section className="panel">
        <h2>Response</h2>
        <p className={`message message-${message.type}`}>{message.text}</p>
      </section>

      <section className="panel">
        <div className="log-header">
          <h2>Activity Log</h2>
          {loading ? <span className="loading-chip">Sending request...</span> : null}
        </div>
        <div className="log-area" role="log" aria-live="polite">
          {logs.length === 0 ? (
            <p className="log-empty">No logs yet.</p>
          ) : (
            logs.map((line, index) => <p key={`${line}-${index}`}>{line}</p>)
          )}
        </div>
      </section>
    </main>
  );
}

export default App;
