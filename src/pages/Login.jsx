import React, { useEffect, useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase/config";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [userType, setUserType] = useState("Admin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { user, role, loading: authLoading } = useAuth();

  useEffect(() => {
    if (!authLoading && user) {
      if (role === "admin") navigate("/admin");
      else if (role === "sales") navigate("/sales");
    }
  }, [user, role, authLoading, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      if (userType.toLowerCase() === "admin") {
        navigate("/admin");
      } else {
        navigate("/sales");
      }
    } catch (error) {
      alert(error.message);
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen font-sans">
      {/* Left Branding Side */}
      <div className="flex-1 bg-gradient-to-br from-blue-800 to-blue-900 text-white p-20 flex flex-col justify-center">
        <div className="w-12 h-12 bg-white rounded-lg mb-6"></div>
        <h1 className="text-4xl font-bold mb-4">SalesTrack</h1>
        <h2 className="text-3xl font-extrabold mb-4 leading-snug">Empowering Your Sales Journey.</h2>
        <p className="text-gray-200 max-w-xs">
          Unlock data-driven decisions and supercharge your sales team's performance with our intuitive management platform.
        </p>
      </div>

      {/* Right Login Form Side */}
      <div className="flex-1 bg-gray-900 flex justify-center items-center p-16">
        <form className="w-full max-w-md" onSubmit={handleLogin}>
          <h2 className="text-3xl font-bold mb-2 text-white">Welcome Back</h2>
          <p className="text-gray-400 mb-6">Please enter your details to sign in.</p>

          {/* User Type Toggle */}
          <div className="flex border border-gray-600 rounded-lg overflow-hidden mb-6">
            {["Admin", "Sales"].map((type) => (
              <button
                type="button"
                key={type}
                onClick={() => setUserType(type)}
                className={`flex-1 py-2 font-semibold text-white transition-colors ${
                  userType === type ? "bg-blue-700" : "bg-gray-800"
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          {/* Email Input */}
          <label className="block text-gray-300 mb-1">Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
            className="w-full mb-4 px-4 py-2 rounded-lg bg-gray-800 border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          />

          {/* Password Input */}
          <label className="block text-gray-300 mb-1">Password</label>
          <div className="relative mb-4">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              className="w-full px-4 py-2 rounded-lg bg-gray-800 border border-gray-600 text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white"
            >
              {showPassword ? "🙈" : "👁️"}
            </button>
          </div>

          {/* Remember Me & Forgot Password */}
          <div className="flex justify-between items-center mb-6 text-sm text-gray-400">
            <label className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={() => setRememberMe(!rememberMe)}
                className="mr-2 accent-blue-600"
              />
              Remember me
            </label>
            <a href="/forgot-password" className="text-blue-500 hover:underline">
              Forgot Password?
            </a>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-lg font-bold text-white transition-colors ${
              loading ? "bg-blue-500 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}
