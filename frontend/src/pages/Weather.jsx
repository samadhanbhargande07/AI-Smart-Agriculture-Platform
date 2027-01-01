import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

import "../styles/weather.css";

import bg from "../assets/weather-bg.jpg";

import {
  FaLeaf,
  FaHome,
  FaCloudSun,
  FaChartLine,
  FaRobot,
  FaBell,
  FaSignOutAlt,
  FaUserCircle,
  FaSeedling,
  FaBug,
  FaFlask,
  FaCity,
  FaSearch,
  FaMapMarkerAlt
} from "react-icons/fa";

import {
  WiHumidity,
  WiStrongWind
} from "react-icons/wi";


function Weather() {

  // =====================================================
  // USER
  // =====================================================

  const [userName, setUserName] = useState(
    localStorage.getItem("userName") || "Farm Admin"
  );

  const [profilePhoto, setProfilePhoto] = useState(
    localStorage.getItem("profilePhoto") || ""
  );


  // =====================================================
  // WEATHER STATES
  // =====================================================

  const [city, setCity] = useState("");

  const [weather, setWeather] = useState(null);

  const [loading, setLoading] = useState(false);


  // =====================================================
  // COMMON PROFILE UPDATE
  // =====================================================

  useEffect(() => {

    const updateProfile = () => {

      setUserName(
        localStorage.getItem("userName") || "Farm Admin"
      );

      setProfilePhoto(
        localStorage.getItem("profilePhoto") || ""
      );

    };


    window.addEventListener(
      "profilePhotoUpdated",
      updateProfile
    );

    window.addEventListener(
      "storage",
      updateProfile
    );


    return () => {

      window.removeEventListener(
        "profilePhotoUpdated",
        updateProfile
      );

      window.removeEventListener(
        "storage",
        updateProfile
      );

    };

  }, []);


  // =====================================================
  // WEATHER API
  // =====================================================

  const getWeather = async (e) => {

    e.preventDefault();

    const enteredCity = city.trim();

    if (!enteredCity) {

      alert("Enter City Name");

      return;

    }


    setLoading(true);

    setWeather(null);


    try {

      const res = await axios.get(

        `http://127.0.0.1:8000/api/weather/${encodeURIComponent(
          enteredCity
        )}`

      );


      setWeather(res.data);


      if (!res.data.success) {

        alert(
          res.data.message ||
          "Unable to Fetch Weather"
        );

      }

    }

    catch (err) {

      console.log("Weather Error:", err);

      alert(
        err.response?.data?.message ||
        "Unable to Fetch Weather"
      );

    }

    finally {

      setLoading(false);

    }

  };


  // =====================================================
  // LOGOUT
  // =====================================================

  const logout = () => {

    localStorage.clear();

    window.location.href = "/";

  };


  // =====================================================
  // WEATHER ICON
  // =====================================================

  const weatherIcon = weather?.icon
    ? `https://openweathermap.org/img/wn/${weather.icon}@2x.png`
    : null;


  return (

    <div
      className="weather-page"
      style={{
        backgroundImage: `url(${bg})`
      }}
    >

      <div className="weather-overlay">


        {/* =================================================
            SIDEBAR
        ================================================= */}

        <aside className="weather-sidebar">


          {/* LOGO */}

          <div>

            <div className="weather-logo">

              <FaLeaf className="weather-logo-icon" />

              <div>

                <h2>AI SMART</h2>

                <h3>AGRICULTURE</h3>

                <p>PLATFORM</p>

              </div>

            </div>


            {/* MENU */}

            <ul className="weather-menu">


              {/* Dashboard */}

              <li>

                <Link to="/dashboard">

                  <FaHome />

                  <span>Dashboard</span>

                </Link>

              </li>


              {/* Crop */}

              <li>

                <Link to="/crop">

                  <FaSeedling />

                  <span>Crop Recommendation</span>

                </Link>

              </li>


              {/* Disease */}

              <li>

                <Link to="/disease">

                  <FaBug />

                  <span>Disease Detection</span>

                </Link>

              </li>


              {/* Weather */}

              <li className="active">

                <Link to="/weather">

                  <FaCloudSun />

                  <span>Weather</span>

                </Link>

              </li>


              {/* Fertilizer */}

              <li>

                <Link to="/fertilizer">

                  <FaFlask />

                  <span>Fertilizer Recommendation</span>

                </Link>

              </li>


              {/* Soil */}

              <li>

                <Link to="/soil-analysis">

                  <FaSeedling />

                  <span>Soil Analysis</span>

                </Link>

              </li>


              {/* Market */}

              <li>

                <Link to="/market">

                  <FaChartLine />

                  <span>Market Price</span>

                </Link>

              </li>


              {/* Chatbot */}

              <li>

                <Link to="/chatbot">

                  <FaRobot />

                  <span>AI Chatbot</span>

                </Link>

              </li>

            </ul>

          </div>


          {/* LOGOUT */}

          <button
            className="weather-logout"
            onClick={logout}
          >

            <FaSignOutAlt />

            <span>Logout</span>

          </button>

        </aside>


        {/* =================================================
            MAIN CONTENT
        ================================================= */}

        <main className="weather-main">


          {/* =================================================
              TOPBAR
          ================================================= */}

          <div className="weather-topbar">


            {/* SEARCH */}

            <div className="weather-top-search">

              <FaSearch />

              <input
                type="text"
                placeholder="Search..."
              />

            </div>


            {/* PROFILE */}

            <Link
              to="/profile"
              className="weather-profile"
            >

              <FaBell className="weather-notify" />


              {profilePhoto ? (

                <img
                  src={profilePhoto}
                  alt="Profile"
                  className="weather-profile-photo"
                />

              ) : (

                <FaUserCircle
                  className="weather-profile-icon"
                />

              )}


              <div>

                <h4>{userName}</h4>

                <p>Administrator</p>

              </div>

            </Link>

          </div>


          {/* =================================================
              PAGE HEADER
          ================================================= */}

          <div className="weather-header">

            <div>

              <p className="weather-small-title">
                AI SMART AGRICULTURE
              </p>

              <h1>
                🌦 Weather Forecast
              </h1>

              <p>
                Get current weather information
                for your farming location.
              </p>

            </div>

          </div>


          {/* =================================================
              WEATHER SEARCH CARD
          ================================================= */}

          <section className="weather-search-card">


            <div className="weather-search-title">

              <FaMapMarkerAlt />

              <div>

                <h2>Check Weather</h2>

                <p>
                  Enter your city to get current
                  weather information.
                </p>

              </div>

            </div>


            <form
              onSubmit={getWeather}
              className="weather-form"
            >

              <div className="weather-input-box">

                <FaCity className="weather-input-icon" />

                <input
                  type="text"
                  placeholder="Enter City Name"
                  value={city}
                  onChange={(e) =>
                    setCity(e.target.value)
                  }
                />

              </div>


              <button
                type="submit"
                className="weather-search-btn"
                disabled={loading}
              >

                {loading ? (

                  "Loading..."

                ) : (

                  <>
                    <FaSearch />
                    Search Weather
                  </>

                )}

              </button>

            </form>

          </section>


          {/* =================================================
              WEATHER RESULT
          ================================================= */}

          {weather && weather.success && (

            <section className="weather-result-card">


              {/* CITY */}

              <div className="weather-location">

                <div>

                  <h2>

                    <FaCloudSun />

                    {weather.city}

                  </h2>

                  <p>
                    {weather.country}
                  </p>

                </div>


                {weatherIcon && (

                  <img
                    src={weatherIcon}
                    alt="Weather"
                    className="large-weather-icon"
                  />

                )}

              </div>


              {/* MAIN TEMPERATURE */}

              <div className="weather-main-temperature">

                <h1>
                  {weather.temperature}°C
                </h1>

                <p>
                  {weather.weather}
                </p>

                <span>
                  {weather.description}
                </span>

              </div>


              {/* WEATHER GRID */}

              <div className="weather-grid">


                <div className="weather-box">

                  <div className="weather-box-icon">
                    🌡
                  </div>

                  <div>

                    <h3>
                      Temperature
                    </h3>

                    <p>
                      {weather.temperature} °C
                    </p>

                  </div>

                </div>


                <div className="weather-box">

                  <div className="weather-box-icon">
                    🤗
                  </div>

                  <div>

                    <h3>
                      Feels Like
                    </h3>

                    <p>
                      {weather.feels_like} °C
                    </p>

                  </div>

                </div>


                <div className="weather-box">

                  <div className="weather-box-icon">

                    <WiHumidity />

                  </div>

                  <div>

                    <h3>
                      Humidity
                    </h3>

                    <p>
                      {weather.humidity}%
                    </p>

                  </div>

                </div>


                <div className="weather-box">

                  <div className="weather-box-icon">

                    <WiStrongWind />

                  </div>

                  <div>

                    <h3>
                      Wind Speed
                    </h3>

                    <p>
                      {weather.wind_speed} m/s
                    </p>

                  </div>

                </div>


                <div className="weather-box">

                  <div className="weather-box-icon">
                    📊
                  </div>

                  <div>

                    <h3>
                      Pressure
                    </h3>

                    <p>
                      {weather.pressure} hPa
                    </p>

                  </div>

                </div>


                <div className="weather-box">

                  <div className="weather-box-icon">
                    ☁️
                  </div>

                  <div>

                    <h3>
                      Weather
                    </h3>

                    <p>
                      {weather.weather}
                    </p>

                  </div>

                </div>

              </div>


              {/* =================================================
                  FARMING ADVICE
              ================================================= */}

              <div className="weather-advice">

                <h2>
                  🌱 Farming Weather Advice
                </h2>

                <p>

                  Current weather conditions should
                  be considered before irrigation,
                  spraying pesticides or fertilizers.
                  Always check local field conditions
                  before taking farming decisions.

                </p>

              </div>

            </section>

          )}


          {/* =================================================
              NO RESULT
          ================================================= */}

          {!weather && !loading && (

            <div className="weather-empty">

              <FaCloudSun />

              <h2>
                Search for a City
              </h2>

              <p>
                Enter your city name above to
                see current weather conditions.
              </p>

            </div>

          )}


          {/* =================================================
              FOOTER
          ================================================= */}

          <footer className="weather-footer">

            © 2026 AI Smart Agriculture Platform |
            Developed by <b>Samadhan bhargande</b>

          </footer>


        </main>

      </div>

    </div>

  );

}


export default Weather;