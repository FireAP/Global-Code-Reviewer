import React, { useState } from "react";
import axios from "axios";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import "./App.css";

function App() {
  const [file, setFile] = useState(null);
  const [review, setReview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async () => {
    if (!file) return alert("Please choose a file!");
    setLoading(true);
    setError("");
    setReview("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await axios.post("http://localhost:8000/review", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      console.log("✅ Full response:", res);
      console.log("✅ Review text:", res.data);
      setReview(res.data.review);
    } catch (err) {
      console.error("❌ Error details:", err);
      console.error("❌ Response data:", err.response?.data);
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      <h1>💡 Gemini Code Review Assistant</h1>

      <div className="upload-section">
        <input type="file" onChange={handleFileChange} />
        <button onClick={handleSubmit} disabled={loading}>
          {loading ? "Analyzing..." : "Analyze"}
        </button>
      </div>

      {error && <div className="error-box">⚠️ {error}</div>}

      {review && (
        <div className="result-card">
          <h2>🔍 Review Result</h2>

          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              h2: ({ node, ...props }) => <h2 style={{ color: "#7d9ff6ff"}} {...props} />,
              code: ({ node, inline, className, children, ...props }) => (
                <code
                  style={{ color: "#ff9d00", background: "#0f0f0f",accentColor: "#00e0ff", borderRadius: "5px", padding: "2px 6px" }}
                  {...props}
                >
                  {children}
                </code>
              ),
            }}
          >
            {review}
          </ReactMarkdown>

          {renderScores(review)}
        </div>
      )}
    </div>
  );
}

const renderScores = (review) => {
  const regex = /- (\w+): (\d+)/g;
  const matches = [...review.matchAll(regex)];
  if (!matches.length) return null;

  const colorFor = (score) => {
    if (score >= 80) return "#00ff88";
    if (score >= 50) return "#ffdd00";
    return "#ff5555";
  };

  return (
    <div className="scores-container">
      {matches.map(([_, label, value]) => (
        <div key={label} className="score-item">
          <span>{label}</span>
          <div className="bar-bg">
            <div
              className="bar-fill"
              style={{ width: `${value}%`, background: colorFor(Number(value)) }}
            ></div>
          </div>
          <span className="score">{value}</span>
        </div>
      ))}
    </div>
  );
};

export default App;
