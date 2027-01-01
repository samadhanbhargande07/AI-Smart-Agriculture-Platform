import React from "react";
import {
  BrowserRouter,
  Routes,
  Route
} from "react-router-dom";

/* =========================
   AUTH PAGES
========================= */

import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";

/* =========================
   MAIN PAGES
========================= */

import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";

/* =========================
   AGRICULTURE PAGES
========================= */

import Crop from "./pages/Crop";
import Disease from "./pages/Disease";
import PestDetector from "./pages/PestDetector";
import Weather from "./pages/Weather";
import Fertilizer from "./pages/Fertilizer";
import Market from "./pages/Market";
import SoilAnalysis from "./pages/SoilAnalysis";
import Chatbot from "./pages/Chatbot";

/* =========================
   PROFIT ADVISOR
========================= */

import ProfitAdvisor from "./pages/ProfitAdvisor";


function App() {

  return (

    <BrowserRouter>

      <Routes>

        {/* =========================
            AUTH
        ========================= */}

        <Route
          path="/"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />


        {/* =========================
            DASHBOARD
        ========================= */}

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />


        {/* =========================
            PROFILE
        ========================= */}

        <Route
          path="/profile"
          element={<Profile />}
        />


        {/* =========================
            CROP RECOMMENDATION
        ========================= */}

        <Route
          path="/crop"
          element={<Crop />}
        />


        {/* =========================
            DISEASE DETECTION
        ========================= */}

        <Route
          path="/disease"
          element={<Disease />}
        />


        {/* =========================
            PEST DETECTOR
        ========================= */}

        <Route
          path="/pest"
          element={<PestDetector />}
        />


        {/* =========================
            WEATHER
        ========================= */}

        <Route
          path="/weather"
          element={<Weather />}
        />


        {/* =========================
            FERTILIZER
        ========================= */}

        <Route
          path="/fertilizer"
          element={<Fertilizer />}
        />


        {/* =========================
            SOIL ANALYSIS
        ========================= */}

        <Route
          path="/soil-analysis"
          element={<SoilAnalysis />}
        />


        {/* =========================
            MARKET
        ========================= */}

        <Route
          path="/market"
          element={<Market />}
        />


        {/* =========================
            AI CHATBOT
        ========================= */}

        <Route
          path="/chatbot"
          element={<Chatbot />}
        />


        {/* =========================
            AI FARM PROFIT ADVISOR
        ========================= */}

        <Route
          path="/profit-advisor"
          element={<ProfitAdvisor />}
        />


        {/* =========================
            404
        ========================= */}

        <Route
          path="*"
          element={<Login />}
        />

      </Routes>

    </BrowserRouter>

  );

}


export default App;