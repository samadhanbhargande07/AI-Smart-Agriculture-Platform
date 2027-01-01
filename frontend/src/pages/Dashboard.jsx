import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  FaHome,
  FaSeedling,
  FaBug,
  FaCloudSun,
  FaFlask,
  FaChartLine,
  FaRobot,
  FaUser,
  FaSignOutAlt,
  FaBars,
  FaTimes,
  FaLeaf,
  FaTint,
  FaMoneyBillWave,
} from "react-icons/fa";

import "../styles/dashboard.css";
import bg from "../assets/dashboard-bg.jpg";

function Dashboard() {
  const navigate = useNavigate();

  // =====================================================
  // SIDEBAR
  // =====================================================

  const [sidebarOpen, setSidebarOpen] = useState(true);

  // =====================================================
  // USER DATA
  // =====================================================

  const [userName, setUserName] = useState(
    localStorage.getItem("userName") || "Farmer"
  );

  const [userEmail, setUserEmail] = useState(
    localStorage.getItem("userEmail") || ""
  );

  // =====================================================
  // PROFILE PHOTO
  // =====================================================

  const [profilePhoto, setProfilePhoto] = useState(
    localStorage.getItem("profilePhoto") || ""
  );

  // =====================================================
  // UPDATE PROFILE DATA
  // =====================================================

  useEffect(() => {
    const updateProfile = () => {
      setUserName(
        localStorage.getItem("userName") || "Farmer"
      );

      setUserEmail(
        localStorage.getItem("userEmail") || ""
      );

      setProfilePhoto(
        localStorage.getItem("profilePhoto") || ""
      );
    };

    window.addEventListener(
      "profileUpdated",
      updateProfile
    );

    window.addEventListener(
      "profilePhotoUpdated",
      updateProfile
    );

    return () => {
      window.removeEventListener(
        "profileUpdated",
        updateProfile
      );

      window.removeEventListener(
        "profilePhotoUpdated",
        updateProfile
      );
    };
  }, []);

  // =====================================================
  // LOGOUT
  // =====================================================

  const logout = () => {
    const confirmLogout = window.confirm(
      "Do you want to logout?"
    );

    if (!confirmLogout) {
      return;
    }

    localStorage.removeItem("userName");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userPhone");
    localStorage.removeItem("userAddress");

    navigate("/");
  };

  // =====================================================
  // MOBILE SIDEBAR
  // =====================================================

  const openPage = () => {
    if (window.innerWidth <= 768) {
      setSidebarOpen(false);
    }
  };

  // =====================================================
  // PROFILE IMAGE
  // =====================================================

  const defaultProfile =
    "https://i.pravatar.cc/150";

  return (
    <div
      className="dashboard-page"
      style={{
        backgroundImage: `url(${bg})`,
      }}
    >
      <div className="dashboard-overlay">

        {/* =================================================
            SIDEBAR
        ================================================= */}

        <aside
          className={
            sidebarOpen
              ? "dashboard-sidebar open"
              : "dashboard-sidebar"
          }
        >

          {/* LOGO */}

          <div className="sidebar-logo">

            <div className="logo-circle">
              🌱
            </div>

            <div>
              <h2>AI Smart</h2>
              <span>Agriculture</span>
            </div>

          </div>


          {/* USER */}

          <div className="sidebar-user">

            <div className="sidebar-photo">

              <img
                src={
                  profilePhoto ||
                  defaultProfile
                }
                alt="Profile"
              />

            </div>

            <div className="sidebar-user-info">

              <strong>
                {userName}
              </strong>

              <small>
                {userEmail}
              </small>

            </div>

          </div>


          {/* =================================================
              MENU
          ================================================= */}

          <nav className="dashboard-menu">

            {/* DASHBOARD */}

            <Link
              to="/dashboard"
              className="active"
              onClick={openPage}
            >
              <FaHome />

              <span>
                Dashboard
              </span>
            </Link>


            {/* CROP */}

            <Link
              to="/crop"
              onClick={openPage}
            >
              <FaSeedling />

              <span>
                Crop Recommendation
              </span>
            </Link>


            {/* DISEASE */}

            <Link
              to="/disease"
              onClick={openPage}
            >
              <FaLeaf />

              <span>
                Disease Detection
              </span>
            </Link>


            {/* PEST */}

            <Link
              to="/pest"
              onClick={openPage}
            >
              <FaBug />

              <span>
                Pest Detector
              </span>
            </Link>


            {/* WEATHER */}

            <Link
              to="/weather"
              onClick={openPage}
            >
              <FaCloudSun />

              <span>
                Weather
              </span>
            </Link>


            {/* FERTILIZER */}

            <Link
              to="/fertilizer"
              onClick={openPage}
            >
              <FaFlask />

              <span>
                Fertilizer Recommendation
              </span>
            </Link>


            {/* SOIL */}

            <Link
              to="/soil-analysis"
              onClick={openPage}
            >
              <FaTint />

              <span>
                Soil Analysis
              </span>
            </Link>


            {/* MARKET */}

            <Link
              to="/market"
              onClick={openPage}
            >
              <FaChartLine />

              <span>
                Market
              </span>
            </Link>


            {/* =================================================
                PROFIT ADVISOR
            ================================================= */}

            <Link
              to="/profit-advisor"
              onClick={openPage}
            >
              <FaMoneyBillWave />

              <span>
                AI Farm Profit Advisor
              </span>
            </Link>


            {/* CHATBOT */}

            <Link
              to="/chatbot"
              onClick={openPage}
            >
              <FaRobot />

              <span>
                AI Agriculture Chatbot
              </span>
            </Link>


            {/* PROFILE */}

            <Link
              to="/profile"
              onClick={openPage}
            >
              <FaUser />

              <span>
                Profile
              </span>
            </Link>

          </nav>


          {/* LOGOUT */}

          <button
            type="button"
            className="logout-btn"
            onClick={logout}
          >
            <FaSignOutAlt />

            <span>
              Logout
            </span>
          </button>

        </aside>


        {/* =================================================
            MAIN CONTENT
        ================================================= */}

        <main
          className={
            sidebarOpen
              ? "dashboard-main sidebar-visible"
              : "dashboard-main"
          }
        >

          {/* =================================================
              TOP BAR
          ================================================= */}

          <header className="dashboard-topbar">

            <button
              type="button"
              className="menu-toggle"
              onClick={() =>
                setSidebarOpen(
                  !sidebarOpen
                )
              }
            >
              {sidebarOpen ? (
                <FaTimes />
              ) : (
                <FaBars />
              )}
            </button>


            <div className="topbar-title">

              <h1>
                🌾 AI Smart Agriculture Dashboard
              </h1>

              <p>
                Welcome back, {userName} 👋
              </p>

            </div>


            {/* TOP PROFILE */}

            <Link
              to="/profile"
              className="top-profile"
            >

              <img
                src={
                  profilePhoto ||
                  defaultProfile
                }
                alt="Profile"
              />

              <div>

                <strong>
                  {userName}
                </strong>

                <small>
                  Farmer
                </small>

              </div>

            </Link>

          </header>


          {/* =================================================
              WELCOME CARD
          ================================================= */}

          <section className="welcome-card">

            <div>

              <span className="welcome-label">
                SMART FARMING
              </span>

              <h2>
                Grow Smarter with AI 🌱
              </h2>

              <p>
                Use AI-powered tools to monitor
                your crops, soil, weather and
                agricultural conditions.
              </p>

            </div>

            <div className="welcome-icon">
              🌾
            </div>

          </section>


          {/* =================================================
              QUICK ACTIONS
          ================================================= */}

          <section className="dashboard-section">

            <div className="section-heading">

              <div>

                <h2>
                  Quick Actions
                </h2>

                <p>
                  Select an agriculture tool
                </p>

              </div>

            </div>


            <div className="feature-grid">

              {/* CROP */}

              <Link
                to="/crop"
                className="feature-card"
              >

                <div className="feature-icon crop-icon">
                  <FaSeedling />
                </div>

                <h3>
                  Crop Recommendation
                </h3>

                <p>
                  Find the most suitable crop
                  based on soil and weather.
                </p>

                <span>
                  Open →
                </span>

              </Link>


              {/* DISEASE */}

              <Link
                to="/disease"
                className="feature-card"
              >

                <div className="feature-icon disease-icon">
                  <FaLeaf />
                </div>

                <h3>
                  Disease Detection
                </h3>

                <p>
                  Detect possible crop diseases
                  using AI image analysis.
                </p>

                <span>
                  Open →
                </span>

              </Link>


              {/* PEST */}

              <Link
                to="/pest"
                className="feature-card pest-feature"
              >

                <div className="feature-icon pest-icon">
                  <FaBug />
                </div>

                <h3>
                  AI Pest Detector
                </h3>

                <p>
                  Upload a crop image and detect
                  agricultural pests using AI.
                </p>

                <span>
                  Detect Pest →
                </span>

              </Link>


              {/* WEATHER */}

              <Link
                to="/weather"
                className="feature-card"
              >

                <div className="feature-icon weather-icon">
                  <FaCloudSun />
                </div>

                <h3>
                  Weather Forecast
                </h3>

                <p>
                  Check current weather
                  conditions by city.
                </p>

                <span>
                  Check Weather →
                </span>

              </Link>


              {/* FERTILIZER */}

              <Link
                to="/fertilizer"
                className="feature-card"
              >

                <div className="feature-icon fertilizer-icon">
                  <FaFlask />
                </div>

                <h3>
                  Fertilizer Recommendation
                </h3>

                <p>
                  Get fertilizer suggestions
                  based on crop requirements.
                </p>

                <span>
                  Open →
                </span>

              </Link>


              {/* SOIL */}

              <Link
                to="/soil-analysis"
                className="feature-card"
              >

                <div className="feature-icon soil-icon">
                  <FaTint />
                </div>

                <h3>
                  Soil Analysis
                </h3>

                <p>
                  Analyze soil parameters and
                  understand soil conditions.
                </p>

                <span>
                  Analyze →
                </span>

              </Link>


              {/* MARKET */}

              <Link
                to="/market"
                className="feature-card"
              >

                <div className="feature-icon market-icon">
                  <FaChartLine />
                </div>

                <h3>
                  Market Prices
                </h3>

                <p>
                  Explore agricultural market
                  prices and trends.
                </p>

                <span>
                  View Market →
                </span>

              </Link>


              {/* =================================================
                  PROFIT ADVISOR
              ================================================= */}

              <Link
                to="/profit-advisor"
                className="feature-card profit-feature"
              >

                <div className="feature-icon profit-icon">
                  <FaMoneyBillWave />
                </div>

                <h3>
                  AI Farm Profit Advisor
                </h3>

                <p>
                  Calculate farming cost,
                  expected income, profit and ROI.
                </p>

                <span>
                  Calculate Profit →
                </span>

              </Link>


              {/* CHATBOT */}

              <Link
                to="/chatbot"
                className="feature-card"
              >

                <div className="feature-icon chatbot-icon">
                  <FaRobot />
                </div>

                <h3>
                  AI Agriculture Chatbot
                </h3>

                <p>
                  Ask AI your farming-related
                  questions.
                </p>

                <span>
                  Ask AI →
                </span>

              </Link>

            </div>

          </section>


          {/* =================================================
              SMART FARMING TIPS
          ================================================= */}

          <section className="dashboard-section">

            <div className="section-heading">

              <div>

                <h2>
                  🌱 Smart Farming Tips
                </h2>

                <p>
                  Simple practices for better farming
                </p>

              </div>

            </div>


            <div className="tips-grid">

              <div className="tip-card">

                <span>
                  💧
                </span>

                <div>

                  <h3>
                    Monitor Water
                  </h3>

                  <p>
                    Maintain proper irrigation
                    according to crop needs.
                  </p>

                </div>

              </div>


              <div className="tip-card">

                <span>
                  🌱
                </span>

                <div>

                  <h3>
                    Check Soil
                  </h3>

                  <p>
                    Regularly monitor soil
                    nutrients and pH.
                  </p>

                </div>

              </div>


              <div className="tip-card">

                <span>
                  🐛
                </span>

                <div>

                  <h3>
                    Monitor Pests
                  </h3>

                  <p>
                    Check plants regularly for
                    signs of pest activity.
                  </p>

                </div>

              </div>


              <div className="tip-card">

                <span>
                  ☁️
                </span>

                <div>

                  <h3>
                    Check Weather
                  </h3>

                  <p>
                    Plan farming activities
                    according to weather conditions.
                  </p>

                </div>

              </div>

            </div>

          </section>


          {/* =================================================
              FOOTER
          ================================================= */}

          <footer className="dashboard-footer">

            <p>
              🌾 AI Smart Agriculture Platform © 2026
            </p>

            <span>
              Smart Farming • AI • Technology
            </span>

          </footer>

        </main>

      </div>
    </div>
  );
}

export default Dashboard;