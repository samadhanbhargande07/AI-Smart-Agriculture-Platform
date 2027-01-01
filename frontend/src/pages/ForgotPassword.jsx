import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

import bg from "../assets/background.jpg";
import "../styles/forgot-password.css";

import {
  FaPhone,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaKey,
  FaArrowLeft,
  FaCheckCircle
} from "react-icons/fa";

function ForgotPassword() {

  const navigate = useNavigate();

  // =====================================================
  // STATES
  // =====================================================

  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [timer, setTimer] = useState(0);


  // =====================================================
  // OTP TIMER
  // =====================================================

  useEffect(() => {

    if (timer <= 0) {
      return;
    }

    const interval = setInterval(() => {

      setTimer((previous) => {

        if (previous <= 1) {
          clearInterval(interval);
          return 0;
        }

        return previous - 1;

      });

    }, 1000);

    return () => clearInterval(interval);

  }, [timer]);


  // =====================================================
  // SEND OTP
  // =====================================================

  const sendOTP = async (e) => {

    e.preventDefault();

    const cleanPhone = phone.trim();

    if (!/^[0-9]{10}$/.test(cleanPhone)) {

      alert(
        "Please enter valid 10 digit mobile number."
      );

      return;
    }

    setLoading(true);

    try {

      const response = await axios.post(

        "http://127.0.0.1:8000/api/auth/forgot-password",

        {
          phone: cleanPhone
        }

      );

      console.log(
        "SEND OTP RESPONSE:",
        response.data
      );

      if (response.data.success) {

        alert(
          "OTP has been sent to your mobile number. 📱"
        );

        setStep(2);

        setTimer(60);

      }

    } catch (error) {

      console.error(
        "SEND OTP ERROR:",
        error
      );

      alert(
        error.response?.data?.detail ||
        "Unable to send OTP."
      );

    } finally {

      setLoading(false);

    }

  };


  // =====================================================
  // VERIFY OTP
  // =====================================================

  const verifyOTP = async (e) => {

    e.preventDefault();

    const cleanPhone = phone.trim();
    const cleanOTP = otp.trim();

    if (!/^[0-9]{6}$/.test(cleanOTP)) {

      alert(
        "OTP must contain 6 digits."
      );

      return;
    }

    setLoading(true);

    try {

      const response = await axios.post(

        "http://127.0.0.1:8000/api/auth/verify-otp",

        {
          phone: cleanPhone,
          otp: cleanOTP
        }

      );

      console.log(
        "VERIFY OTP RESPONSE:",
        response.data
      );

      if (response.data.success) {

        alert(
          "OTP verified successfully. ✅"
        );

        setStep(3);

      }

    } catch (error) {

      console.error(
        "VERIFY OTP ERROR:",
        error
      );

      alert(
        error.response?.data?.detail ||
        "Invalid OTP."
      );

    } finally {

      setLoading(false);

    }

  };


  // =====================================================
  // RESET PASSWORD
  // =====================================================

  const resetPassword = async (e) => {

    e.preventDefault();

    if (newPassword.length < 6) {

      alert(
        "Password must contain at least 6 characters."
      );

      return;
    }

    if (newPassword !== confirmPassword) {

      alert(
        "Passwords do not match."
      );

      return;
    }

    setLoading(true);

    try {

      const response = await axios.put(

        "http://127.0.0.1:8000/api/auth/reset-password",

        {
          phone: phone.trim(),
          password: newPassword
        }

      );

      console.log(
        "RESET PASSWORD RESPONSE:",
        response.data
      );

      if (response.data.success) {

        alert(
          "Password Reset Successfully ✅"
        );

        // Clear fields
        setPhone("");
        setOtp("");
        setNewPassword("");
        setConfirmPassword("");
        setStep(1);

        // Go Login
        navigate("/");

      }

    } catch (error) {

      console.error(
        "RESET PASSWORD ERROR:",
        error
      );

      alert(
        error.response?.data?.detail ||
        "Password reset failed."
      );

    } finally {

      setLoading(false);

    }

  };


  // =====================================================
  // RESEND OTP
  // =====================================================

  const resendOTP = async () => {

    if (timer > 0 || loading) {
      return;
    }

    const cleanPhone = phone.trim();

    if (!/^[0-9]{10}$/.test(cleanPhone)) {

      alert(
        "Invalid mobile number."
      );

      return;
    }

    setLoading(true);

    try {

      const response = await axios.post(

        "http://127.0.0.1:8000/api/auth/forgot-password",

        {
          phone: cleanPhone
        }

      );

      console.log(
        "RESEND OTP RESPONSE:",
        response.data
      );

      if (response.data.success) {

        alert(
          "New OTP has been sent to your mobile. 📱"
        );

        setTimer(60);
        setOtp("");

      }

    } catch (error) {

      console.error(
        "RESEND OTP ERROR:",
        error
      );

      alert(
        error.response?.data?.detail ||
        "Unable to resend OTP."
      );

    } finally {

      setLoading(false);

    }

  };


  // =====================================================
  // BACK
  // =====================================================

  const goBack = () => {

    if (step === 3) {

      setStep(2);
      setOtp("");

      return;
    }

    if (step === 2) {

      setStep(1);
      setOtp("");

      return;
    }

    navigate("/");

  };


  // =====================================================
  // BACKGROUND
  // =====================================================

  const pageStyle = {

    backgroundImage: `url(${bg})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    backgroundAttachment: "fixed",
    minHeight: "100vh"

  };


  // =====================================================
  // UI
  // =====================================================

  return (

    <div
      className="forgot-page"
      style={pageStyle}
    >

      <div className="forgot-overlay">

        <div className="forgot-card">

          {/* ICON */}

          <div className="forgot-icon">

            {step === 1 && <FaPhone />}

            {step === 2 && <FaKey />}

            {step === 3 && <FaLock />}

          </div>


          {/* TITLE */}

          <h1>

            {step === 1 &&
              "Forgot Password"}

            {step === 2 &&
              "Verify OTP"}

            {step === 3 &&
              "Create New Password"}

          </h1>


          {/* SUBTITLE */}

          <p className="forgot-subtitle">

            {step === 1 &&
              "Enter your registered mobile number"}

            {step === 2 &&
              `Enter the 6 digit OTP sent to +91 ${phone}`}

            {step === 3 &&
              "Set a new password for your account"}

          </p>


          {/* =================================================
              STEP 1
          ================================================= */}

          {step === 1 && (

            <form onSubmit={sendOTP}>

              <div className="input-box">

                <FaPhone className="input-icon" />

                <input
                  type="tel"
                  placeholder="Enter Mobile Number"
                  value={phone}
                  maxLength="10"
                  autoComplete="tel"
                  inputMode="numeric"

                  onChange={(e) => {

                    const value =
                      e.target.value.replace(
                        /\D/g,
                        ""
                      );

                    setPhone(value);

                  }}

                  required
                />

              </div>


              <button
                type="submit"
                className="forgot-btn"
                disabled={loading}
              >

                {loading
                  ? "Sending OTP..."
                  : "📱 Send OTP"}

              </button>

            </form>

          )}


          {/* =================================================
              STEP 2
          ================================================= */}

          {step === 2 && (

            <form onSubmit={verifyOTP}>

              <div className="input-box">

                <FaKey className="input-icon" />

                <input
                  type="text"
                  placeholder="Enter 6 Digit OTP"
                  value={otp}
                  maxLength="6"
                  inputMode="numeric"
                  autoComplete="one-time-code"

                  onChange={(e) => {

                    const value =
                      e.target.value.replace(
                        /\D/g,
                        ""
                      );

                    setOtp(value);

                  }}

                  required
                />

              </div>


              <button
                type="submit"
                className="forgot-btn"
                disabled={loading}
              >

                {loading ? (

                  "Verifying..."

                ) : (

                  <>
                    <FaCheckCircle />
                    {" "} Verify OTP
                  </>

                )}

              </button>


              {/* RESEND OTP */}

              <div className="resend-section">

                {timer > 0 ? (

                  <p>

                    Resend OTP in{" "}

                    <b>
                      {timer}s
                    </b>

                  </p>

                ) : (

                  <button
                    type="button"
                    className="resend-btn"
                    onClick={resendOTP}
                    disabled={loading}
                  >

                    Resend OTP

                  </button>

                )}

              </div>

            </form>

          )}


          {/* =================================================
              STEP 3
          ================================================= */}

          {step === 3 && (

            <form onSubmit={resetPassword}>


              {/* NEW PASSWORD */}

              <div className="input-box">

                <FaLock className="input-icon" />

                <input
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }

                  placeholder="New Password"

                  value={newPassword}

                  autoComplete="new-password"

                  onChange={(e) =>
                    setNewPassword(
                      e.target.value
                    )
                  }

                  required
                />


                <span
                  className="eye"
                  role="button"
                  tabIndex="0"

                  onClick={() =>
                    setShowPassword(
                      !showPassword
                    )
                  }
                >

                  {showPassword
                    ? <FaEyeSlash />
                    : <FaEye />}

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

                  placeholder="Confirm Password"

                  value={confirmPassword}

                  autoComplete="new-password"

                  onChange={(e) =>
                    setConfirmPassword(
                      e.target.value
                    )
                  }

                  required
                />


                <span
                  className="eye"
                  role="button"
                  tabIndex="0"

                  onClick={() =>
                    setShowConfirmPassword(
                      !showConfirmPassword
                    )
                  }
                >

                  {showConfirmPassword
                    ? <FaEyeSlash />
                    : <FaEye />}

                </span>

              </div>


              <button
                type="submit"
                className="forgot-btn"
                disabled={loading}
              >

                {loading
                  ? "Resetting..."
                  : "🔐 Reset Password"}

              </button>

            </form>

          )}


          {/* =================================================
              BACK / LOGIN
          ================================================= */}

          <div className="bottom-links">

            {step > 1 && (

              <button
                type="button"
                className="back-btn"
                onClick={goBack}
                disabled={loading}
              >

                <FaArrowLeft />
                {" "} Back

              </button>

            )}


            <p>

              Remember your password?{" "}

              <Link to="/">

                Login

              </Link>

            </p>

          </div>


          {/* FOOTER */}

          <div className="forgot-footer">

            <p>
              🌱 AI Smart Agriculture Platform
            </p>

            <small>
              © 2026 AI Smart Agriculture Platform
            </small>

          </div>

        </div>

      </div>

    </div>

  );

}

export default ForgotPassword;