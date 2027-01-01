import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import "../styles/crop.css";
import cropBg from "../assets/crop-bg.jpg";

function CropRecommendation() {
  const navigate = useNavigate();

  // =====================================================
  // FORM STATES
  // =====================================================

  const [N, setN] = useState("");
  const [P, setP] = useState("");
  const [K, setK] = useState("");

  const [temperature, setTemperature] = useState("");
  const [humidity, setHumidity] = useState("");
  const [ph, setPh] = useState("");
  const [rainfall, setRainfall] = useState("");

  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  // =====================================================
  // VALIDATION
  // =====================================================

  const validateForm = () => {
    if (N === "") {
      toast.warning("Please enter Nitrogen value.");
      return false;
    }

    if (P === "") {
      toast.warning("Please enter Phosphorus value.");
      return false;
    }

    if (K === "") {
      toast.warning("Please enter Potassium value.");
      return false;
    }

    if (temperature === "") {
      toast.warning("Please enter temperature.");
      return false;
    }

    if (humidity === "") {
      toast.warning("Please enter humidity.");
      return false;
    }

    if (ph === "") {
      toast.warning("Please enter soil pH.");
      return false;
    }

    if (rainfall === "") {
      toast.warning("Please enter rainfall.");
      return false;
    }

    return true;
  };

  // =====================================================
  // PREDICT CROP
  // =====================================================

  const predictCrop = async (e) => {
    if (e) {
      e.preventDefault();
    }

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setResult("");

    try {
      const res = await axios.post(
        "http://127.0.0.1:8000/api/crop/predict",
        {
          N: Number(N),
          P: Number(P),
          K: Number(K),

          temperature: Number(temperature),
          humidity: Number(humidity),

          ph: Number(ph),
          rainfall: Number(rainfall),
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
          timeout: 15000,
        }
      );

      console.log("Crop API Response:", res.data);

      if (res.data.success) {
        setResult(res.data.recommended_crop);

        toast.success("🌱 Crop recommendation generated!");
      } else {
        toast.error(
          res.data.message || "Crop prediction failed."
        );
      }
    } catch (err) {
      console.error("Crop Prediction Error:", err);

      if (err.response) {
        console.log(
          "Backend Error:",
          err.response.data
        );

        toast.error(
          err.response.data.detail ||
          err.response.data.message ||
          "Prediction Failed"
        );
      } else {
        toast.error(
          "Backend server connection failed."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // CLEAR FORM
  // =====================================================

  const clearForm = () => {
    setN("");
    setP("");
    setK("");

    setTemperature("");
    setHumidity("");
    setPh("");
    setRainfall("");

    setResult("");

    toast.info("Form cleared.");
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div
      className="crop-page"
      style={{
        backgroundImage: `
          linear-gradient(
            rgba(0, 25, 12, 0.55),
            rgba(0, 25, 12, 0.75)
          ),
          url(${cropBg})
        `,
      }}
    >

      <div className="crop-container">

        {/* =================================================
            HEADER
        ================================================= */}

        <header className="crop-header">

          <button
            type="button"
            className="crop-nav-btn"
            onClick={() => navigate("/dashboard")}
          >
            ← Dashboard
          </button>

          <div className="crop-title">

            <h1>
              🌾 Crop Recommendation
            </h1>

            <p>
              AI-Powered Smart Crop Selection
            </p>

          </div>

          <button
            type="button"
            className="crop-nav-btn"
            onClick={clearForm}
          >
            Clear
          </button>

        </header>

        {/* =================================================
            CONTENT
        ================================================= */}

        <main className="crop-content">

          <div className="crop-box">

            <div className="crop-heading">

              <h2>
                🌱 Find the Best Crop
              </h2>

              <p>
                Enter your soil and environmental
                conditions to get the most suitable
                crop recommendation.
              </p>

            </div>

            {/* =================================================
                FORM
            ================================================= */}

            <form
              className="crop-form"
              onSubmit={predictCrop}
            >

              {/* N */}

              <div className="crop-input-group">

                <label>
                  Nitrogen (N)
                </label>

                <input
                  type="number"
                  placeholder="Example: 80"
                  value={N}
                  onChange={(e) =>
                    setN(e.target.value)
                  }
                  min="0"
                  step="0.1"
                />

              </div>

              {/* P */}

              <div className="crop-input-group">

                <label>
                  Phosphorus (P)
                </label>

                <input
                  type="number"
                  placeholder="Example: 40"
                  value={P}
                  onChange={(e) =>
                    setP(e.target.value)
                  }
                  min="0"
                  step="0.1"
                />

              </div>

              {/* K */}

              <div className="crop-input-group">

                <label>
                  Potassium (K)
                </label>

                <input
                  type="number"
                  placeholder="Example: 60"
                  value={K}
                  onChange={(e) =>
                    setK(e.target.value)
                  }
                  min="0"
                  step="0.1"
                />

              </div>

              {/* Temperature */}

              <div className="crop-input-group">

                <label>
                  Temperature (°C)
                </label>

                <input
                  type="number"
                  placeholder="Example: 28"
                  value={temperature}
                  onChange={(e) =>
                    setTemperature(e.target.value)
                  }
                  step="0.1"
                />

              </div>

              {/* Humidity */}

              <div className="crop-input-group">

                <label>
                  Humidity (%)
                </label>

                <input
                  type="number"
                  placeholder="Example: 70"
                  value={humidity}
                  onChange={(e) =>
                    setHumidity(e.target.value)
                  }
                  min="0"
                  max="100"
                  step="0.1"
                />

              </div>

              {/* pH */}

              <div className="crop-input-group">

                <label>
                  Soil pH
                </label>

                <input
                  type="number"
                  placeholder="Example: 6.5"
                  value={ph}
                  onChange={(e) =>
                    setPh(e.target.value)
                  }
                  min="0"
                  max="14"
                  step="0.1"
                />

              </div>

              {/* Rainfall */}

              <div className="crop-input-group">

                <label>
                  Rainfall (mm)
                </label>

                <input
                  type="number"
                  placeholder="Example: 120"
                  value={rainfall}
                  onChange={(e) =>
                    setRainfall(e.target.value)
                  }
                  min="0"
                  step="0.1"
                />

              </div>

              {/* =================================================
                  BUTTON
              ================================================= */}

              <button
                type="submit"
                className="predict-btn"
                disabled={loading}
              >

                {loading
                  ? "🔄 Predicting Crop..."
                  : "🌱 Predict Best Crop"}

              </button>

            </form>

          </div>

          {/* =================================================
              LOADING
          ================================================= */}

          {loading && (

            <div className="crop-loading">

              🌱 AI is analyzing soil and
              environmental conditions...

            </div>

          )}

          {/* =================================================
              RESULT
          ================================================= */}

          {result && !loading && (

            <div className="crop-result">

              <div className="result-icon">
                🌾
              </div>

              <div className="result-content">

                <p>
                  AI Recommended Crop
                </p>

                <h2>
                  {result}
                </h2>

                <span>
                  This crop is recommended based
                  on your soil and environmental
                  conditions.
                </span>

              </div>

            </div>

          )}

        </main>

        {/* =================================================
            FOOTER
        ================================================= */}

        <footer className="crop-footer">

          <p>
            🌱 AI Smart Agriculture Platform
          </p>

          <span>
            Intelligent Crop Recommendation System
          </span>

        </footer>

      </div>

    </div>
  );
}

export default CropRecommendation;