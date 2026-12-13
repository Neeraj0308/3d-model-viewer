import { useEffect, useState } from "react";
import Viewer from "./components/Viewer";
import "./App.css";
import { getViewerSettings } from "./services/api";

function App() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await getViewerSettings();

        if (response.success) {
          setSettings(response.settings);
        }
      } catch (err) {
        console.error("Failed to fetch viewer settings:", err);
        setError("Unable to load saved viewer settings.");
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  if (loading) {
    return <div className="app">Loading viewer settings...</div>;
  }

  if (error) {
    return <div className="app">{error}</div>;
  }

  return (
    <div className="app">
      <header className="navbar">
        <h2>3D Product Viewer</h2>
        <span>Three.js Studio</span>
      </header>

      <main className="main-content">
        <div className="viewer-heading">
          <h1>3D Model Preview</h1>
          <p>Rotate, zoom and explore your 3D product.</p>
        </div>

        <Viewer initialSettings={settings} />
      </main>
    </div>
  );
}

export default App;
