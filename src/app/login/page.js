"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../context/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { login, user, hydrated } = useAuth();

  const [method, setMethod] = useState("otp");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [pin, setPin] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (hydrated && user) router.replace("/dashboard");
  }, [user, hydrated, router]);

  const setMsg = (text, type = "info") => setMessage({ text, type });

  const generateOTP = async () => {
    if (phone.length !== 10) { setMsg("Enter a valid 10-digit mobile number.", "error"); return; }
    setLoading(true); setMsg("");
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "generate-otp", phone }),
      });
      const data = await res.json();
      if (data.success) {
        setOtpSent(true);
        setMsg(`OTP generated: ${data.otp}`, "info");
      } else {
        setMsg(data.message || "Unable to generate OTP.", "error");
      }
    } catch { setMsg("Network error.", "error"); }
    setLoading(false);
  };

  const verifyOTP = async () => {
    if (otp.length !== 6) { setMsg("Enter the 6-digit OTP.", "error"); return; }
    setLoading(true); setMsg("");
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify-otp", phone, otp }),
      });
      const data = await res.json();
      if (data.success) {
        login(data.user);
        setMsg("Login successful! Redirecting…", "success");
        router.push("/dashboard");
      } else {
        setMsg(data.message || "Invalid OTP.", "error");
      }
    } catch { setMsg("OTP verification failed.", "error"); }
    setLoading(false);
  };

  const loginWithPIN = async () => {
    if (phone.length !== 10) { setMsg("Enter a valid 10-digit mobile number.", "error"); return; }
    if (pin.length !== 6) { setMsg("PIN must contain 6 digits.", "error"); return; }
    setLoading(true); setMsg("");
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "pin-login", phone, pin }),
      });
      const data = await res.json();
      if (data.success) {
        login(data.user);
        setMsg("Login successful! Redirecting…", "success");
        router.push("/dashboard");
      } else {
        setMsg(data.message || "Invalid phone or PIN.", "error");
      }
    } catch { setMsg("Login failed.", "error"); }
    setLoading(false);
  };

  return (
    <main className="login-page">
      <div className="login-box">
        {/* Brand */}
        <div className="login-brand">
          <div className="login-shield">BG</div>
          <h1>BankGuard</h1>
          <p>AI-Powered Fraud Detection Platform</p>
        </div>

        <div className="login-card">
          {/* Tabs */}
          <div className="auth-tabs">
            <button
              className={method === "otp" ? "active" : ""}
              onClick={() => { setMethod("otp"); setMsg(""); setOtpSent(false); setOtp(""); }}
            >
              OTP Login
            </button>
            <button
              className={method === "pin" ? "active" : ""}
              onClick={() => { setMethod("pin"); setMsg(""); }}
            >
              PIN Login
            </button>
          </div>

          <label className="form-label-login">Mobile Number</label>
          <div className="phone-field phone-input">
            <span>+91</span>
            <input
              type="tel"
              placeholder="10-digit mobile number"
              value={phone}
              maxLength={10}
              disabled={otpSent && method === "otp"}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
            />
          </div>

          {method === "otp" && !otpSent && (
            <button className="login-button" onClick={generateOTP} disabled={loading}>
              {loading ? "Generating…" : "Generate OTP"}
            </button>
          )}

          {method === "otp" && otpSent && (
            <>
              <label className="form-label-login" style={{ marginTop: 8 }}>One-Time Password</label>
              <input
                className="form-input-login"
                type="text"
                inputMode="numeric"
                placeholder="Enter 6-digit OTP"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              />
              <button className="login-button" onClick={verifyOTP} disabled={loading}>
                {loading ? "Verifying…" : "Verify & Login"}
              </button>
              <button className="resend-button" onClick={() => { setOtpSent(false); setOtp(""); setMsg(""); }}>
                Resend OTP
              </button>
            </>
          )}

          {method === "pin" && (
            <>
              <label className="form-label-login" style={{ marginTop: 8 }}>6-Digit PIN</label>
              <input
                className="form-input-login pin-input"
                type="password"
                inputMode="numeric"
                placeholder="••••••"
                maxLength={6}
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
              />
              <button className="login-button" onClick={loginWithPIN} disabled={loading}>
                {loading ? "Logging in…" : "Login Securely"}
              </button>
              <p className="development-note">Dev PIN: 123456</p>
            </>
          )}

          {message.text && (
            <div className={`auth-message ${message.type}`}>{message.text}</div>
          )}

          <div className="security-note">
            🔒 Connection protected by BankGuard security
          </div>
        </div>

        <div style={{ textAlign: "center", marginTop: 16 }}>
          <button
            className="resend-button"
            onClick={() => router.push("/register")}
          >
            Don't have an account? Register →
          </button>
        </div>
      </div>
    </main>
  );
}
