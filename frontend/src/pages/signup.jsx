import React, { useState, useRef } from "react";
import { Link } from "react-router-dom";
import "./signup.css";
import loginImage from "../assets/login-img.png";
import backgroundImage from "../assets/login-right-side.png";
import axios from "axios";

const API = "http://localhost:5000"; // ✅ backend base url

const Signup = ({ onSignup }) => {
  const [fullName, setFullName] = useState(""); // ✅ name state
  const [email, setEmail] = useState(""); // ✅ email state
  const [password, setPassword] = useState(""); // ✅ password state
  const [confirmPassword, setConfirmPassword] = useState(""); // ✅ confirm password state

  const [otp, setOtp] = useState(""); // ✅ otp input state
  const [otpSent, setOtpSent] = useState(false); // ✅ otp sent flag
  const [isOtpVerified, setIsOtpVerified] = useState(false); // ✅ otp verified flag

  const [timer, setTimer] = useState(30); // ✅ resend timer
  const [canResend, setCanResend] = useState(false); // ✅ resend enable/disable

  const [isLoading, setIsLoading] = useState(false); // ✅ loading state
  const [error, setError] = useState(""); // ✅ error msg state
  const [success, setSuccess] = useState(""); // ✅ success msg state
  const otpInputRef = useRef(null);


  // ✅ timer start when otp sent
  const startResendTimer = () => {
    setCanResend(false);
    setTimer(30);

    let count = 30;

    const interval = setInterval(() => {
      count -= 1;
      setTimer(count);

      if (count <= 0) {
        clearInterval(interval);
        setCanResend(true);
      }
    }, 1000);
  };

  // ✅ Send OTP API
  const handleSendOtp = async () => {
    setError("");
    setSuccess("");

    if (!email) {
      setError("Please enter email first");
      return;
    }

    try {
      await axios.post(`${API}/api/auth/send-otp`, { email });

      setOtpSent(true);

      setSuccess("OTP sent successfully ✅");
      startResendTimer();
      setTimeout(() => {
        otpInputRef.current?.focus();
      }, 200);
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to send OTP");
    }
  };

  // ✅ Verify OTP API
  const handleVerifyOtp = async () => {
    setError("");
    setSuccess("");

    if (!otp) {
      setError("Please enter OTP");
      return;
    }

    try {
      await axios.post(`${API}/api/auth/verify-otp`, { email, otp });

      setIsOtpVerified(true);
      setSuccess("OTP Verified ✅");
    } catch (err) {
      setError(err?.response?.data?.message || "OTP verification failed");
    }
  };

  // ✅ Resend OTP API
  const handleResendOtp = async () => {
    if (!canResend) return;

    setError("");
    setSuccess("");

    try {
      await axios.post(`${API}/api/auth/send-otp`, { email });

      setSuccess("OTP resent ✅");
      startResendTimer();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to resend OTP");
    }
  };

  // ✅ Signup API (only after OTP verified)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!fullName || !email || !password || !confirmPassword) {
      setError("Please fill in all fields");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (!isOtpVerified) {
      setError("Please verify OTP first");
      return;
    }

    setIsLoading(true);

    try {
      const res = await axios.post(`${API}/api/auth/signup`, {
        fullName,
        email,
        password,
      });

      const token = res?.data?.token;

      setSuccess("Account created successfully ✅");

      if (onSignup) onSignup(token);
    } catch (err) {
      setError(err?.response?.data?.message || "Signup failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const formContainerStyle = {
    backgroundImage: `url(${backgroundImage})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
  };

  return (
    <div className="login-page-container">
      <div className="login-page-wrapper">
        <div className="login-page-image-container">
          <div className="login-page-image-content">
            <img
              src={loginImage}
              alt="Travel Destination"
              className="login-page-image"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src =
                  "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1035&q=80";
              }}
            />
          </div>
        </div>

        <div className="login-page-form-container" style={formContainerStyle}>
          <div className="login-page-form-overlay"></div>

          <div className="login-page-form-inner-container">
            <div className="login-page-form-content">
              <div className="login-page-welcome-section">
                <h2 className="login-page-form-title">Create Account</h2>
                <p className="login-page-form-subtitle">Sign up with Email</p>
              </div>

              {error && <div className="login-page-error-message">{error}</div>}
              {success && (
                <div className="login-page-success-message">{success}</div>
              )}

              <form onSubmit={handleSubmit} className="login-page-form">
                <div className="login-page-input-group">
                  <label htmlFor="fullName">Full Name</label>
                  <input
                    type="text"
                    id="fullName"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="login-page-email-input"
                    placeholder="Enter your full name"
                    required
                  />
                </div>

                <div className="login-page-input-group">
                  <label htmlFor="email">Email id</label>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="login-page-email-input"
                    placeholder="Enter your email"
                    required
                  />
                </div>

                {/* ✅ OTP Row (OTP box + send/verify + resend in same row) */}
                <div className="login-page-input-group">
                  <label>OTP Verification</label>

                  <div className="otp-row">
                    <input
                      type="text"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      className="otp-input"
                      placeholder="Enter OTP"
                      maxLength={6}
                      ref={otpInputRef}
                      disabled={isOtpVerified}
                    />

                    {!otpSent ? (
                      <span className="otp-text-btn" onClick={handleSendOtp}>
                        Send OTP
                      </span>
                    ) : (
                      <span
                        className="otp-text-btn"
                        onClick={handleVerifyOtp}
                        style={{
                          pointerEvents: isOtpVerified ? "none" : "auto",
                          opacity: isOtpVerified ? 0.6 : 1,
                        }}
                      >
                        {isOtpVerified ? "Verified ✅" : "Verify OTP"}
                      </span>
                    )}

                    <span
                      className={`otp-resend-btn ${canResend ? "active" : "disabled"}`}
                      onClick={canResend ? handleResendOtp : undefined}
                    >
                      {canResend ? "Resend OTP" : `Resend in ${timer}s`}
                    </span>
                  </div>
                </div>

                <div className="login-page-input-group">
                  <label htmlFor="password">Password</label>
                  <div className="login-page-password-container">
                    <input
                      type="password"
                      id="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      className="login-page-password-input"
                      required
                    />
                  </div>
                </div>

                <div className="login-page-input-group">
                  <label htmlFor="confirmPassword">Confirm Password</label>
                  <div className="login-page-password-container">
                    <input
                      type="password"
                      id="confirmPassword"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="login-page-password-input"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="login-page-login-button"
                  disabled={isLoading}
                >
                  {isLoading ? "CREATING ACCOUNT..." : "SIGN UP"}
                </button>
              </form>

              <div className="login-page-separator">
                <span className="login-page-separator-line"></span>
                <span className="login-page-separator-text">OR</span>
                <span className="login-page-separator-line"></span>
              </div>

              <div className="login-page-register-section">
                <p className="login-page-register-text">
                  Already have an account?{" "}
                  <Link to="/" className="login-page-register-link">
                    Login Now
                  </Link>
                </p>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
