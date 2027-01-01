import React, { useState } from "react";
import axios from "axios";
import "../styles/disease.css";

import bg from "../assets/disease-bg.jpg";

import {
  FaUpload,
  FaLeaf,
  FaCheckCircle,
  FaArrowLeft,
} from "react-icons/fa";

import { Link } from "react-router-dom";

function Disease() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // =====================================================
  // SELECT IMAGE
  // =====================================================

  const handleImage = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    // Check image type
    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      alert("Please select JPG, JPEG, PNG or WEBP image.");
      return;
    }

    // Check size - 20 MB
    if (file.size > 20 * 1024 * 1024) {
      alert("Image size must be less than 20 MB.");
      return;
    }

    setImage(file);
    setPreview(URL.createObjectURL(file));
    setResult(null);
  };

  // =====================================================
  // DETECT DISEASE
  // =====================================================

  const detectDisease = async (e) => {
    e.preventDefault();

    if (!image) {
      alert("Please Select Leaf Image");
      return;
    }

    const formData = new FormData();

    formData.append("file", image);

    setLoading(true);
    setResult(null);

    try {
      console.log("================================");
      console.log("🌱 Sending image for detection");
      console.log("File:", image.name);
      console.log("Type:", image.type);
      console.log("Size:", image.size);
      console.log("================================");

      const res = await axios.post(
        "http://127.0.0.1:8000/api/disease",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          timeout: 120000,
        }
      );

      console.log("================================");
      console.log("✅ Disease Response");
      console.log(res.data);
      console.log("================================");

      setResult(res.data);
    } catch (err) {
      console.log("================================");
      console.log("❌ Disease Error");
      console.log(err);
      console.log("================================");

      // =================================================
      // BACKEND ERROR
      // =================================================

      if (err.response) {
        console.log(
          "Backend Status:",
          err.response.status
        );

        console.log(
          "Backend Response:",
          err.response.data
        );

        const backendMessage =
          err.response.data?.detail ||
          err.response.data?.message ||
          "Disease prediction failed.";

        setResult({
          success: false,
          message: backendMessage,
        });

      } else if (err.request) {

        setResult({
          success: false,
          message:
            "Backend server is not responding. Please start FastAPI server.",
        });

      } else {

        setResult({
          success: false,
          message:
            "Unable to send image to backend.",
        });
      }

    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // DISPLAY ARRAY SAFELY
  // =====================================================

  const renderList = (items, emptyText) => {
    if (!items) {
      return <p>{emptyText}</p>;
    }

    if (!Array.isArray(items)) {
      return <p>{String(items)}</p>;
    }

    if (items.length === 0) {
      return <p>{emptyText}</p>;
    }

    return (
      <ul>
        {items.map((item, index) => (
          <li key={index}>
            {typeof item === "object"
              ? JSON.stringify(item)
              : item}
          </li>
        ))}
      </ul>
    );
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div
      className="disease-page"
      style={{
        backgroundImage: `url(${bg})`,
      }}
    >
      <div className="disease-overlay">

        <div className="disease-card">

          {/* =================================================
              BACK BUTTON
          ================================================= */}

          <div className="top-row">

            <Link
              to="/dashboard"
              className="back-btn"
            >
              <FaArrowLeft />

              <span>
                Dashboard
              </span>
            </Link>

          </div>


          {/* =================================================
              TITLE
          ================================================= */}

          <div className="page-header">

            <FaLeaf className="header-icon" />

            <h1>
              AI Disease Detection
            </h1>

            <p>
              Upload a plant leaf image and detect
              possible diseases using AI.
            </p>

          </div>


          {/* =================================================
              FORM
          ================================================= */}

          <form onSubmit={detectDisease}>

            {/* =================================================
                UPLOAD
            ================================================= */}

            <label className="upload-box">

              <FaUpload className="upload-icon" />

              <h3>
                Upload Leaf Image
              </h3>

              <p>
                Click here to select a plant leaf image
              </p>

              <span className="upload-format">
                JPG, JPEG, PNG or WEBP
              </span>

              <input
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={handleImage}
                hidden
              />

            </label>


            {/* =================================================
                IMAGE PREVIEW
            ================================================= */}

            {preview && (

              <div className="preview-box">

                <h3>
                  🌿 Selected Leaf
                </h3>

                <img
                  src={preview}
                  alt="Leaf Preview"
                  className="preview-image"
                />

                <p>
                  {image?.name}
                </p>

              </div>

            )}


            {/* =================================================
                DETECT BUTTON
            ================================================= */}

            <button
              type="submit"
              className="detect-btn"
              disabled={loading}
            >

              {loading ? (
                <>
                  ⏳ Detecting Disease...
                </>
              ) : (
                <>
                  🔍 Detect Disease
                </>
              )}

            </button>

          </form>


          {/* =================================================
              SUCCESS RESULT
          ================================================= */}

          {result && result.success && (

            <div className="result-box">

              <h2>
                🌿 Disease Detection Result
              </h2>


              {/* =================================================
                  MAIN RESULT
              ================================================= */}

              <div className="result-main">

                <FaLeaf className="result-leaf" />

                <div>

                  <span>
                    Detection Result
                  </span>

                  <h3>

                    {result.status === "Healthy"
                      ? "Healthy Plant"
                      : result.status === "Unknown"
                      ? "Unknown"
                      : "Disease Detected"}

                  </h3>

                </div>

              </div>


              {/* =================================================
                  PLANT
              ================================================= */}

              <div className="result-section">

                <h3>
                  🌱 Plant
                </h3>

                <p>
                  {result.plant || "Unknown"}
                </p>

              </div>


              {/* =================================================
                  DISEASE
              ================================================= */}

              <div className="result-section">

                <h3>
                  🦠 Disease
                </h3>

                <p>
                  {result.disease || "Unknown"}
                </p>

              </div>


              {/* =================================================
                  STATUS
              ================================================= */}

              <div className="result-section">

                <h3>
                  📊 Status
                </h3>

                <p>
                  {result.status || "Unknown"}
                </p>

              </div>


              {/* =================================================
                  CONFIDENCE
              ================================================= */}

              <div className="confidence-box">

                <span>
                  AI Confidence
                </span>

                <strong>
                  {result.confidence ?? 0}%
                </strong>

              </div>


              <hr />


              {/* =================================================
                  CAUSE
              ================================================= */}

              <div className="result-section">

                <h3>
                  🔬 Cause
                </h3>

                <p>
                  {result.ai_result?.cause ||
                    "Cause information is not available."}
                </p>

              </div>


              {/* =================================================
                  SYMPTOMS
              ================================================= */}

              <div className="result-section">

                <h3>
                  🩺 Symptoms
                </h3>

                {renderList(
                  result.ai_result?.symptoms,
                  "No symptom information available."
                )}

              </div>


              {/* =================================================
                  TREATMENT
              ================================================= */}

              <div className="result-section">

                <h3>
                  🧴 Treatment
                </h3>

                {renderList(
                  result.ai_result?.treatment,
                  "Treatment information is not available."
                )}

              </div>


              {/* =================================================
                  MEDICINE
              ================================================= */}

              <div className="result-section">

                <h3>
                  💊 Recommended Medicine
                </h3>

                {renderList(
                  result.ai_result?.medicine,
                  "Medicine information is not available."
                )}

              </div>


              {/* =================================================
                  FERTILIZER
              ================================================= */}

              <div className="result-section">

                <h3>
                  🧪 Recommended Fertilizer
                </h3>

                <p>
                  {result.ai_result?.fertilizer ||
                    "Fertilizer information is not available."}
                </p>

              </div>


              {/* =================================================
                  PREVENTION
              ================================================= */}

              <div className="result-section">

                <h3>
                  🛡 Prevention
                </h3>

                {result.ai_result?.prevention?.length > 0 ? (

                  <ul>

                    {result.ai_result.prevention.map(
                      (item, index) => (

                        <li key={index}>

                          <FaCheckCircle className="check-icon" />

                          <span>
                            {item}
                          </span>

                        </li>

                      )
                    )}

                  </ul>

                ) : (

                  <p>
                    Prevention information is not available.
                  </p>

                )}

              </div>


              {/* =================================================
                  FARMER ADVICE
              ================================================= */}

              <div className="result-section farmer-advice">

                <h3>
                  🚜 Farmer Advice
                </h3>

                <p>
                  {result.ai_result?.farmer_advice ||
                    "Farmer advice is not available."}
                </p>

              </div>

            </div>

          )}


          {/* =================================================
              ERROR RESULT
          ================================================= */}

          {result && !result.success && (

            <div className="error-box">

              ❌{" "}

              {result.message ||
                "Disease detection failed."}

            </div>

          )}


          {/* =================================================
              FOOTER
          ================================================= */}

          <div className="disease-footer">

            © 2026 AI Smart Agriculture Platform

          </div>

        </div>

      </div>

    </div>
  );
}

export default Disease;