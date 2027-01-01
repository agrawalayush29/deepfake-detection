
import { useState } from "react";
import axios from "axios";
import "./index.css";

function App() {
  const [mode, setMode] = useState("image");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];

    if (!selectedFile) return;

    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setResult(null);
    setError("");
  };

  const handlePredict = async () => {
    if (!file) {
      setError(`Please select a ${mode} first.`);
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);

    const endpoint =
      mode === "image" ? "/predict" : "/predict-video";

    try {
      const response = await axios.post(
        `http://127.0.0.1:8000${endpoint}`,
        formData
      );

      setResult(response.data);

    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.detail ||
        "Prediction failed. Check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  const changeMode = (newMode) => {
    setMode(newMode);
    setFile(null);
    setPreview(null);
    setResult(null);
    setError("");
  };

  return (
    <div className="app">
      <div className="container">

        <h1>Deepfake Detection</h1>

        <p className="subtitle">
          AI-powered image and video authenticity detection
        </p>

        <div className="mode-buttons">
          <button
            className={mode === "image" ? "active" : ""}
            onClick={() => changeMode("image")}
          >
            Image Detection
          </button>

          <button
            className={mode === "video" ? "active" : ""}
            onClick={() => changeMode("video")}
          >
            Video Detection
          </button>
        </div>

        <div className="upload-box">

          <label className="upload-label">
            Select {mode === "image" ? "Image" : "Video"}

            <input
              type="file"
              accept={
                mode === "image"
                  ? "image/*"
                  : "video/mp4,video/quicktime,video/x-msvideo,video/x-matroska"
              }
              onChange={handleFileChange}
            />
          </label>

          {preview && (
            <div className="preview-container">
              {mode === "image" ? (
                <img
                  src={preview}
                  alt="Selected"
                  className="preview"
                />
              ) : (
                <video
                  src={preview}
                  controls
                  className="preview"
                />
              )}
            </div>
          )}

          {file && (
            <p className="filename">{file.name}</p>
          )}

          <button
            onClick={handlePredict}
            disabled={!file || loading}
          >
            {loading
              ? "Analyzing..."
              : mode === "image"
                ? "Detect Deepfake"
                : "Analyze Video"}
          </button>

          {error && (
            <p className="error">{error}</p>
          )}

          {result && (
            <div className={`result ${result.prediction.toLowerCase()}`}>

              <h2>{result.prediction}</h2>

              {mode === "image" ? (
                <p>
                  Confidence: <strong>{result.confidence}%</strong>
                </p>
              ) : (
                <>
                  <p>
                    Approximate Authenticity:{" "}
                    <strong>
                      {result.authenticity_percentage}%
                    </strong>
                  </p>

                  <p>
                    Fake Score:{" "}
                    <strong>{result.fake_percentage}%</strong>
                  </p>

                  <p>
                    Frames Analyzed:{" "}
                    <strong>{result.frames_analyzed}</strong>
                  </p>
                </>
              )}

            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default App;
