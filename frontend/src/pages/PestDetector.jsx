import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import {
  FaBug,
  FaCloudUploadAlt,
  FaImage,
  FaSearch,
  FaCheckCircle,
  FaTimesCircle,
  FaTrash,
  FaArrowLeft,
  FaExclamationTriangle,
  FaShieldAlt
} from "react-icons/fa";

import "../styles/pest.css";

const API_URL = "http://127.0.0.1:8000";

function PestDetector() {
  const navigate = useNavigate();

  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [resultImage, setResultImage] = useState("");

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // =====================================================
  // SELECT IMAGE
  // =====================================================

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setError("");
    setResult(null);
    setResultImage("");

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid JPG, JPEG or PNG image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      return;
    }

    setSelectedFile(file);

    const imageURL = URL.createObjectURL(file);
    setPreview(imageURL);
  };

  // =====================================================
  // RESULT IMAGE URL
  // =====================================================

  const getResultImageURL = (image) => {
    if (!image) return "";

    if (typeof image !== "string") {
      return "";
    }

    // Already base64 data URL
    if (
      image.startsWith("data:image/jpeg") ||
      image.startsWith("data:image/jpg") ||
      image.startsWith("data:image/png") ||
      image.startsWith("data:image/webp")
    ) {
      return image;
    }

    // HTTP URL
    if (
      image.startsWith("http://") ||
      image.startsWith("https://")
    ) {
      return image;
    }

    // Base64 without prefix
    if (
      image.startsWith("/9j/") ||
      image.startsWith("iVBOR") ||
      image.startsWith("UklGR")
    ) {
      return `data:image/jpeg;base64,${image}`;
    }

    // Backend path
    if (image.startsWith("/")) {
      return `${API_URL}${image}`;
    }

    return image;
  };

  // =====================================================
  // DETECT PEST
  // =====================================================

  const detectPest = async () => {
    if (!selectedFile) {
      setError("Please select a crop image first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);
    setResultImage("");

    try {
      const formData = new FormData();

      formData.append("file", selectedFile);

      const response = await axios.post(
        `${API_URL}/api/pest/detect`,
        formData
      );

      console.log(
        "Pest Detection Response:",
        response.data
      );

      if (!response.data.success) {
        throw new Error(
          response.data.detail ||
            "Pest detection failed."
        );
      }

      // =================================================
      // DETECTION LIST
      // =================================================

      const detectionList =
        Array.isArray(response.data.detections)
          ? response.data.detections
          : [];

      // =================================================
      // SAVE RESULT
      // =================================================

      setResult({
        pest:
          response.data.pest ||
          "Unknown Pest",

        confidence:
          Number(response.data.confidence) || 0,

        detections:
          detectionList,

        total:
          response.data.total_detections ??
          detectionList.length,

        severity:
          response.data.severity ||
          "Moderate",

        damage:
          response.data.damage ||
          "The detected pest may cause damage to the crop.",

        prevention:
          response.data.prevention ||
          "Regularly monitor the crop and follow suitable pest-management practices."
      });

      // =================================================
      // RESULT IMAGE
      // =================================================

      if (response.data.image) {
        const finalImageURL =
          getResultImageURL(response.data.image);

        console.log(
          "Result Image:",
          finalImageURL.substring(0, 80)
        );

        setResultImage(finalImageURL);
      }
    } catch (err) {
      console.error(
        "Pest Detection Error:",
        err
      );

      if (err.response) {
        setError(
          err.response.data?.detail ||
            "Pest detection failed."
        );
      } else if (err.request) {
        setError(
          "Backend server is not running. Please start FastAPI."
        );
      } else {
        setError(
          err.message ||
            "Something went wrong."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // CLEAR IMAGE
  // =====================================================

  const clearImage = () => {
    setSelectedFile(null);
    setPreview("");
    setResult(null);
    setResultImage("");
    setError("");

    const input =
      document.getElementById(
        "pest-image-input"
      );

    if (input) {
      input.value = "";
    }
  };

  // =====================================================
  // BACK
  // =====================================================

  const goBack = () => {
    navigate("/dashboard");
  };

  // =====================================================
  // CONFIDENCE
  // =====================================================

  const confidence =
    Number(result?.confidence) || 0;

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="pest-page">

      {/* ================= HEADER ================= */}

      <header className="pest-header">

        <button
          className="pest-back-btn"
          onClick={goBack}
        >
          <FaArrowLeft />
          Dashboard
        </button>

        <div className="pest-title">

          <div className="pest-title-icon">
            <FaBug />
          </div>

          <div>
            <span>AI AGRICULTURE</span>

            <h1>Pest Detector</h1>

            <p>
              Detect agricultural pests from crop
              images using AI.
            </p>
          </div>

        </div>

      </header>

      {/* ================= MAIN ================= */}

      <main className="pest-main">

        {/* ================= LEFT ================= */}

        <section className="pest-upload-card">

          <div className="card-top">

            <div className="card-icon">
              <FaCloudUploadAlt />
            </div>

            <div>
              <h2>Upload Crop Image</h2>

              <p>
                Select a clear image of your crop.
              </p>
            </div>

          </div>

          {/* ================= UPLOAD AREA ================= */}

          {!preview ? (

            <label
              htmlFor="pest-image-input"
              className="pest-upload-area"
            >

              <div className="upload-big-icon">
                <FaImage />
              </div>

              <h3>
                Select Crop Image
              </h3>

              <p>
                Click here to choose an image
              </p>

              <span>
                JPG, JPEG, PNG • Maximum 5 MB
              </span>

              <div className="choose-image-btn">
                <FaCloudUploadAlt />
                Choose Image
              </div>

            </label>

          ) : (

            <div className="selected-image-box">

              <img
                src={preview}
                alt="Selected crop"
                className="selected-image"
              />

              <div className="selected-info">

                <div className="selected-file-info">

                  <FaCheckCircle />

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
                  type="button"
                  className="remove-image-btn"
                  onClick={clearImage}
                >
                  <FaTrash />
                  Remove
                </button>

              </div>

            </div>

          )}

          {/* ================= INPUT ================= */}

          <input
            id="pest-image-input"
            type="file"
            accept="image/png,image/jpeg,image/jpg"
            onChange={handleFileChange}
            hidden
          />

          {/* ================= ERROR ================= */}

          {error && (

            <div className="pest-error">

              <FaTimesCircle />

              <span>
                {error}
              </span>

            </div>

          )}

          {/* ================= BUTTON ================= */}

          <button
            type="button"
            className="detect-pest-btn"
            onClick={detectPest}
            disabled={
              !selectedFile ||
              loading
            }
          >

            {loading ? (

              <>
                <span className="pest-spinner"></span>
                Detecting Pest...
              </>

            ) : (

              <>
                <FaSearch />
                Detect Pest
              </>

            )}

          </button>

          {/* ================= PROCESS ================= */}

          <div className="pest-process">

            <div
              className={`process-step ${
                selectedFile
                  ? "active"
                  : ""
              }`}
            >
              <div>1</div>
              <span>Upload</span>
            </div>

            <div className="process-line"></div>

            <div
              className={`process-step ${
                loading || result
                  ? "active"
                  : ""
              }`}
            >
              <div>2</div>
              <span>AI Analysis</span>
            </div>

            <div className="process-line"></div>

            <div
              className={`process-step ${
                result
                  ? "active"
                  : ""
              }`}
            >
              <div>3</div>
              <span>Result</span>
            </div>

          </div>

        </section>

        {/* ================= RIGHT ================= */}

        <section className="pest-result-card">

          <div className="result-header">

            <div className="result-header-icon">
              <FaBug />
            </div>

            <div>
              <h2>
                Detection Result
              </h2>

              <p>
                AI analysis will appear here
              </p>
            </div>

          </div>

          {/* ================= EMPTY ================= */}

          {!result && !loading && (

            <div className="result-empty">

              <div className="empty-result-icon">
                <FaBug />
              </div>

              <h3>
                No Detection Yet
              </h3>

              <p>
                Upload a crop image and click
                <strong> Detect Pest </strong>
                to start AI analysis.
              </p>

              <div className="result-points">

                <div>
                  <FaCheckCircle />
                  AI-powered detection
                </div>

                <div>
                  <FaCheckCircle />
                  Confidence score
                </div>

                <div>
                  <FaCheckCircle />
                  Multiple pest detection
                </div>

                <div>
                  <FaCheckCircle />
                  Damage analysis
                </div>

              </div>

            </div>

          )}

          {/* ================= LOADING ================= */}

          {loading && (

            <div className="result-loading">

              <div className="loading-bug">
                <FaBug />
              </div>

              <h3>
                Analyzing Image...
              </h3>

              <p>
                AI is checking the crop image for pests.
              </p>

              <div className="loading-bar">
                <div></div>
              </div>

            </div>

          )}

          {/* ================= RESULT ================= */}

          {result && !loading && (

            <div className="result-body">

              {/* STATUS */}

              <div className="result-success">

                <FaCheckCircle />

                <div>
                  <span>
                    DETECTION STATUS
                  </span>

                  <strong>
                    {result.pest
                      ? "Pest Detected"
                      : "No Pest Detected"}
                  </strong>
                </div>

                <b>
                  AI RESULT
                </b>

              </div>

              {/* PEST NAME */}

              <div className="pest-name-result">

                <span>
                  DETECTED PEST
                </span>

                <h2>
                  {result.pest}
                </h2>

                <p>
                  Agricultural pest identified
                  from the uploaded image.
                </p>

              </div>

              {/* CONFIDENCE */}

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
                        Math.max(
                          confidence,
                          0
                        ),
                        100
                      )}%`
                    }}
                  ></div>

                </div>

                <div className="confidence-labels">
                  <span>Low</span>
                  <span>AI Confidence</span>
                  <span>High</span>
                </div>

              </div>

              {/* STATS */}

              <div className="pest-stats">

                <div>
                  <span>Pest</span>

                  <strong>
                    {result.pest}
                  </strong>
                </div>

                <div>
                  <span>Confidence</span>

                  <strong>
                    {confidence.toFixed(2)}%
                  </strong>
                </div>

                <div>
                  <span>Objects</span>

                  <strong>
                    {result.total}
                  </strong>
                </div>

              </div>

              {/* SEVERITY */}

              <div className="severity-box">

                <div className="severity-icon">
                  <FaExclamationTriangle />
                </div>

                <div>
                  <span>
                    INFESTATION SEVERITY
                  </span>

                  <strong>
                    {result.severity}
                  </strong>
                </div>

              </div>

              {/* DAMAGE + PREVENTION */}

              <div className="solution-grid">

                <div className="solution-card damage-card">

                  <div className="solution-icon">
                    <FaExclamationTriangle />
                  </div>

                  <div>
                    <h3>
                      Possible Damage
                    </h3>

                    <p>
                      {result.damage}
                    </p>
                  </div>

                </div>

                <div className="solution-card prevention-card">

                  <div className="solution-icon">
                    <FaShieldAlt />
                  </div>

                  <div>
                    <h3>
                      Prevention Advice
                    </h3>

                    <p>
                      {result.prevention}
                    </p>
                  </div>

                </div>

              </div>

              {/* DETECTED OBJECTS */}

              {result.detections.length > 0 && (

                <div className="detections-section">

                  <h3>
                    Detected Objects
                  </h3>

                  <div className="detections-list">

                    {result.detections.map(
                      (item, index) => {

                        const pestName =
                          item.pest ||
                          item.name ||
                          item.class_name ||
                          item.class ||
                          "Pest";

                        const itemConfidence =
                          Number(
                            item.confidence ||
                            item.score ||
                            0
                          );

                        return (

                          <div
                            className="detection-row"
                            key={index}
                          >

                            <div>
                              <FaBug />

                              <span>
                                {pestName}
                              </span>
                            </div>

                            <strong>
                              {itemConfidence.toFixed(2)}%
                            </strong>

                          </div>

                        );
                      }
                    )}

                  </div>

                </div>

              )}

              {/* AI IMAGE */}

              {resultImage && (

                <div className="result-image-section">

                  <h3>
                    AI Detection Image
                  </h3>

                  <img
                    src={resultImage}
                    alt="AI pest detection result"
                    className="result-detection-image"
                    onError={(e) => {

                      console.error(
                        "AI Detection Image failed"
                      );

                      e.currentTarget.style.display =
                        "none";

                      setError(
                        "AI detection image could not be displayed."
                      );

                    }}
                  />

                </div>

              )}

            </div>

          )}

        </section>

      </main>

      {/* ================= FOOTER ================= */}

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

export default PestDetector;