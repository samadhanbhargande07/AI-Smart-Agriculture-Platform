import React, { useState } from "react";
import axios from "axios";
import "../styles/fertilizer.css";

import bg from "../assets/fertilizer-bg.jpg";

import {
  FaArrowLeft,
  FaFlask,
  FaLeaf,
  FaSeedling,
  FaCheckCircle
} from "react-icons/fa";

import { Link } from "react-router-dom";

function Fertilizer() {

  const [form, setForm] = useState({
    crop: "",
    nitrogen: "",
    phosphorus: "",
    potassium: "",
    soil_type: ""
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // ==========================
  // INPUT CHANGE
  // ==========================

  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value
    });

  };

  // ==========================
  // GET RECOMMENDATION
  // ==========================

  const getRecommendation = async (e) => {

    e.preventDefault();

    if (
      !form.crop ||
      !form.nitrogen ||
      !form.phosphorus ||
      !form.potassium ||
      !form.soil_type
    ) {

      alert("Please fill all fields");

      return;

    }

    setLoading(true);
    setResult(null);

    try {

      const res = await axios.post(
        "http://127.0.0.1:8000/api/fertilizer",
        {
          crop: form.crop,
          nitrogen: Number(form.nitrogen),
          phosphorus: Number(form.phosphorus),
          potassium: Number(form.potassium),
          soil_type: form.soil_type
        }
      );

      console.log("Fertilizer Response:", res.data);

      if (res.data.success) {

        setResult(res.data.result);

      } else {

        alert(res.data.message || "Recommendation failed");

      }

    } catch (error) {

      console.error("Fertilizer Error:", error);

      alert("Unable to get fertilizer recommendation");

    } finally {

      setLoading(false);

    }

  };

  return (

    <div
      className="fertilizer-page"
      style={{
        backgroundImage: `url(${bg})`
      }}
    >

      <div className="fertilizer-overlay">

        <div className="fertilizer-container">

          {/* ==========================
              CARD
          ========================== */}

          <div className="fertilizer-card">

            {/* BACK BUTTON */}

            <div className="top-row">

              <Link
                to="/dashboard"
                className="back-btn"
              >

                <FaArrowLeft />

                <span>Dashboard</span>

              </Link>

            </div>

            {/* ==========================
                HEADER
            ========================== */}

            <div className="fertilizer-header">

              <FaFlask className="fertilizer-icon" />

              <h1>
                AI Fertilizer Recommendation
              </h1>

              <p>
                Get smart fertilizer recommendations based on
                your crop and soil nutrients.
              </p>

            </div>

            {/* ==========================
                FORM
            ========================== */}

            <form onSubmit={getRecommendation}>

              {/* CROP */}

              <div className="form-group">

                <label>
                  <FaSeedling />
                  Crop Name
                </label>

                <input
                  type="text"
                  name="crop"
                  placeholder="Example: Rice"
                  value={form.crop}
                  onChange={handleChange}
                />

              </div>

              {/* NITROGEN */}

              <div className="form-group">

                <label>
                  <FaLeaf />
                  Nitrogen (N)
                </label>

                <input
                  type="number"
                  name="nitrogen"
                  placeholder="Enter Nitrogen value"
                  value={form.nitrogen}
                  onChange={handleChange}
                />

              </div>

              {/* PHOSPHORUS */}

              <div className="form-group">

                <label>
                  Phosphorus (P)
                </label>

                <input
                  type="number"
                  name="phosphorus"
                  placeholder="Enter Phosphorus value"
                  value={form.phosphorus}
                  onChange={handleChange}
                />

              </div>

              {/* POTASSIUM */}

              <div className="form-group">

                <label>
                  Potassium (K)
                </label>

                <input
                  type="number"
                  name="potassium"
                  placeholder="Enter Potassium value"
                  value={form.potassium}
                  onChange={handleChange}
                />

              </div>

              {/* SOIL */}

              <div className="form-group">

                <label>
                  🌱 Soil Type
                </label>

                <select
                  name="soil_type"
                  value={form.soil_type}
                  onChange={handleChange}
                >

                  <option value="">
                    Select Soil Type
                  </option>

                  <option value="Clay">
                    Clay
                  </option>

                  <option value="Sandy">
                    Sandy
                  </option>

                  <option value="Loamy">
                    Loamy
                  </option>

                  <option value="Black Soil">
                    Black Soil
                  </option>

                  <option value="Red Soil">
                    Red Soil
                  </option>

                  <option value="Alluvial">
                    Alluvial
                  </option>

                </select>

              </div>

              {/* BUTTON */}

              <button
                type="submit"
                className="fertilizer-btn"
                disabled={loading}
              >

                {loading
                  ? "🤖 AI Analyzing..."
                  : "🧪 Get Fertilizer Recommendation"
                }

              </button>

            </form>

            {/* ==========================
                RESULT
            ========================== */}

            {result && (

              <div className="fertilizer-result">

                <h2>
                  🌱 AI Fertilizer Recommendation
                </h2>

                {/* FERTILIZER */}

                <div className="result-item">

                  <h3>
                    🧪 Recommended Fertilizer
                  </h3>

                  <p>
                    {result.fertilizer}
                  </p>

                </div>

                {/* QUANTITY */}

                <div className="result-item">

                  <h3>
                    ⚖️ Recommended Quantity
                  </h3>

                  <p>
                    {result.quantity}
                  </p>

                </div>

                {/* ORGANIC OPTION */}

                <div className="result-item">

                  <h3>
                    🌿 Organic Option
                  </h3>

                  <p>
                    {result.organic_option}
                  </p>

                </div>

                {/* APPLICATION */}

                <div className="result-item">

                  <h3>
                    🚜 Application Method
                  </h3>

                  <p>
                    {result.application_method}
                  </p>

                </div>

                {/* TIME */}

                <div className="result-item">

                  <h3>
                    🕒 Best Time
                  </h3>

                  <p>
                    {result.best_time}
                  </p>

                </div>

                {/* BENEFITS */}

                <div className="result-item">

                  <h3>
                    ✅ Benefits
                  </h3>

                  <p>
                    {result.benefits}
                  </p>

                </div>

                {/* ADVICE */}

                <div className="result-item farmer-advice">

                  <h3>
                    <FaCheckCircle />
                    Farmer Advice
                  </h3>

                  <p>
                    {result.farmer_advice}
                  </p>

                </div>

              </div>

            )}

            {/* FOOTER */}

            <div className="fertilizer-footer">

              © 2026 AI Smart Agriculture Platform

            </div>

          </div>

        </div>

      </div>

    </div>

  );

}

export default Fertilizer;