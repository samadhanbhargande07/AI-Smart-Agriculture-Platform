import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

import "../styles/login.css";

import bg from "../assets/background.jpg";
import logo from "../assets/logo.png";

import {
  FaEnvelope,
  FaLock,
  FaEye,
  FaEyeSlash
} from "react-icons/fa";

function Login() {

  const navigate = useNavigate();


  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);


  // =====================================================
  // LOGIN
  // =====================================================

  const handleLogin = async (e) => {

    e.preventDefault();


    try {

      const res =
        await axios.post(

          "http://127.0.0.1:8000/api/auth/login",

          {

            email:
              email.trim(),

            password:
              password.trim()

          }

        );


      console.log(
        "LOGIN RESPONSE:",
        res.data
      );


      if (
        res.data.success
      ) {

        alert(
          "Login Successful ✅"
        );


        // =================================================
        // SAVE USER DATA
        // =================================================

        localStorage.setItem(
          "userName",
          res.data.name || ""
        );


        localStorage.setItem(
          "userEmail",
          res.data.email || email
        );


        localStorage.setItem(
          "userPhone",
          res.data.phone || ""
        );


        // =================================================
        // DASHBOARD
        // =================================================

        navigate(
          "/dashboard"
        );

      }

    }

    catch (err) {

      console.log(
        "LOGIN ERROR:",
        err
      );


      if (
        err.response
      ) {

        alert(
          err.response.data.detail ||
          "Invalid Email or Password"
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

    <div

      className="login-page"

      style={{
        backgroundImage:
          `url(${bg})`
      }}

    >

      <div className="overlay">


        <div className="login-card">


          {/* LOGO */}

          <img

            src={logo}

            alt="Logo"

            className="login-logo"

          />


          <h1>

            AI Smart Agriculture

          </h1>


          <p className="subtitle">

            Smart Farming Powered by Artificial Intelligence

          </p>


          <form
            onSubmit={handleLogin}
          >


            {/* EMAIL */}

            <div className="input-box">

              <FaEnvelope
                className="input-icon"
              />

              <input

                type="email"

                placeholder="Enter Email"

                value={email}

                onChange={(e) =>
                  setEmail(
                    e.target.value
                  )
                }

                required

              />

            </div>


            {/* PASSWORD */}

            <div className="input-box">

              <FaLock
                className="input-icon"
              />

              <input

                type={
                  showPassword
                    ? "text"
                    : "password"
                }

                placeholder="Enter Password"

                value={password}

                onChange={(e) =>
                  setPassword(
                    e.target.value
                  )
                }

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


            {/* FORGOT PASSWORD */}

            <div className="forgot-link">

              <Link to="/forgot-password">

                Forgot Password?

              </Link>

            </div>


            {/* LOGIN */}

            <button

              type="submit"

              className="login-btn"

            >

              🚀 Login

            </button>


          </form>


          {/* REGISTER */}

          <div className="bottom-links">

            <p>

              Don't have an account?

              <Link to="/register">

                {" "}Create New Account

              </Link>

            </p>

          </div>


        </div>

      </div>

    </div>

  );

}

export default Login;