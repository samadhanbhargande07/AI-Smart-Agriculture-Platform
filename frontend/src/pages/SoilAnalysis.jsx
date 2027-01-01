import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

import "../styles/SoilAnalysis.css";
import soilBg from "../assets/SoilAnalysis-bg.jpg";

function SoilAnalysis() {
  const navigate = useNavigate();

  // =====================================================
  // FORM DATA
  // =====================================================

  const [formData, setFormData] = useState({
    nitrogen: "",
    phosphorus: "",
    potassium: "",
    ph: "",
    moisture: "",
    temperature: "",
    crop: "",
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // =====================================================
  // HANDLE INPUT
  // =====================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =====================================================
  // VALIDATION
  // =====================================================

  const validateForm = () => {
    if (formData.nitrogen === "") {
      toast.warning("Please enter Nitrogen value.");
      return false;
    }

    if (formData.phosphorus === "") {
      toast.warning("Please enter Phosphorus value.");
      return false;
    }

    if (formData.potassium === "") {
      toast.warning("Please enter Potassium value.");
      return false;
    }

    if (formData.ph === "") {
      toast.warning("Please enter soil pH.");
      return false;
    }

    if (formData.moisture === "") {
      toast.warning("Please enter soil moisture.");
      return false;
    }

    if (formData.temperature === "") {
      toast.warning("Please enter temperature.");
      return false;
    }

    if (!formData.crop.trim()) {
      toast.warning("Please enter crop name.");
      return false;
    }

    return true;
  };

  // =====================================================
  // LOCAL SOIL ANALYSIS
  // =====================================================

  const performLocalAnalysis = () => {
    const nitrogen = Number(formData.nitrogen);
    const phosphorus = Number(formData.phosphorus);
    const potassium = Number(formData.potassium);
    const ph = Number(formData.ph);
    const moisture = Number(formData.moisture);
    const temperature = Number(formData.temperature);
    const crop = formData.crop.trim();

    let status = "Good";
    let recommendation =
      "Your soil condition looks suitable. Continue regular monitoring.";

    let phStatus = "Suitable";
    let nitrogenStatus = "Good";
    let phosphorusStatus = "Good";
    let potassiumStatus = "Good";

    // -----------------------------------------------------
    // pH
    // -----------------------------------------------------

    if (ph < 5.5) {
      status = "Acidic Soil";
      phStatus = "Acidic";

      recommendation =
        "The soil is acidic. Consider suitable lime application and monitor soil pH regularly.";
    } else if (ph > 8) {
      status = "Alkaline Soil";
      phStatus = "Alkaline";

      recommendation =
        "The soil is alkaline. Add suitable organic matter and follow recommended soil amendments.";
    } else {
      phStatus = "Suitable";
    }

    // -----------------------------------------------------
    // NITROGEN
    // -----------------------------------------------------

    if (nitrogen < 40) {
      nitrogenStatus = "Low";

      if (status === "Good") {
        status = "Nitrogen Deficient";
      }

      recommendation +=
        " Nitrogen appears low; consider a suitable nitrogen fertilizer.";
    } else if (nitrogen > 150) {
      nitrogenStatus = "High";
    }

    // -----------------------------------------------------
    // PHOSPHORUS
    // -----------------------------------------------------

    if (phosphorus < 20) {
      phosphorusStatus = "Low";

      if (status === "Good") {
        status = "Phosphorus Deficient";
      }

      recommendation +=
        " Phosphorus appears low; consider a suitable phosphorus fertilizer.";
    } else if (phosphorus > 100) {
      phosphorusStatus = "High";
    }

    // -----------------------------------------------------
    // POTASSIUM
    // -----------------------------------------------------

    if (potassium < 30) {
      potassiumStatus = "Low";

      if (status === "Good") {
        status = "Potassium Deficient";
      }

      recommendation +=
        " Potassium appears low; consider a suitable potassium fertilizer.";
    } else if (potassium > 200) {
      potassiumStatus = "High";
    }

    // -----------------------------------------------------
    // MOISTURE
    // -----------------------------------------------------

    if (moisture < 30) {
      status = "Low Moisture";

      recommendation +=
        " Soil moisture is low. Irrigation may be required depending on the crop and weather.";
    }

    // -----------------------------------------------------
    // CROP
    // -----------------------------------------------------

    let cropAdvice =
      `For ${crop}, maintain balanced nutrients, suitable moisture and regular soil monitoring.`;

    if (crop.toLowerCase().includes("tomato")) {
      cropAdvice =
        "Tomato generally requires balanced NPK, good drainage and consistent soil moisture.";
    } else if (crop.toLowerCase().includes("wheat")) {
      cropAdvice =
        "Wheat requires balanced nitrogen, phosphorus and potassium with suitable soil moisture.";
    } else if (crop.toLowerCase().includes("rice")) {
      cropAdvice =
        "Rice requires adequate moisture and balanced nutrients throughout crop growth.";
    } else if (crop.toLowerCase().includes("maize")) {
      cropAdvice =
        "Maize benefits from adequate nitrogen, phosphorus, potassium and sufficient moisture.";
    } else if (crop.toLowerCase().includes("cotton")) {
      cropAdvice =
        "Cotton requires balanced nutrients, suitable pH and good soil moisture management.";
    } else if (crop.toLowerCase().includes("mango")) {
      cropAdvice =
        "Mango benefits from well-drained soil, organic matter and balanced nutrients.";
    }

    return {
      status,
      crop,

      nitrogen: `${nitrogen} ppm`,
      phosphorus: `${phosphorus} ppm`,
      potassium: `${potassium} ppm`,

      ph,
      moisture: `${moisture}%`,
      temperature: `${temperature}°C`,

      ph_status: phStatus,
      nitrogen_status: nitrogenStatus,
      phosphorus_status: phosphorusStatus,
      potassium_status: potassiumStatus,

      recommendation,

      crop_advice: cropAdvice,

      fertilizer_recommendation:
        nitrogenStatus === "Low" ||
        phosphorusStatus === "Low" ||
        potassiumStatus === "Low"
          ? "Use a balanced fertilizer according to the soil test and crop requirement."
          : "No major nutrient deficiency detected from the entered values.",

      organic_solution:
        "Add well-decomposed compost or farmyard manure to improve soil structure and organic matter.",

      improvement_tips: [
        "Monitor soil moisture regularly.",
        "Maintain suitable soil pH.",
        "Use fertilizer according to soil test results.",
        "Add organic matter regularly.",
        "Monitor crop health for disease or pest symptoms.",
      ],

      farmer_advice:
        `The entered soil values for ${crop} should be monitored regularly. Follow crop-specific fertilizer and irrigation recommendations.`,
    };
  };

  // =====================================================
  // ANALYZE SOIL
  // =====================================================

  const handleAnalyze = async (e) => {
    if (e) {
      e.preventDefault();
    }

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setResult(null);

    const data = {
      soil_type: "General Agricultural Soil",

      nitrogen: Number(formData.nitrogen),

      phosphorus: Number(formData.phosphorus),

      potassium: Number(formData.potassium),

      ph: Number(formData.ph),

      moisture: Number(formData.moisture),

      temperature: Number(formData.temperature),

      crop: formData.crop.trim(),
    };

    try {
      // =================================================
      // GROQ / FASTAPI BACKEND
      // =================================================

      const response = await axios.post(
        "http://127.0.0.1:8000/api/soil",
        data,
        {
          headers: {
            "Content-Type": "application/json",
          },

          timeout: 30000,
        }
      );

      console.log("Soil Analysis Response:", response.data);

      // -------------------------------------------------
      // Backend response
      // -------------------------------------------------

      let aiResult = response.data?.result;

      if (!aiResult) {
        aiResult = response.data;
      }

      // -------------------------------------------------
      // Convert AI result to frontend format
      // -------------------------------------------------

      const finalResult = {
        status:
          aiResult?.soil_condition ||
          aiResult?.status ||
          "Analysis Completed",

        crop:
          aiResult?.crop ||
          formData.crop.trim(),

        nitrogen:
          aiResult?.nitrogen ||
          `${formData.nitrogen} ppm`,

        phosphorus:
          aiResult?.phosphorus ||
          `${formData.phosphorus} ppm`,

        potassium:
          aiResult?.potassium ||
          `${formData.potassium} ppm`,

        ph:
          aiResult?.ph ||
          aiResult?.ph_status ||
          formData.ph,

        moisture:
          aiResult?.moisture ||
          `${formData.moisture}%`,

        temperature:
          aiResult?.temperature ||
          `${formData.temperature}°C`,

        ph_status:
          aiResult?.ph_status ||
          "",

        nitrogen_status:
          aiResult?.nitrogen_status ||
          "",

        phosphorus_status:
          aiResult?.phosphorus_status ||
          "",

        potassium_status:
          aiResult?.potassium_status ||
          "",

        recommendation:
          aiResult?.recommendation ||
          aiResult?.farmer_advice ||
          "Continue regular soil monitoring.",

        fertilizer_recommendation:
          aiResult?.fertilizer_recommendation ||
          "",

        organic_solution:
          aiResult?.organic_solution ||
          "",

        improvement_tips:
          Array.isArray(aiResult?.improvement_tips)
            ? aiResult.improvement_tips
            : [],

        suitable_crops:
          Array.isArray(aiResult?.suitable_crops)
            ? aiResult.suitable_crops
            : [],

        nutrient_deficiency:
          aiResult?.nutrient_deficiency ||
          "",
      };

      setResult(finalResult);

      toast.success("🌱 AI soil analysis completed!");
    } catch (error) {
      // =================================================
      // BACKEND ERROR
      // =================================================

      console.error("Soil API Error:", error);

      // =================================================
      // LOCAL FALLBACK
      // =================================================

      const localResult = performLocalAnalysis();

      setResult(localResult);

      if (error.response) {
        console.log(
          "Backend Error:",
          error.response.data
        );

        toast.warning(
          "AI server response failed. Showing local soil analysis."
        );
      } else {
        toast.info(
          "AI backend unavailable. Showing local soil analysis."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // ENTER KEY
  // =====================================================

  const handleCropKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();

      handleAnalyze(e);
    }
  };

  // =====================================================
  // CLEAR
  // =====================================================

  const handleClear = () => {
    setFormData({
      nitrogen: "",
      phosphorus: "",
      potassium: "",
      ph: "",
      moisture: "",
      temperature: "",
      crop: "",
    });

    setResult(null);

    toast.info("Soil analysis form cleared.");
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div
      className="soil-page"
      style={{
        backgroundImage: `
          linear-gradient(
            rgba(0, 25, 12, 0.55),
            rgba(0, 25, 12, 0.72)
          ),
          url(${soilBg})
        `,
      }}
    >
      <div className="soil-container">

        {/* =================================================
            HEADER
        ================================================= */}

        <header className="soil-header">

          <button
            className="soil-back-btn"
            type="button"
            onClick={() => navigate("/dashboard")}
          >
            ← Dashboard
          </button>

          <div className="soil-title">

            <h1>
              🌱 Soil Analysis
            </h1>

            <p>
              AI-Powered Smart Soil Health Analysis
            </p>

          </div>

          <button
            className="soil-back-btn"
            type="button"
            onClick={handleClear}
          >
            Clear
          </button>

        </header>

        {/* =================================================
            CONTENT
        ================================================= */}

        <main className="soil-content">

          {/* =================================================
              INPUT CARD
          ================================================= */}

          <div className="soil-card">

            <h2>
              🧪 Analyze Your Soil
            </h2>

            <p className="soil-card-description">
              Enter your soil parameters and crop name
              to analyze soil health and get smart
              agricultural recommendations.
            </p>

            {/* =================================================
                FORM
            ================================================= */}

            <form
              className="soil-form"
              onSubmit={handleAnalyze}
            >

              {/* NITROGEN */}

              <div className="soil-form-group">

                <label htmlFor="nitrogen">
                  Nitrogen (N) ppm
                </label>

                <input
                  id="nitrogen"
                  type="number"
                  name="nitrogen"
                  placeholder="Example: 80"
                  value={formData.nitrogen}
                  onChange={handleChange}
                  min="0"
                  step="0.1"
                  autoComplete="off"
                />

              </div>

              {/* PHOSPHORUS */}

              <div className="soil-form-group">

                <label htmlFor="phosphorus">
                  Phosphorus (P) ppm
                </label>

                <input
                  id="phosphorus"
                  type="number"
                  name="phosphorus"
                  placeholder="Example: 40"
                  value={formData.phosphorus}
                  onChange={handleChange}
                  min="0"
                  step="0.1"
                  autoComplete="off"
                />

              </div>

              {/* POTASSIUM */}

              <div className="soil-form-group">

                <label htmlFor="potassium">
                  Potassium (K) ppm
                </label>

                <input
                  id="potassium"
                  type="number"
                  name="potassium"
                  placeholder="Example: 60"
                  value={formData.potassium}
                  onChange={handleChange}
                  min="0"
                  step="0.1"
                  autoComplete="off"
                />

              </div>

              {/* PH */}

              <div className="soil-form-group">

                <label htmlFor="ph">
                  Soil pH
                </label>

                <input
                  id="ph"
                  type="number"
                  step="0.1"
                  name="ph"
                  placeholder="Example: 6.5"
                  value={formData.ph}
                  onChange={handleChange}
                  min="0"
                  max="14"
                  autoComplete="off"
                />

              </div>

              {/* MOISTURE */}

              <div className="soil-form-group">

                <label htmlFor="moisture">
                  Soil Moisture (%)
                </label>

                <input
                  id="moisture"
                  type="number"
                  name="moisture"
                  placeholder="Example: 55"
                  value={formData.moisture}
                  onChange={handleChange}
                  min="0"
                  max="100"
                  step="0.1"
                  autoComplete="off"
                />

              </div>

              {/* TEMPERATURE */}

              <div className="soil-form-group">

                <label htmlFor="temperature">
                  Temperature (°C)
                </label>

                <input
                  id="temperature"
                  type="number"
                  step="0.1"
                  name="temperature"
                  placeholder="Example: 28"
                  value={formData.temperature}
                  onChange={handleChange}
                  autoComplete="off"
                />

              </div>

              {/* =================================================
                  CROP NAME
              ================================================= */}

              <div className="soil-form-group">

                <label htmlFor="crop">
                  🌱 Crop Name
                </label>

                <input
                  id="crop"
                  type="text"
                  name="crop"
                  placeholder="Enter crop name e.g. Tomato"
                  value={formData.crop}
                  onChange={handleChange}
                  onKeyDown={handleCropKeyDown}
                  autoComplete="new-password"
                  spellCheck="false"
                />

              </div>

              {/* =================================================
                  ANALYZE BUTTON
              ================================================= */}

              <button
                type="submit"
                className="soil-analyze-btn"
                disabled={loading}
              >
                {loading
                  ? "🔄 Analyzing Soil..."
                  : "🔬 Analyze Soil"}
              </button>

            </form>

          </div>

          {/* =================================================
              LOADING
          ================================================= */}

          {loading && (
            <div className="soil-loading">
              🌱 AI is analyzing your soil...
              <br />
              Please wait...
            </div>
          )}

          {/* =================================================
              RESULT
          ================================================= */}

          {result && !loading && (

            <div className="soil-result">

              <h2>
                🌿 Soil Analysis Result
              </h2>

              {/* =================================================
                  RESULT GRID
              ================================================= */}

              <div className="soil-result-grid">

                {/* STATUS */}

                <div className="soil-result-box">

                  <span className="label">
                    Soil Status
                  </span>

                  <span className="value">
                    {result.status || "Good"}
                  </span>

                </div>

                {/* CROP */}

                <div className="soil-result-box">

                  <span className="label">
                    Crop
                  </span>

                  <span className="value">
                    {result.crop || formData.crop}
                  </span>

                </div>

                {/* NITROGEN */}

                <div className="soil-result-box">

                  <span className="label">
                    Nitrogen
                  </span>

                  <span className="value">
                    {result.nitrogen ||
                      `${formData.nitrogen} ppm`}
                  </span>

                </div>

                {/* PHOSPHORUS */}

                <div className="soil-result-box">

                  <span className="label">
                    Phosphorus
                  </span>

                  <span className="value">
                    {result.phosphorus ||
                      `${formData.phosphorus} ppm`}
                  </span>

                </div>

                {/* POTASSIUM */}

                <div className="soil-result-box">

                  <span className="label">
                    Potassium
                  </span>

                  <span className="value">
                    {result.potassium ||
                      `${formData.potassium} ppm`}
                  </span>

                </div>

                {/* PH */}

                <div className="soil-result-box">

                  <span className="label">
                    pH Level
                  </span>

                  <span className="value">
                    {result.ph || formData.ph}
                  </span>

                </div>

                {/* MOISTURE */}

                <div className="soil-result-box">

                  <span className="label">
                    Moisture
                  </span>

                  <span className="value">
                    {result.moisture ||
                      `${formData.moisture}%`}
                  </span>

                </div>

                {/* TEMPERATURE */}

                <div className="soil-result-box">

                  <span className="label">
                    Temperature
                  </span>

                  <span className="value">
                    {result.temperature ||
                      `${formData.temperature}°C`}
                  </span>

                </div>

              </div>

              {/* =================================================
                  NUTRIENT STATUS
              ================================================= */}

              {(result.ph_status ||
                result.nitrogen_status ||
                result.phosphorus_status ||
                result.potassium_status) && (

                <div className="soil-info-box">

                  <h3>
                    🧪 Nutrient Status
                  </h3>

                  {result.ph_status && (
                    <p>
                      <b>pH:</b>{" "}
                      {result.ph_status}
                    </p>
                  )}

                  {result.nitrogen_status && (
                    <p>
                      <b>Nitrogen:</b>{" "}
                      {result.nitrogen_status}
                    </p>
                  )}

                  {result.phosphorus_status && (
                    <p>
                      <b>Phosphorus:</b>{" "}
                      {result.phosphorus_status}
                    </p>
                  )}

                  {result.potassium_status && (
                    <p>
                      <b>Potassium:</b>{" "}
                      {result.potassium_status}
                    </p>
                  )}

                </div>
              )}

              {/* =================================================
                  SUITABLE CROPS
              ================================================= */}

              {result.suitable_crops &&
                result.suitable_crops.length > 0 && (

                <div className="soil-info-box">

                  <h3>
                    🌾 Suitable Crops
                  </h3>

                  <ul>
                    {result.suitable_crops.map(
                      (crop, index) => (
                        <li key={index}>
                          {crop}
                        </li>
                      )
                    )}
                  </ul>

                </div>
              )}

              {/* =================================================
                  NUTRIENT DEFICIENCY
              ================================================= */}

              {result.nutrient_deficiency && (

                <div className="soil-info-box">

                  <h3>
                    ⚠️ Nutrient Deficiency
                  </h3>

                  <p>
                    {result.nutrient_deficiency}
                  </p>

                </div>
              )}

              {/* =================================================
                  FERTILIZER
              ================================================= */}

              {result.fertilizer_recommendation && (

                <div className="soil-info-box">

                  <h3>
                    🧪 Fertilizer Recommendation
                  </h3>

                  <p>
                    {result.fertilizer_recommendation}
                  </p>

                </div>
              )}

              {/* =================================================
                  ORGANIC SOLUTION
              ================================================= */}

              {result.organic_solution && (

                <div className="soil-info-box">

                  <h3>
                    🌿 Organic Solution
                  </h3>

                  <p>
                    {result.organic_solution}
                  </p>

                </div>
              )}

              {/* =================================================
                  IMPROVEMENT TIPS
              ================================================= */}

              {result.improvement_tips &&
                result.improvement_tips.length > 0 && (

                <div className="soil-info-box">

                  <h3>
                    💡 Soil Improvement Tips
                  </h3>

                  <ul>
                    {result.improvement_tips.map(
                      (tip, index) => (
                        <li key={index}>
                          {tip}
                        </li>
                      )
                    )}
                  </ul>

                </div>
              )}

              {/* =================================================
                  AI RECOMMENDATION
              ================================================= */}

              <div className="soil-recommendation">

                <h3>
                  🤖 AI Recommendation
                </h3>

                <p>
                  {result.recommendation ||
                    "Continue regular soil monitoring and maintain proper irrigation and fertilization."}
                </p>

              </div>

            </div>
          )}

        </main>

        {/* =================================================
            FOOTER
        ================================================= */}

        <footer className="soil-footer">

          <p>
            🌱 AI Smart Agriculture Platform
          </p>

          <span>
            AI-Powered Soil Health Analysis
          </span>

        </footer>

      </div>
    </div>
  );
}

export default SoilAnalysis;