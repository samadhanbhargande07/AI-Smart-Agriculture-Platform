import React, { useState } from "react";
import { Link } from "react-router-dom";
import "../styles/profit-advisor.css";

import bg from "../assets/dashboard-bg.jpg";

import {
  FaLeaf,
  FaHome,
  FaSeedling,
  FaBug,
  FaCloudSun,
  FaFlask,
  FaChartLine,
  FaRobot,
  FaSignOutAlt,
  FaUserCircle,
  FaMoneyBillWave,
  FaCalculator,
  FaArrowLeft
} from "react-icons/fa";

function ProfitAdvisor() {

  // =====================================================
  // FORM DATA
  // =====================================================

  const [form, setForm] = useState({

    crop: "",
    area: "",
    yieldPerAcre: "",
    marketPrice: "",

    seedCost: "",
    fertilizerCost: "",
    pesticideCost: "",
    labourCost: "",
    irrigationCost: "",
    machineryCost: "",
    transportCost: "",
    otherCost: ""

  });


  // =====================================================
  // RESULT
  // =====================================================

  const [result, setResult] = useState(null);


  // =====================================================
  // USER
  // =====================================================

  const userName =
    localStorage.getItem("userName") ||
    "Farm Admin";


  // =====================================================
  // PROFILE PHOTO
  // =====================================================

  const profilePhoto =
    localStorage.getItem("profilePhoto") ||
    "";


  // =====================================================
  // INPUT CHANGE
  // =====================================================

  const handleChange = (e) => {

    setForm({

      ...form,

      [e.target.name]: e.target.value

    });

  };


  // =====================================================
  // CALCULATE PROFIT
  // =====================================================

  const calculateProfit = (e) => {

    e.preventDefault();


    const area =
      Number(form.area) || 0;

    const yieldPerAcre =
      Number(form.yieldPerAcre) || 0;

    const marketPrice =
      Number(form.marketPrice) || 0;


    // Total Production

    const totalProduction =
      area * yieldPerAcre;


    // Revenue

    const revenue =
      totalProduction * marketPrice;


    // Expenses

    const seed =
      Number(form.seedCost) || 0;

    const fertilizer =
      Number(form.fertilizerCost) || 0;

    const pesticide =
      Number(form.pesticideCost) || 0;

    const labour =
      Number(form.labourCost) || 0;

    const irrigation =
      Number(form.irrigationCost) || 0;

    const machinery =
      Number(form.machineryCost) || 0;

    const transport =
      Number(form.transportCost) || 0;

    const other =
      Number(form.otherCost) || 0;


    // Total Cost

    const totalCost =
      seed +
      fertilizer +
      pesticide +
      labour +
      irrigation +
      machinery +
      transport +
      other;


    // Profit

    const profit =
      revenue - totalCost;


    // Profit per Acre

    const profitPerAcre =
      area > 0
        ? profit / area
        : 0;


    // ROI

    const roi =
      totalCost > 0
        ? (profit / totalCost) * 100
        : 0;


    // Cost per Acre

    const costPerAcre =
      area > 0
        ? totalCost / area
        : 0;


    // =================================================
    // RISK
    // =================================================

    let risk = "Low";

    if (roi < 20) {

      risk = "High";

    }

    else if (roi < 50) {

      risk = "Medium";

    }


    // =================================================
    // AI ADVICE
    // =================================================

    let advice = "";

    if (profit <= 0) {

      advice =
        "⚠️ This crop may not be profitable with the entered costs and market price. Consider reducing input costs or comparing another crop.";

    }

    else if (roi >= 100) {

      advice =
        "🌱 Excellent profit potential. The expected return is high compared with the farming cost.";

    }

    else if (roi >= 50) {

      advice =
        "✅ Good profit potential. Continue monitoring market prices and input costs.";

    }

    else {

      advice =
        "💡 Profit is moderate. Compare this crop with other crops before making a final decision.";

    }


    setResult({

      crop:
        form.crop,

      totalProduction,

      revenue,

      totalCost,

      profit,

      profitPerAcre,

      roi,

      costPerAcre,

      risk,

      advice

    });

  };


  // =====================================================
  // RESET
  // =====================================================

  const resetForm = () => {

    setForm({

      crop: "",
      area: "",
      yieldPerAcre: "",
      marketPrice: "",

      seedCost: "",
      fertilizerCost: "",
      pesticideCost: "",
      labourCost: "",
      irrigationCost: "",
      machineryCost: "",
      transportCost: "",
      otherCost: ""

    });

    setResult(null);

  };


  // =====================================================
  // FORMAT MONEY
  // =====================================================

  const money = (value) => {

    return `₹${Number(value).toLocaleString("en-IN", {
      maximumFractionDigits: 2
    })}`;

  };


  // =====================================================
  // LOGOUT
  // =====================================================

  const logout = () => {

    localStorage.clear();

    window.location.href = "/";

  };


  return (

    <div
      className="profit-page"
      style={{
        backgroundImage: `url(${bg})`
      }}
    >

      <div className="profit-overlay">


        {/* =================================================
            SIDEBAR
        ================================================= */}

        <div className="profit-sidebar">


          {/* LOGO */}

          <div className="profit-logo">

            <FaLeaf />

            <div>

              <h2>
                AI SMART
              </h2>

              <h3>
                AGRICULTURE
              </h3>

              <p>
                PLATFORM
              </p>

            </div>

          </div>


          {/* MENU */}

          <ul>

            <li>

              <Link to="/dashboard">

                <FaHome />

                Dashboard

              </Link>

            </li>


            <li>

              <Link to="/crop">

                <FaSeedling />

                Crop Recommendation

              </Link>

            </li>


            <li>

              <Link to="/disease">

                <FaBug />

                Disease Detection

              </Link>

            </li>


            <li>

              <Link to="/weather">

                <FaCloudSun />

                Weather

              </Link>

            </li>


            <li>

              <Link to="/fertilizer">

                <FaFlask />

                Fertilizer Recommendation

              </Link>

            </li>


            <li>

              <Link to="/soil-analysis">

                <FaSeedling />

                Soil Analysis

              </Link>

            </li>


            <li>

              <Link to="/market">

                <FaChartLine />

                Market Price

              </Link>

            </li>


            <li className="active">

              <Link to="/profit-advisor">

                <FaMoneyBillWave />

                AI Farm Profit Advisor

              </Link>

            </li>


            <li>

              <Link to="/chatbot">

                <FaRobot />

                AI Chatbot

              </Link>

            </li>

          </ul>


          {/* LOGOUT */}

          <button
            className="profit-logout"
            onClick={logout}
          >

            <FaSignOutAlt />

            Logout

          </button>

        </div>



        {/* =================================================
            MAIN
        ================================================= */}

        <div className="profit-main">


          {/* =================================================
              TOPBAR
          ================================================= */}

          <div className="profit-topbar">


            <Link
              to="/dashboard"
              className="back-button"
            >

              <FaArrowLeft />

              Dashboard

            </Link>


            <Link
              to="/profile"
              className="profit-profile"
            >

              {profilePhoto ? (

                <img
                  src={profilePhoto}
                  alt="Profile"
                />

              ) : (

                <FaUserCircle />

              )}


              <div>

                <h4>
                  {userName}
                </h4>

                <p>
                  Administrator
                </p>

              </div>

            </Link>

          </div>



          {/* =================================================
              HEADER
          ================================================= */}

          <div className="profit-header">

            <FaMoneyBillWave />

            <div>

              <h1>
                AI Farm Profit Advisor
              </h1>

              <p>
                Calculate farming cost, expected income,
                profit and ROI
              </p>

            </div>

          </div>



          {/* =================================================
              CONTENT
          ================================================= */}

          <div className="profit-content">


            {/* =================================================
                INPUT CARD
            ================================================= */}

            <div className="profit-form-card">


              <h2>

                <FaCalculator />

                Farm & Crop Details

              </h2>


              <form onSubmit={calculateProfit}>


                {/* ================= CROP DETAILS ================= */}

                <div className="section-title">

                  🌱 Crop Details

                </div>


                <div className="form-grid">


                  <div className="field">

                    <label>
                      Crop Name
                    </label>

                    <input
                      type="text"
                      name="crop"
                      placeholder="e.g. Soybean"
                      value={form.crop}
                      onChange={handleChange}
                      required
                    />

                  </div>


                  <div className="field">

                    <label>
                      Farm Area (Acre)
                    </label>

                    <input
                      type="number"
                      name="area"
                      placeholder="e.g. 5"
                      min="0"
                      step="0.01"
                      value={form.area}
                      onChange={handleChange}
                      required
                    />

                  </div>


                  <div className="field">

                    <label>
                      Expected Yield (Quintal/Acre)
                    </label>

                    <input
                      type="number"
                      name="yieldPerAcre"
                      placeholder="e.g. 10"
                      min="0"
                      step="0.01"
                      value={form.yieldPerAcre}
                      onChange={handleChange}
                      required
                    />

                  </div>


                  <div className="field">

                    <label>
                      Expected Market Price (₹/Quintal)
                    </label>

                    <input
                      type="number"
                      name="marketPrice"
                      placeholder="e.g. 5000"
                      min="0"
                      step="0.01"
                      value={form.marketPrice}
                      onChange={handleChange}
                      required
                    />

                  </div>

                </div>



                {/* ================= EXPENSES ================= */}

                <div className="section-title">

                  💸 Farming Expenses

                </div>


                <div className="form-grid">


                  <div className="field">

                    <label>
                      🌱 Seed Cost (₹)
                    </label>

                    <input
                      type="number"
                      name="seedCost"
                      placeholder="Enter cost"
                      min="0"
                      value={form.seedCost}
                      onChange={handleChange}
                    />

                  </div>


                  <div className="field">

                    <label>
                      🧪 Fertilizer Cost (₹)
                    </label>

                    <input
                      type="number"
                      name="fertilizerCost"
                      placeholder="Enter cost"
                      min="0"
                      value={form.fertilizerCost}
                      onChange={handleChange}
                    />

                  </div>


                  <div className="field">

                    <label>
                      💊 Pesticide Cost (₹)
                    </label>

                    <input
                      type="number"
                      name="pesticideCost"
                      placeholder="Enter cost"
                      min="0"
                      value={form.pesticideCost}
                      onChange={handleChange}
                    />

                  </div>


                  <div className="field">

                    <label>
                      👷 Labour Cost (₹)
                    </label>

                    <input
                      type="number"
                      name="labourCost"
                      placeholder="Enter cost"
                      min="0"
                      value={form.labourCost}
                      onChange={handleChange}
                    />

                  </div>


                  <div className="field">

                    <label>
                      💧 Irrigation Cost (₹)
                    </label>

                    <input
                      type="number"
                      name="irrigationCost"
                      placeholder="Enter cost"
                      min="0"
                      value={form.irrigationCost}
                      onChange={handleChange}
                    />

                  </div>


                  <div className="field">

                    <label>
                      🚜 Machinery Cost (₹)
                    </label>

                    <input
                      type="number"
                      name="machineryCost"
                      placeholder="Enter cost"
                      min="0"
                      value={form.machineryCost}
                      onChange={handleChange}
                    />

                  </div>


                  <div className="field">

                    <label>
                      🚚 Transport Cost (₹)
                    </label>

                    <input
                      type="number"
                      name="transportCost"
                      placeholder="Enter cost"
                      min="0"
                      value={form.transportCost}
                      onChange={handleChange}
                    />

                  </div>


                  <div className="field">

                    <label>
                      📦 Other Expenses (₹)
                    </label>

                    <input
                      type="number"
                      name="otherCost"
                      placeholder="Enter cost"
                      min="0"
                      value={form.otherCost}
                      onChange={handleChange}
                    />

                  </div>

                </div>



                {/* ================= BUTTONS ================= */}

                <div className="form-buttons">

                  <button
                    type="submit"
                    className="calculate-btn"
                  >

                    <FaCalculator />

                    Calculate Profit

                  </button>


                  <button
                    type="button"
                    className="reset-btn"
                    onClick={resetForm}
                  >

                    Reset

                  </button>

                </div>

              </form>

            </div>



            {/* =================================================
                RESULT
            ================================================= */}

            {result && (

              <div className="result-section">


                <div className="result-title">

                  <h2>
                    📊 Profit Analysis
                  </h2>

                  <p>
                    Analysis for {result.crop}
                  </p>

                </div>


                {/* ================= RESULT CARDS ================= */}

                <div className="result-grid">


                  <div className="result-card">

                    <span>
                      🌾 Total Production
                    </span>

                    <strong>
                      {result.totalProduction.toFixed(2)}
                    </strong>

                    <small>
                      Quintal
                    </small>

                  </div>


                  <div className="result-card">

                    <span>
                      💰 Expected Revenue
                    </span>

                    <strong>
                      {money(result.revenue)}
                    </strong>

                    <small>
                      Total Income
                    </small>

                  </div>


                  <div className="result-card">

                    <span>
                      💸 Total Cost
                    </span>

                    <strong>
                      {money(result.totalCost)}
                    </strong>

                    <small>
                      Farming Expenses
                    </small>

                  </div>


                  <div className="result-card profit">

                    <span>
                      📈 Net Profit
                    </span>

                    <strong>
                      {money(result.profit)}
                    </strong>

                    <small>
                      Expected Profit
                    </small>

                  </div>


                  <div className="result-card">

                    <span>
                      🌱 Profit / Acre
                    </span>

                    <strong>
                      {money(result.profitPerAcre)}
                    </strong>

                    <small>
                      Per Acre
                    </small>

                  </div>


                  <div className="result-card">

                    <span>
                      📊 ROI
                    </span>

                    <strong>
                      {result.roi.toFixed(2)}%
                    </strong>

                    <small>
                      Return on Investment
                    </small>

                  </div>

                </div>



                {/* =================================================
                    SUMMARY
                ================================================= */}

                <div className="summary-card">

                  <h2>
                    🤖 AI Farm Advisor
                  </h2>


                  <div className="summary-grid">


                    <div>

                      <span>
                        Crop
                      </span>

                      <strong>
                        🌱 {result.crop}
                      </strong>

                    </div>


                    <div>

                      <span>
                        Cost / Acre
                      </span>

                      <strong>
                        {money(result.costPerAcre)}
                      </strong>

                    </div>


                    <div>

                      <span>
                        Risk Level
                      </span>

                      <strong>
                        {result.risk === "Low"
                          ? "🟢 Low"
                          : result.risk === "Medium"
                            ? "🟡 Medium"
                            : "🔴 High"}
                      </strong>

                    </div>

                  </div>


                  <div className="ai-advice">

                    <FaRobot />

                    <p>
                      {result.advice}
                    </p>

                  </div>

                </div>



                {/* =================================================
                    FORMULAS
                ================================================= */}

                <div className="formula-card">

                  <h2>
                    📐 Calculation Summary
                  </h2>

                  <p>
                    <b>Total Revenue</b> =
                    Total Production × Market Price
                  </p>

                  <p>
                    <b>Net Profit</b> =
                    Revenue − Total Farming Cost
                  </p>

                  <p>
                    <b>Profit per Acre</b> =
                    Net Profit ÷ Farm Area
                  </p>

                  <p>
                    <b>ROI</b> =
                    (Net Profit ÷ Total Cost) × 100
                  </p>

                </div>


              </div>

            )}

          </div>



          {/* =================================================
              FOOTER
          ================================================= */}

          <div className="profit-footer">

            © 2026 AI Smart Agriculture Platform

          </div>


        </div>

      </div>

    </div>

  );

}

export default ProfitAdvisor;