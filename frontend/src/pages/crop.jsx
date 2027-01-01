import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../styles/crop.css";

function Crop() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    N: "",
    P: "",
    K: "",
    temperature: "",
    humidity: "",
    ph: "",
    rainfall: "",
  });

  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  // ===============================
  // HANDLE INPUT
  // ===============================

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setResult("");
  };

  // ===============================
  // PREDICT CROP
  // ===============================

  const predictCrop = async (e) => {
    e.preventDefault();

    setLoading(true);
    setResult("");

    try {
      const data = {
        N: Number(formData.N),
        P: Number(formData.P),
        K: Number(formData.K),
        temperature: Number(formData.temperature),
        humidity: Number(formData.humidity),
        ph: Number(formData.ph),
        rainfall: Number(formData.rainfall),
      };

      const res = await axios.post(
        "http://127.0.0.1:8000/api/crop/predict",
        data
      );

      console.log("Crop Response:", res.data);

      if (res.data.success) {
        setResult(res.data.recommended_crop);
      } else {
        alert("Crop prediction failed.");
      }
    } catch (error) {
      console.error("Crop Prediction Error:", error);

      if (error.response) {
        alert(
          error.response.data.detail ||
          "Crop prediction failed."
        );
      } else {
        alert("Backend server is not running.");
      }
    } finally {
      setLoading(false);
    }
  };

  // ===============================
  // CLEAR FORM
  // ===============================

  const clearForm = () => {
    setFormData({
      N: "",
      P: "",
      K: "",
      temperature: "",
      humidity: "",
      ph: "",
      rainfall: "",
    });

    setResult("");
  };

  return (
    <div className="crop-page">

      {/* Dark overlay */}
      <div className="crop-overlay">

        {/* Main Card */}
        <div className="crop-box">

          {/* ================= HEADER ================= */}

          <button
            type="button"
            className="back-btn"
            onClick={() => navigate("/dashboard")}
          >
            ← Dashboard
          </button>

          <div className="crop-heading">
            <span className="crop-icon">🌾</span>

            <h1>AI Crop Recommendation</h1>
          </div>

          <p className="crop-subtitle">
            Enter Soil & Weather Details
          </p>

          {/* ================= FORM ================= */}

          <form onSubmit={predictCrop}>

            <div className="input-grid">

              {/* Nitrogen */}
              <div className="input-group">
                <label>Nitrogen (N)</label>

                <input
                  type="number"
                  name="N"
                  placeholder="Enter nitrogen value"
                  value={formData.N}
                  onChange={handleChange}
                  min="0"
                  required
                />
              </div>

              {/* Phosphorus */}
              <div className="input-group">
                <label>Phosphorus (P)</label>

                <input
                  type="number"
                  name="P"
                  placeholder="Enter phosphorus value"
                  value={formData.P}
                  onChange={handleChange}
                  min="0"
                  required
                />
              </div>

              {/* Potassium */}
              <div className="input-group">
                <label>Potassium (K)</label>

                <input
                  type="number"
                  name="K"
                  placeholder="Enter potassium value"
                  value={formData.K}
                  onChange={handleChange}
                  min="0"
                  required
                />
              </div>

              {/* Temperature */}
              <div className="input-group">
                <label>Temperature (°C)</label>

                <input
                  type="number"
                  step="0.01"
                  name="temperature"
                  placeholder="Enter temperature"
                  value={formData.temperature}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Humidity */}
              <div className="input-group">
                <label>Humidity (%)</label>

                <input
                  type="number"
                  step="0.01"
                  name="humidity"
                  placeholder="Enter humidity"
                  value={formData.humidity}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Soil pH */}
              <div className="input-group">
                <label>Soil pH</label>

                <input
                  type="number"
                  step="0.01"
                  name="ph"
                  placeholder="Enter soil pH"
                  value={formData.ph}
                  onChange={handleChange}
                  min="0"
                  max="14"
                  required
                />
              </div>

              {/* Rainfall */}
              <div className="input-group rainfall-input">
                <label>Rainfall (mm)</label>

                <input
                  type="number"
                  step="0.01"
                  name="rainfall"
                  placeholder="Enter rainfall"
                  value={formData.rainfall}
                  onChange={handleChange}
                  min="0"
                  required
                />
              </div>

            </div>

            {/* ================= BUTTONS ================= */}

            <div className="crop-buttons">

              <button
                type="submit"
                className="predict-btn"
                disabled={loading}
              >
                {loading
                  ? "🔄 Predicting..."
                  : "🌱 Predict Crop"}
              </button>

              <button
                type="button"
                className="clear-btn"
                onClick={clearForm}
              >
                🗑 Clear
              </button>

            </div>

          </form>

          {/* ================= RESULT ================= */}

          {result && !loading && (
            <div className="result">

              <h2>
                ✅ Recommended Crop
              </h2>

              <div className="crop-result-name">
                {result}
              </div>

              <p>
                🌱 This crop is recommended based on
                the entered soil and weather conditions.
              </p>

            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default Crop;