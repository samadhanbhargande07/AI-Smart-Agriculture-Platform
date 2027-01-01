import React, { useState } from "react";
import "./Pest.css";

const API_URL = "http://127.0.0.1:8000";

function Pest() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // =====================================================
  // SELECT IMAGE
  // =====================================================

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid JPG, JPEG or PNG image.");
      return;
    }

    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
    setResult(null);
    setError("");
  };

  // =====================================================
  // REMOVE IMAGE
  // =====================================================

  const removeImage = () => {
    setSelectedFile(null);
    setPreview(null);
    setResult(null);
    setError("");
  };

  // =====================================================
  // DETECT PEST
  // =====================================================

  const detectPest = async () => {
    if (!selectedFile) {
      setError("Please upload a crop image first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const formData = new FormData();

      formData.append("file", selectedFile);

      const response = await fetch(
        `${API_URL}/api/pest/detect`,
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      console.log("Pest API Response:", data);

      if (!response.ok) {
        throw new Error(
          data.detail || "Pest detection failed."
        );
      }

      setResult(data);

    } catch (err) {
      console.error("Pest Detection Error:", err);

      setError(
        err.message ||
        "Unable to detect pest. Please check whether FastAPI server is running."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // CLEAR ALL
  // =====================================================

  const clearAll = () => {
    setSelectedFile(null);
    setPreview(null);
    setResult(null);
    setError("");
  };

  // =====================================================
  // CONFIDENCE
  // =====================================================

  const confidence = Number(result?.confidence || 0);

  // =====================================================
  // RESULT IMAGE
  // =====================================================

  const getResultImage = () => {
    const imagePath =
      result?.image ||
      result?.result_image;

    if (!imagePath) return null;

    if (imagePath.startsWith("http")) {
      return imagePath;
    }

    return `${API_URL}${imagePath.startsWith("/") ? "" : "/"}${imagePath}`;
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="pest-page">

      {/* =================================================
          HEADER
      ================================================= */}

      <header className="pest-header">

        <button
          className="pest-back-btn"
          onClick={() => window.history.back()}
        >
          ← Back
        </button>

        <div className="pest-title">

          <div className="pest-title-icon">
            🐞
          </div>

          <div>
            <span>
              AI SMART AGRICULTURE PLATFORM
            </span>

            <h1>
              AI Pest <strong>Detection</strong>
            </h1>

            <p>
              Detect agricultural pests using
              AI-powered image analysis
            </p>
          </div>

        </div>

      </header>


      {/* =================================================
          MAIN
      ================================================= */}

      <main className="pest-main">

        {/* =================================================
            LEFT - UPLOAD
        ================================================= */}

        <section className="pest-upload-card">

          <div className="card-top">

            <div className="card-icon">
              ↑
            </div>

            <div>
              <h2>
                Upload Crop Image
              </h2>

              <p>
                Upload a clear image of your crop
              </p>
            </div>

          </div>


          {/* =================================================
              UPLOAD AREA
          ================================================= */}

          {!preview ? (

            <label className="pest-upload-area">

              <input
                type="file"
                accept="image/jpeg,image/jpg,image/png"
                onChange={handleFileChange}
                hidden
              />

              <div className="upload-big-icon">
                ↑
              </div>

              <h3>
                Upload Crop Image
              </h3>

              <p>
                Click here to choose an image
              </p>

              <span>
                JPG, JPEG or PNG
              </span>

              <div className="choose-image-btn">
                📁 Choose Image
              </div>

            </label>

          ) : (

            <div className="selected-image-box">

              <img
                src={preview}
                alt="Crop Preview"
                className="selected-image"
              />

              <div className="selected-info">

                <div>

                  <span className="selected-check">
                    ✓
                  </span>

                  <div>
                    <strong>
                      Image Selected
                    </strong>

                    <small>
                      {selectedFile?.name}
                    </small>
                  </div>

                </div>

                <button
                  className="remove-image-btn"
                  onClick={removeImage}
                >
                  🗑 Remove
                </button>

              </div>

            </div>

          )}


          {/* =================================================
              ERROR
          ================================================= */}

          {error && (
            <div className="pest-error">

              <span>
                !
              </span>

              {error}

            </div>
          )}


          {/* =================================================
              DETECT BUTTON
          ================================================= */}

          <button
            className="detect-pest-btn"
            onClick={detectPest}
            disabled={!selectedFile || loading}
          >

            {loading ? (
              <>
                <span className="pest-spinner"></span>
                Analysing Image...
              </>
            ) : (
              <>
                🔍 Detect Pest
              </>
            )}

          </button>


          {/* =================================================
              PROCESS
          ================================================= */}

          <div className="pest-process">

            <div className="process-step active">

              <div>
                1
              </div>

              <span>
                Upload
              </span>

            </div>


            <div className="process-line"></div>


            <div
              className={`process-step ${
                loading || result ? "active" : ""
              }`}
            >

              <div>
                2
              </div>

              <span>
                AI Analysis
              </span>

            </div>


            <div className="process-line"></div>


            <div
              className={`process-step ${
                result ? "active" : ""
              }`}
            >

              <div>
                3
              </div>

              <span>
                Result
              </span>

            </div>

          </div>

        </section>


        {/* =================================================
            RIGHT - RESULT
        ================================================= */}

        <section className="pest-result-card">

          {/* =================================================
              RESULT HEADER
          ================================================= */}

          <div className="result-header">

            <div className="result-header-icon">
              🐞
            </div>

            <div>

              <h2>
                AI Pest Analysis
              </h2>

              <p>
                AI-powered agricultural pest detection result
              </p>

            </div>

          </div>


          {/* =================================================
              LOADING
          ================================================= */}

          {loading && (

            <div className="result-loading">

              <div className="loading-bug">
                🐞
              </div>

              <h3>
                Analysing Crop Image
              </h3>

              <p>
                AI is detecting pests in your image...
              </p>

              <div className="loading-bar">
                <div></div>
              </div>

            </div>

          )}


          {/* =================================================
              EMPTY
          ================================================= */}

          {!loading && !result && (

            <div className="result-empty">

              <div className="empty-result-icon">
                🐞
              </div>

              <h3>
                AI Pest Analysis
              </h3>

              <p>
                Upload a crop image and click
                <strong> Detect Pest </strong>
                to start AI-powered analysis.
              </p>


              <div className="result-points">

                <div>
                  ✓ AI Pest Detection
                </div>

                <div>
                  ✓ Confidence Score
                </div>

                <div>
                  ✓ Damage Analysis
                </div>

                <div>
                  ✓ Solution & Prevention
                </div>

              </div>

            </div>

          )}


          {/* =================================================
              RESULT
          ================================================= */}

          {!loading && result && (

            <div className="result-body">

              {/* =================================================
                  SUCCESS
              ================================================= */}

              <div className="result-success">

                <span className="success-icon">
                  ✓
                </span>

                <div>

                  <span>
                    AI ANALYSIS STATUS
                  </span>

                  <strong>
                    {result.detected === false
                      ? "No Pest Detected"
                      : "Pest Detected"}
                  </strong>

                </div>

                <b>
                  ANALYSIS COMPLETE
                </b>

              </div>


              {/* =================================================
                  PEST NAME
              ================================================= */}

              <div className="pest-name-result">

                <span>
                  DETECTED PEST
                </span>

                <h2>
                  {result.pest ||
                    result.class_name ||
                    "Unknown Pest"}
                </h2>

                <p>
                  Agricultural pest identified
                  from the uploaded image.
                </p>

              </div>


              {/* =================================================
                  CONFIDENCE
              ================================================= */}

              <div className="confidence-box">

                <div className="confidence-heading">

                  <span>
                    AI Confidence
                  </span>

                  <strong>
                    {confidence.toFixed(2)}%
                  </strong>

                </div>


                <div className="confidence-track">

                  <div
                    className="confidence-fill"
                    style={{
                      width: `${Math.min(
                        Math.max(confidence, 0),
                        100
                      )}%`,
                    }}
                  ></div>

                </div>


                <div className="confidence-labels">

                  <span>
                    Low
                  </span>

                  <span>
                    AI Confidence
                  </span>

                  <span>
                    High
                  </span>

                </div>

              </div>


              {/* =================================================
                  STATS
              ================================================= */}

              <div className="pest-stats">

                <div>

                  <span>
                    Pest
                  </span>

                  <strong>
                    {result.pest || "Unknown"}
                  </strong>

                </div>


                <div>

                  <span>
                    Confidence
                  </span>

                  <strong>
                    {confidence.toFixed(2)}%
                  </strong>

                </div>


                <div>

                  <span>
                    Objects
                  </span>

                  <strong>
                    {result.total_detections ??
                      result.detections?.length ??
                      0}
                  </strong>

                </div>

              </div>


              {/* =================================================
                  SEVERITY
              ================================================= */}

              <div className="severity-box">

                <span>
                  ⚠ Severity
                </span>

                <strong>
                  {result.severity || "Moderate"}
                </strong>

              </div>


              {/* =================================================
                  DAMAGE
              ================================================= */}

              <div className="solution-card damage-card">

                <div className="solution-icon">
                  ⚠
                </div>

                <div>

                  <h3>
                    Possible Damage
                  </h3>

                  <p>
                    {result.damage ||
                      "The detected pest may damage leaves, stems and young plant parts. Heavy infestation can reduce plant growth and crop yield."}
                  </p>

                </div>

              </div>


              {/* =================================================
                  SOLUTION
              ================================================= */}

              <div className="solution-card prevention-card">

                <div className="solution-icon">
                  🌿
                </div>

                <div>

                  <h3>
                    Solution / Prevention
                  </h3>

                  <p>
                    {result.solution ||
                      result.prevention ||
                      "Regularly inspect plants, remove visible pests manually, maintain field sanitation and use suitable pest-management methods when required."}
                  </p>

                </div>

              </div>


              {/* =================================================
                  DETECTED OBJECTS
              ================================================= */}

              {result.detections?.length > 0 && (

                <div className="detections-section">

                  <h3>
                    Detected Objects
                  </h3>

                  <div className="detections-list">

                    {result.detections.map(
                      (item, index) => (

                        <div
                          className="detection-row"
                          key={index}
                        >

                          <div>

                            <span>
                              🐞
                            </span>

                            <span>
                              {item.name ||
                                item.class_name ||
                                item.pest ||
                                "Pest"}
                            </span>

                          </div>

                          <strong>
                            {Number(
                              item.confidence || 0
                            ).toFixed(2)}
                            %
                          </strong>

                        </div>

                      )
                    )}

                  </div>

                </div>

              )}


              {/* =================================================
                  AI RESULT IMAGE
              ================================================= */}

              {getResultImage() && (

                <div className="result-image-section">

                  <h3>
                    AI Detection Image
                  </h3>

                  <img
                    src={getResultImage()}
                    alt="AI Pest Detection Result"
                    className="result-detection-image"
                  />

                </div>

              )}

            </div>

          )}

        </section>

      </main>


      {/* =================================================
          FOOTER
      ================================================= */}

      <footer className="pest-footer">

        <span>
          🌱 AI Smart Agriculture Platform
        </span>

        <span>
          AI Pest Detection • 2026
        </span>

      </footer>

    </div>
  );
}

export default Pest;