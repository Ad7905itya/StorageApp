import React, { useState, useRef, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import "./Auth.css";

const Register = () => {
  const BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  // OTP states
  const [showOtpBox, setShowOtpBox] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [otpError, setOtpError] = useState("");

  const otpRefs = useRef([]);
  const navigate = useNavigate();

  // Jab OTP box open ho, pehle input par auto-focus karein
  useEffect(() => {
    if (showOtpBox && !isVerified) {
      otpRefs.current[0]?.focus();
    }
  }, [showOtpBox, isVerified]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (generalError) setGeneralError("");

    // Agar user email badle toh verification reset kar dein
    if (name === "email" && (isVerified || showOtpBox)) {
      setIsVerified(false);
      setShowOtpBox(false);
      setOtp(["", "", "", "", "", ""]);
      setOtpError("");
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isVerified) {
      setErrors((prev) => ({
        ...prev,
        email: "Please verify your email first.",
      }));
      return;
    }

    setIsSuccess(false);
    setErrors({});
    setGeneralError("");

    try {
      const response = await fetch(`${BASE_URL}/user/register`, {
        method: "POST",
        credentials: "include",
        body: JSON.stringify(formData),
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.errors) {
          setErrors(data.errors);
        } else {
          setGeneralError(data.error || "Registration failed");
        }
        return;
      }

      setIsSuccess(true);
      setTimeout(() => {
        navigate("/");
      }, 2000);
    } catch (error) {
      console.error("Error:", error);
      setGeneralError("Something went wrong. Please try again.");
    }
  };

  const verifyEmail = async () => {
    if (!formData.email.trim()) {
      setErrors((prev) => ({
        ...prev,
        email: "Please Enter Your Email Address.",
      }));
      return;
    }

    setErrors((prev) => ({ ...prev, email: "" }));
    setOtpError("");
    setIsSendingOtp(true);

    try {
      const res = await fetch(`${BASE_URL}/user/send-Otp`, {
        method: "POST",
        credentials: "include",
        body: JSON.stringify({ email: formData.email.trim() }),
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await res.json();

      if (!res.ok) {
        setErrors((prev) => ({
          ...prev,
          email: data.error || "Failed to send OTP.",
        }));
        return;
      }

      setOtp(["", "", "", "", "", ""]);
      setShowOtpBox(true);
    } catch (error) {
      console.error("OTP send error:", error);
      setErrors((prev) => ({
        ...prev,
        email: "Could not send OTP. Please try again.",
      }));
    } finally {
      setIsSendingOtp(false);
    }
  };

  // Auto-verify jab 6 digits fill ho jayein
  const autoVerifyOtp = async (enteredOtp) => {
    setIsVerifying(true);
    setOtpError("");

    try {
      const res = await fetch(`${BASE_URL}/user/verify-otp`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.email.trim(),
          otp: enteredOtp.toString(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setOtpError(data.error || "Invalid OTP");
        setIsVerified(false);
        return;
      }

      setIsVerified(true);
      setShowOtpBox(false); // Verify hone ke baad OTP box hide kar dein
    } catch (err) {
      console.error("OTP verify error:", err);
      setOtpError("Verification failed. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  const fillOtp = (e, idx) => {
    const value = e.target.value;
    if (!/^\d?$/.test(value)) return;

    const updatedOtp = [...otp];
    updatedOtp[idx] = value;
    setOtp(updatedOtp);
    if (otpError) setOtpError("");

    if (value && idx < 5) {
      otpRefs.current[idx + 1]?.focus();
    }

    const joinedOtp = updatedOtp.join("");
    if (joinedOtp.length === 6) {
      otpRefs.current[idx]?.blur();
      autoVerifyOtp(joinedOtp);
    }
  };

  const handleOtpKeyDown = (e, idx) => {
    if (e.key === "Backspace" && !otp[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
  };

  return (
    <div className="container">
      <h2 className="heading">Register</h2>
      <form className="form" onSubmit={handleSubmit}>
        {/* Name */}
        <div className="form-group">
          <label htmlFor="name" className="label">Name</label>
          <input
            className={`input ${errors.name ? "input-error" : ""}`}
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter your name"
            required
          />
          {errors.name && <span className="error-msg">{errors.name}</span>}
        </div>

        {/* Email */}
        <div className="form-group">
          <label htmlFor="email" className="label">Email</label>
          <input
            className={`input ${errors.email ? "input-error" : ""}`}
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter your email"
          />
          <button
            type="button"
            className={`send-otp ${isVerified ? "verified" : ""}`}
            onClick={verifyEmail}
            disabled={isSendingOtp || isVerified}
          >
            {isVerified
              ? "✓ Verified"
              : isSendingOtp
                ? "Sending..."
                : showOtpBox
                  ? "Resend OTP"
                  : "Verify Email"}
          </button>

          {errors.email && <span className="error-msg">{errors.email}</span>}

          {showOtpBox && (
            <div className="otp-wrapper">
              <div className="otp-box">
                {otp.map((val, idx) => (
                  <input
                    key={idx}
                    ref={(el) => (otpRefs.current[idx] = el)}
                    name="otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={val}
                    disabled={isVerifying || isVerified}
                    onChange={(e) => fillOtp(e, idx)}
                    onKeyDown={(e) => handleOtpKeyDown(e, idx)}
                  />
                ))}
              </div>
              {isVerifying && (
                <span className="info-msg">Verifying OTP...</span>
              )}
              {otpError && <span className="error-msg">{otpError}</span>}
            </div>
          )}
        </div>

        {/* Password */}
        <div className="form-group">
          <label htmlFor="password" className="label">Password</label>
          <input
            className={`input ${errors.password ? "input-error" : ""}`}
            type="password"
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Enter your password"
          />
          {errors.password && (
            <span className="error-msg">{errors.password}</span>
          )}
        </div>

        {generalError && <p className="error-msg">{generalError}</p>}

        <button
          type="submit"
          className={`submit-button ${isSuccess ? "success" : ""}`}
          disabled={!isVerified}
        >
          {isSuccess ? "Registration Successful" : "Register"}
        </button>
      </form>

      <p className="link-text">
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  );
};

export default Register;