// Login.jsx
import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const { login } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const response = await axios.post("http://localhost:3000/api/auth/login", {
        email,
        password,
      });

      if (response.data.success) {
        login(response.data.user, response.data.token);

        if (response.data.user.role === "admin") {
          navigate("/admin-dashboard");
        } else {
          navigate("/customer-dashboard");
        }
      } else {
        setError(response.data.message || "Login failed");
      }
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const response = await axios.post("http://localhost:3000/api/auth/forgot-password", {
        email,
      });

      if (response.data.success) {
        setMessage(response.data.message || "OTP sent to your email");
        setMode("verify");
      } else {
        setError(response.data.message || "Unable to send OTP");
      }
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Unable to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const response = await axios.post("http://localhost:3000/api/auth/verify-otp", {
        email,
        otp,
      });

      if (response.data.success) {
        setMessage(response.data.message || "OTP verified");
        setMode("reset");
      } else {
        setError(response.data.message || "OTP verification failed");
      }
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post("http://localhost:3000/api/auth/reset-password", {
        email,
        newPassword,
      });

      if (response.data.success) {
        setMessage(response.data.message || "Password reset successfully");
        setMode("login");
        setOtp("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        setError(response.data.message || "Password reset failed");
      }
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Password reset failed");
    } finally {
      setLoading(false);
    }
  };

  const renderContent = () => {
    if (mode === "forgot") {
      return (
        <form className="px-6 pb-6 pt-4" onSubmit={handleSendOtp}>
          <p className="mb-4 text-sm text-sky-700">Enter your email address to receive a reset OTP.</p>
          <label htmlFor="forgot-email" className="mb-1 block text-sm text-sky-700">
            Email Address
          </label>
          <input
            id="forgot-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mb-4 block w-full rounded-lg border border-sky-200 px-4 py-3 text-sm placeholder:text-sky-400 focus:border-sky-500 focus:outline-none focus:ring-4 focus:ring-sky-300/40"
          />
          <button
            type="submit"
            className="w-full rounded-lg bg-sky-600 px-4 py-3 text-sm font-semibold text-white shadow-md transition-all hover:bg-sky-700 active:scale-[0.98]"
          >
            {loading ? "Sending OTP..." : "Send OTP"}
          </button>
          <button
            type="button"
            onClick={() => setMode("login")}
            className="mt-3 w-full text-sm font-medium text-sky-700 underline"
          >
            Back to login
          </button>
        </form>
      );
    }

    if (mode === "verify") {
      return (
        <form className="px-6 pb-6 pt-4" onSubmit={handleVerifyOtp}>
          <p className="mb-4 text-sm text-sky-700">Enter the OTP sent to {email}.</p>
          <label htmlFor="otp" className="mb-1 block text-sm text-sky-700">
            OTP
          </label>
          <input
            id="otp"
            type="text"
            inputMode="numeric"
            required
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            className="mb-4 block w-full rounded-lg border border-sky-200 px-4 py-3 text-sm placeholder:text-sky-400 focus:border-sky-500 focus:outline-none focus:ring-4 focus:ring-sky-300/40"
          />
          <button
            type="submit"
            className="w-full rounded-lg bg-sky-600 px-4 py-3 text-sm font-semibold text-white shadow-md transition-all hover:bg-sky-700 active:scale-[0.98]"
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>
          <button
            type="button"
            onClick={() => setMode("forgot")}
            className="mt-3 w-full text-sm font-medium text-sky-700 underline"
          >
            Resend / change email
          </button>
        </form>
      );
    }

    if (mode === "reset") {
      return (
        <form className="px-6 pb-6 pt-4" onSubmit={handleResetPassword}>
          <p className="mb-4 text-sm text-sky-700">Create a new password for {email}.</p>
          <label htmlFor="new-password" className="mb-1 block text-sm text-sky-700">
            New Password
          </label>
          <input
            id="new-password"
            type="password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="mb-4 block w-full rounded-lg border border-sky-200 px-4 py-3 text-sm placeholder:text-sky-400 focus:border-sky-500 focus:outline-none focus:ring-4 focus:ring-sky-300/40"
          />
          <label htmlFor="confirm-password" className="mb-1 block text-sm text-sky-700">
            Confirm Password
          </label>
          <input
            id="confirm-password"
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="mb-4 block w-full rounded-lg border border-sky-200 px-4 py-3 text-sm placeholder:text-sky-400 focus:border-sky-500 focus:outline-none focus:ring-4 focus:ring-sky-300/40"
          />
          <button
            type="submit"
            className="w-full rounded-lg bg-sky-600 px-4 py-3 text-sm font-semibold text-white shadow-md transition-all hover:bg-sky-700 active:scale-[0.98]"
          >
            {loading ? "Updating..." : "Reset Password"}
          </button>
          <button
            type="button"
            onClick={() => setMode("login")}
            className="mt-3 w-full text-sm font-medium text-sky-700 underline"
          >
            Back to login
          </button>
        </form>
      );
    }

    return (
      <form className="px-6 pb-6 pt-4" onSubmit={handleLogin}>
        <label htmlFor="email" className="mb-1 block text-sm text-sky-700">
          Email Address
        </label>
        <input
          id="email"
          type="email"
          required
          placeholder="user@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mb-4 block w-full rounded-lg border border-sky-200 px-4 py-3 text-sm placeholder:text-sky-400 focus:border-sky-500 focus:outline-none focus:ring-4 focus:ring-sky-300/40"
        />

        <label htmlFor="password" className="mb-1 block text-sm text-sky-700">
          Password
        </label>
        <input
          id="password"
          type="password"
          required
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mb-2 block w-full rounded-lg border border-sky-200 px-4 py-3 text-sm placeholder:text-sky-400 focus:border-sky-500 focus:outline-none focus:ring-4 focus:ring-sky-300/40"
        />

        <button
          type="button"
          onClick={() => setMode("forgot")}
          className="mb-5 text-sm font-medium text-sky-700 underline"
        >
          Forgot password?
        </button>

        <button
          type="submit"
          className="w-full rounded-lg bg-sky-600 px-4 py-3 text-sm font-semibold text-white shadow-md transition-all hover:bg-sky-700 active:scale-[0.98]"
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-sky-100/60 p-4">
      <div
        className="relative w-full max-w-md rounded-2xl bg-white shadow-xl ring-1 ring-sky-200"
        role="dialog"
        aria-labelledby="login-title"
      >
        <div className="px-6 pt-6">
          <h1 id="login-title" className="text-xl font-semibold text-sky-700">
            {mode === "login" ? "Login" : mode === "forgot" ? "Forgot Password" : mode === "verify" ? "Verify OTP" : "Reset Password"}
          </h1>

          {error && <div className="mt-4 rounded-lg bg-red-100 px-4 py-2 text-red-700">{error}</div>}

          {message && <div className="mt-4 rounded-lg bg-emerald-100 px-4 py-2 text-emerald-700">{message}</div>}
        </div>

        {renderContent()}
      </div>
    </div>
  );
};

export default Login;
