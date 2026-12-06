"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", phone: "", pin: "", confirmPin: "" });
  const [message, setMessage] = useState({ text: "", type: "" });
  const [loading, setLoading] = useState(false);

  const setF = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setMsg = (text, type = "error") => setMessage({ text, type });

  const register = async () => {
    setMsg("");
    if (!form.name.trim()) { setMsg("Please enter your name."); return; }
    if (!/^\d{10}$/.test(form.phone)) { setMsg("Enter a valid 10-digit mobile number."); return; }
    if (!/^\d{6}$/.test(form.pin)) { setMsg("PIN must contain exactly 6 digits."); return; }
    if (form.pin !== form.confirmPin) { setMsg("PINs do not match."); return; }

    setLoading(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "register", name: form.name, phone: form.phone, pin: form.pin }),
      });
      const data = await res.json();
      if (data.success) {
        setMsg("Account created! Redirecting to login…", "success");
        setTimeout(() => router.push("/login"), 1200);
      } else {
        setMsg(data.message || "Registration failed.");
      }
    } catch { setMsg("Network error."); }
    setLoading(false);
  };

  return (
    <main className="login-page">
      <div className="login-box">
        <div className="login-brand">
          <div className="login-shield">BG</div>
          <h1>Create Account</h1>
          <p>Register for BankGuard Fraud Detection</p>
        </div>

        <div className="login-card">
          <label className="form-label-login">Full Name</label>
          <input
            className="form-input-login"
            type="text"
            placeholder="Enter your full name"
            value={form.name}
            onChange={(e) => setF("name", e.target.value)}
          />

          <label className="form-label-login">Mobile Number</label>
          <div className="phone-field phone-input">
            <span>+91</span>
            <input
              type="tel"
              placeholder="10-digit mobile number"
              value={form.phone}
              maxLength={10}
              onChange={(e) => setF("phone", e.target.value.replace(/\D/g, ""))}
            />
          </div>

          <label className="form-label-login">6-Digit PIN</label>
          <input
            className="form-input-login pin-input"
            type="password"
            inputMode="numeric"
            placeholder="Create 6-digit PIN"
            maxLength={6}
            value={form.pin}
            onChange={(e) => setF("pin", e.target.value.replace(/\D/g, ""))}
          />

          <label className="form-label-login">Confirm PIN</label>
          <input
            className="form-input-login pin-input"
            type="password"
            inputMode="numeric"
            placeholder="Confirm PIN"
            maxLength={6}
            value={form.confirmPin}
            onChange={(e) => setF("confirmPin", e.target.value.replace(/\D/g, ""))}
          />

          <button className="login-button" onClick={register} disabled={loading}>
            {loading ? "Creating Account…" : "Create Account"}
          </button>

          {message.text && (
            <div className={`auth-message ${message.type}`}>{message.text}</div>
          )}

          <div className="security-note">
            🔒 Your information is protected by BankGuard
          </div>
        </div>

        <div style={{ textAlign: "center", marginTop: 16 }}>
          <button className="resend-button" onClick={() => router.push("/login")}>
            Already have an account? Login →
          </button>
        </div>
      </div>
    </main>
  );
}
