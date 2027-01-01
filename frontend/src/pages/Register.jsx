import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

import "../styles/register.css";
import logo from "../assets/logo.png";

import {
  FaUser,
  FaEnvelope,
  FaPhone,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaGithub
} from "react-icons/fa";

function Register() {

  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [user, setUser] = useState({

    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: ""

  });


  // =====================================================
  // INPUT CHANGE
  // =====================================================

  const handleChange = (e) => {

    setUser({

      ...user,

      [e.target.name]: e.target.value

    });

  };


  // =====================================================
  // REGISTER
  // =====================================================

  const register = async (e) => {

    e.preventDefault();


    // Password match

    if (
      user.password !==
      user.confirmPassword
    ) {

      alert(
        "Passwords do not match"
      );

      return;

    }


    // Mobile validation

    if (
      !/^[0-9]{10}$/.test(
        user.phone.trim()
      )
    ) {

      alert(
        "Please enter valid 10 digit mobile number"
      );

      return;

    }


    // Password validation

    if (
      user.password.length < 6
    ) {

      alert(
        "Password must contain at least 6 characters"
      );

      return;

    }


    try {

      const res =
        await axios.post(

          "http://127.0.0.1:8000/api/auth/register",

          {

            name:
              user.name.trim(),

            email:
              user.email.trim().toLowerCase(),

            phone:
              user.phone.trim(),

            password:
              user.password

          }

        );


      console.log(
        "REGISTER RESPONSE:",
        res.data
      );


      if (
        res.data.success
      ) {

        alert(
          "Registration Successful ✅"
        );


        // Save basic details locally

        localStorage.setItem(
          "userName",
          user.name.trim()
        );

        localStorage.setItem(
          "userEmail",
          user.email.trim().toLowerCase()
        );

        localStorage.setItem(
          "userPhone",
          user.phone.trim()
        );


        navigate("/");

      }

    }

    catch (err) {

      console.log(
        "REGISTER ERROR:",
        err
      );


      if (
        err.response
      ) {

        alert(
          err.response.data.detail ||
          "Registration Failed"
        );

      }

      else {

        alert(
          "Server Connection Failed"
        );

      }

    }

  };


  return (

    <div className="register-page">


      {/* =================================================
          LEFT SIDE
      ================================================= */}

      <div className="left-content">

        <h1>
          🌱 AI Smart Agriculture Platform
        </h1>


        <p>

          Welcome to the Future of Smart Farming.
          Register today and unlock AI-powered
          farming tools.

        </p>


        <div className="feature-box">

          <div className="feature">
            🌾 AI Crop Recommendation
          </div>

          <div className="feature">
            🍃 Disease Detection
          </div>

          <div className="feature">
            ☁ Live Weather Forecast
          </div>

          <div className="feature">
            💰 Market Price Prediction
          </div>

          <div className="feature">
            🤖 AI Agriculture Chatbot
          </div>

        </div>

      </div>


      {/* =================================================
          REGISTER CARD
      ================================================= */}

      <div className="register-card">


        <img
          src={logo}
          alt="Logo"
          className="register-logo"
        />


        <h2>
          Create Account
        </h2>


        <p className="register-subtitle">

          Join AI Smart Agriculture Platform

        </p>


        <form onSubmit={register}>


          {/* NAME */}

          <div className="input-box">

            <FaUser className="input-icon" />

            <input

              type="text"

              name="name"

              placeholder="Full Name"

              value={user.name}

              onChange={handleChange}

              required

            />

          </div>


          {/* EMAIL */}

          <div className="input-box">

            <FaEnvelope className="input-icon" />

            <input

              type="email"

              name="email"

              placeholder="Email Address"

              value={user.email}

              onChange={handleChange}

              required

            />

          </div>


          {/* MOBILE */}

          <div className="input-box">

            <FaPhone className="input-icon" />

            <input

              type="tel"

              name="phone"

              placeholder="Mobile Number"

              value={user.phone}

              onChange={handleChange}

              maxLength="10"

              pattern="[0-9]{10}"

              required

            />

          </div>


          {/* PASSWORD */}

          <div className="input-box">

            <FaLock className="input-icon" />

            <input

              type={
                showPassword
                  ? "text"
                  : "password"
              }

              name="password"

              placeholder="Password"

              value={user.password}

              onChange={handleChange}

              required

            />


            <span

              className="eye"

              onClick={() =>
                setShowPassword(
                  !showPassword
                )
              }

            >

              {showPassword
                ? <FaEyeSlash />
                : <FaEye />
              }

            </span>

          </div>


          {/* CONFIRM PASSWORD */}

          <div className="input-box">

            <FaLock className="input-icon" />

            <input

              type={
                showConfirmPassword
                  ? "text"
                  : "password"
              }

              name="confirmPassword"

              placeholder="Confirm Password"

              value={
                user.confirmPassword
              }

              onChange={handleChange}

              required

            />


            <span

              className="eye"

              onClick={() =>
                setShowConfirmPassword(
                  !showConfirmPassword
                )
              }

            >

              {showConfirmPassword
                ? <FaEyeSlash />
                : <FaEye />
              }

            </span>

          </div>


          {/* REGISTER BUTTON */}

          <button

            type="submit"

            className="register-btn"

          >

            🚀 Create Account

          </button>


        </form>


        {/* LOGIN */}

        <div className="login-link">

          Already have an account?

          <Link to="/">

            {" "}Login

          </Link>

        </div>


        {/* FOOTER */}

        <div className="register-footer">

          <div className="social-icons">

            <FaFacebookF />

            <FaInstagram />

            <FaLinkedinIn />

            <FaGithub />

          </div>


          <p>

            By creating an account you agree to our

            <span> Terms </span>

            &

            <span> Privacy Policy</span>

          </p>


          <small>

            © 2026 AI Smart Agriculture Platform

          </small>

        </div>

      </div>

    </div>

  );

}

export default Register;