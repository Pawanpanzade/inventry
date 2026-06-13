// Login.jsx
import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router";
import axios from "axios";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await axios.post("http://localhost:3000/api/auth/login", {
        email,
        password,
      });

      if (response.data.success) {
        await login(response.data.user, response.data.token);

        if (response.data.user.role === "admin") {
          navigate("/admin-dashboard");
        } else {
          navigate("/customer-dashboard");
        }
      } else {
        setError(response.data.error || "Login failed");
      }
    } catch (err) {
      const message =
        err?.response?.data?.message || err?.message || "An unexpected error occurred";

      console.error("Login error:", err);
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-sky-100/60 p-4">
      <div
        className="relative w-full max-w-md rounded-2xl bg-white shadow-xl ring-1 ring-sky-200"
        role="dialog"
        aria-labelledby="login-title"
      >
        {/* Header */}
        <div className="px-6 pt-6">
          <h1 id="login-title" className="text-xl font-semibold text-sky-700">
            Login
          </h1>

          {error && (
            <div className="mt-4 rounded-lg bg-red-100 px-4 py-2 text-red-700">
              {error}
            </div>
          )}
        </div>

        {/* Form */}
        <form className="px-6 pb-6 pt-4" onSubmit={handleSubmit}>
          <label htmlFor="email" className="mb-1 block text-sm text-sky-700">
            Email Address
          </label>
          <input
            id="email"
            type="email"
            required
            placeholder="user@example.com"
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
            onChange={(e) => setPassword(e.target.value)}
            className="mb-6 block w-full rounded-lg border border-sky-200 px-4 py-3 text-sm placeholder:text-sky-400 focus:border-sky-500 focus:outline-none focus:ring-4 focus:ring-sky-300/40"
          />

          <button
            type="submit"
            className="w-full rounded-lg bg-sky-600 px-4 py-3 text-sm font-semibold text-white shadow-md transition-all hover:bg-sky-700 active:scale-[0.98]"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        
      </div>
    </div>
  );
};

export default Login;
