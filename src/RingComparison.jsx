import { useState, useRef } from "react";

// ── RING CONFIG ──
// To activate DaRing9 later, add it to this array
const RINGS = [
  { id: "oura",    name: "Oura Ring",  color: "#C8A96E", light: "#FDF6EC", accent: "#8B6914" },
  { id: "daring8", name: "DaRing8",    color: "#6E9EC8", light: "#ECF4FD", accent: "#1A5C8B" },
  // { id: "daring9", name: "DaRing9", color: "#9E6EC8", light: "#F4ECFD", accent: "#5C1A8B" },
];

const METRICS = ["Sleep", "HRV", "Readiness", "Activity", "Heart Rate", "Other"];

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=DM+Mono:wght@300;400;500&display=swap');

  * { box-sizing: border-box; margin: 0; padding: 0; }

  .ring-app {
    min-height: 100vh;
    background: #0f0f0f;
    font-family: 'DM Mono', monospace;
    color: #e8e0d4;
  }

  .ring-header {
    padding: 32px 40px 24px;
    border-bottom: 1px solid #222;
    display: flex;
    align-items: baseline;
    gap: 16px;
  }

  .ring-title {
    font-family: 'DM Serif Display', serif;
    font-size: 28px;
    color: #e8e0d4;
    letter-spacing: -0.5px;
  }

  .ring-subtitle {
    font-size: 11px;
    color: #555;
    letter-spacing: 2px;
    text-transform: uppercase;
  }

  .ring-panels {
    display: grid;
    grid-template-columns: repeat(${RINGS.length}, 1fr);
    gap: 0;
    min-height: calc(100vh - 89px);
  }

  .ring-panel {
    border-right: 1px solid #1a1a1a;
    padding: 28px;
    display: flex;
    flex-direction: column;
    gap: 20px;
  }

  .ring-panel:last-child { border-right: none; }

  .panel-header {
    display: flex;
    align-items: center;
    gap: 10px;
    padding-bottom: 16px;
    border-bottom: 1px solid #1a1a1a;
  }

  .panel-dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .panel-name {
    font-family: 'DM Serif Display', serif;
    font-size: 20px;
    letter-spacing: -0.3px;
  }

  .panel-count {
    font-size: 10px;
    color: #444;
    margin-left: auto;
    letter-spacing: 1px;
  }

  .upload-zone {
    border: 1px dashed #2a2a2a;
    border-radius: 8px;
    padding: 20px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    background: #111;
    transition: border-color 0.2s, background 0.2s;
  }

  .upload-zone:hover { border-color: #333; background: #131313; }

  .upload-fields {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }

  .field-label {
    font-size: 9px;
    color: #444;
    letter-spacing: 2px;
    text-transform: uppercase;
    margin-bottom: 4px;
  }

  .field-input {
    width: 100%;
    background: #0a0a0a;
    border: 1px solid #222;
    border-radius: 4px;
    padding: 7px 10px;
    color: #c8c0b4;
    font-family: 'DM Mono', monospace;
    font-size: 12px;
    outline: none;
    transition: border-color 0.2s;
  }

  .field-input:focus { border-color: #333; }

  .field-select {
    width: 100%;
    background: #0a0a0a;
    border: 1px solid #222;
    border-radius: 4px;
    padding: 7px 10px;
    color: #c8c0b4;
    font-family: 'DM Mono', monospace;
    font-size: 12px;
    outline: none;
    cursor: pointer;
    appearance: none;
  }

  .upload-btn {
    width: 100%;
    padding: 10px;
    border-radius: 5px;
    border: none;
    font-family: 'DM Mono', monospace;
    font-size: 11px;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    cursor: pointer;
    transition: opacity 0.2s;
  }

  .upload-btn:hover { opacity: 0.85; }

  .entries-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .entry-card {
    background: #111;
    border: 1px solid #1e1e1e;
    border-radius: 8px;
    overflow: hidden;
    transition: border-color 0.2s;
  }

  .entry-card:hover { border-color: #2a2a2a; }

  .entry-img {
    width: 100%;
    display: block;
    object-fit: contain;
    max-height: 280px;
    background: #0a0a0a;
    cursor: pointer;
  }

  .entry-meta {
    padding: 10px 14px;
    display: flex;
    align-items: center;
    gap: 8px;
    border-top: 1px solid #1a1a1a;
  }

  .meta-date {
    font-size: 11px;
    color: #888;
    flex: 1;
  }

  .meta-metric {
    font-size: 10px;
    padding: 3px 8px;
    border-radius: 3px;
    letter-spacing: 1px;
    text-transform: uppercase;
  }

  .meta-delete {
    background: none;
    border: none;
    color: #333;
    cursor: pointer;
    font-size: 14px;
    padding: 2px 4px;
    transition: color 0.2s;
    margin-left: auto;
  }

  .meta-delete:hover { color: #666; }

  .empty-state {
    text-align: center;
    padding: 40px 20px;
    color: #333;
    font-size: 11px;
    letter-spacing: 1px;
    line-height: 2;
  }

  .lightbox {
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.92);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    cursor: pointer;
    padding: 40px;
  }

  .lightbox img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
    border-radius: 4px;
    box-shadow: 0 0 80px rgba(0,0,0,0.8);
  }

  .file-hidden { display: none; }
`;

function RingPanel({ ring }) {
  const [entries, setEntries] = useState([]);
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [metric, setMetric] = useState("Sleep");
  const [lightbox, setLightbox] = useState(null);
  const fileRef = useRef();

  function handleFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setEntries(prev => [
        { id: Date.now(), src: ev.target.result, date, metric, name: file.name },
        ...prev
      ]);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  function deleteEntry(id) {
    setEntries(prev => prev.filter(e => e.id !== id));
  }

  return (
    <div className="ring-panel">
      <div className="panel-header">
        <div className="panel-dot" style={{ background: ring.color }} />
        <span className="panel-name" style={{ color: ring.color }}>{ring.name}</span>
        <span className="panel-count">{entries.length} screenshot{entries.length !== 1 ? "s" : ""}</span>
      </div>

      {/* Upload zone */}
      <div className="upload-zone">
        <div className="upload-fields">
          <div>
            <div className="field-label">Date</div>
            <input
              type="date"
              className="field-input"
              value={date}
              onChange={e => setDate(e.target.value)}
            />
          </div>
          <div>
            <div className="field-label">Metric</div>
            <select
              className="field-select"
              value={metric}
              onChange={e => setMetric(e.target.value)}
            >
              {METRICS.map(m => <option key={m}>{m}</option>)}
            </select>
          </div>
        </div>
        <button
          className="upload-btn"
          style={{ background: ring.color, color: "#0f0f0f" }}
          onClick={() => fileRef.current.click()}
        >
          + Add Screenshot
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="file-hidden"
          onChange={handleFile}
        />
      </div>

      {/* Entries */}
      <div className="entries-list">
        {entries.length === 0 ? (
          <div className="empty-state">
            No screenshots yet<br />
            Upload your first {ring.name} screenshot above
          </div>
        ) : entries.map(entry => (
          <div key={entry.id} className="entry-card">
            <img
              src={entry.src}
              alt={`${ring.name} ${entry.metric} ${entry.date}`}
              className="entry-img"
              onClick={() => setLightbox(entry.src)}
            />
            <div className="entry-meta">
              <span className="meta-date">{entry.date}</span>
              <span
                className="meta-metric"
                style={{ background: ring.light, color: ring.accent }}
              >
                {entry.metric}
              </span>
              <button className="meta-delete" onClick={() => deleteEntry(entry.id)}>&#10005;</button>
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox */}
      {lightbox && (
        <div className="lightbox" onClick={() => setLightbox(null)}>
          <img src={lightbox} alt="fullscreen" />
        </div>
      )}
    </div>
  );
}

export default function RingComparison() {
  return (
    <>
      <style>{styles}</style>
      <div className="ring-app">
        <div className="ring-header">
          <span className="ring-title">Ring Comparison</span>
          <span className="ring-subtitle">Biometric Screenshot Archive</span>
        </div>
        <div className="ring-panels">
          {RINGS.map(ring => (
            <RingPanel key={ring.id} ring={ring} />
          ))}
        </div>
      </div>
    </>
  );
}
