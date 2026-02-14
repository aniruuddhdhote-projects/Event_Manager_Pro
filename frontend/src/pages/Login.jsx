import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "./Login.css";
import loginImage from "../assets/login-img.png";
import backgroundImage from "../assets/login-right-side.png";

const Login = ({ onLogin }) => {
  const navigate = useNavigate(); // ✅ navigation for redirect

  const [email, setEmail] = useState("this.uk@mail.com");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // ✅ Backend Connected Login (UI same)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const res = await axios.post("http://localhost:5000/api/auth/login", {
        email,
        password,
      });
      localStorage.setItem("token", res.data.token);

      // ✅ if parent wants token
      if (onLogin) onLogin(res.data.token);

      // ✅ redirect
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please try again.");
      console.error("Login error:", err);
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
                  "https://images.unsplash.com/photo-1488646953014-85cb44e25828?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1035&q=80";
              }}
            />
          </div>
        </div>

        <div
          className="login-page-form-container"
          style={formContainerStyle}
        >
          <div className="login-page-form-overlay"></div>
          <div className="login-page-form-inner-container">
            <div className="login-page-form-content">
              <div className="login-page-welcome-section">
                <h2 className="login-page-form-title">Welcome</h2>
                <p className="login-page-form-subtitle">Login with Email</p>
              </div>

              {error && (
                <div className="login-page-error-message">{error}</div>
              )}

              <form onSubmit={handleSubmit} className="login-page-form">
                <div className="login-page-input-group">
                  <label htmlFor="email">Email id</label>
                  <input
                    type="email"
                    id="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="login-page-email-input"
                    required
                  />
                </div>

                <div className="login-page-input-group">
                  <label htmlFor="password">Password</label>
                  <div className="login-page-password-container">
                    <input
                      type="password"
                      id="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="........"
                      className="login-page-password-input"
                      required
                    />
                  </div>
                </div>

                <div className="login-page-forgot-password">
                  <a
                    href="#forgot"
                    className="login-page-forgot-link"
                  >
                    Forget your password?
                  </a>
                </div>

                <button
                  type="submit"
                  className="login-page-login-button"
                  disabled={isLoading}
                >
                  {isLoading ? "LOGGING IN..." : "LOGIN"}
                </button>
              </form>

              <div className="login-page-separator">
                <span className="login-page-separator-line"></span>
                <span className="login-page-separator-text">OR</span>
                <span className="login-page-separator-line"></span>
              </div>

              <div className="login-page-register-section">
                <p className="login-page-register-text">
                  Don't have account?{" "}
                  <Link
                    to="/signup"
                    className="login-page-register-link"
                  >
                    Register Now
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

export default Login;
