// src/LoginPage.js
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ForgotPassword from "./ForgotPassword";
import { Link } from "react-router-dom";
import { IoEyeOutline, IoEyeOffOutline } from "react-icons/io5";
import { useEffect } from "react";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  
  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (token) {
      navigate("/dashboard");
    }
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    try {
      const apiUrl = import.meta.env.VITE_API_BASE_URL;
      const response = await fetch(`${apiUrl}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (response.ok) {
        const token = data.token;
        if (rememberMe) {
          localStorage.setItem("token", token);
        } else {
          sessionStorage.setItem("token", token);
        }
        navigate("/dashboard");
      } else {
        setError(data.message || "Login failed. Please check your credentials.");
      }
    } catch (error) {
      console.error("Login error:", error);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-screen bg-gradient-to-br from-[#091224] via-[#0a1625] to-[#0d1a2e] overflow-hidden">
      {/* Left Side - Image Section */}
      <div className="w-full md:w-3/5 relative h-2/5 md:h-full overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-[#091224] to-transparent z-10 md:hidden" />
        <img
          src="src/assets/img/login/login.png"
          alt="Background"
          className="object-cover w-full h-full transition-transform duration-700 hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#091224] via-transparent to-transparent z-10" />
        <img
          src="src/assets/img/login/buildintloginwhite.png"
          alt="Logo"
          className="absolute top-6 left-6 w-20 h-auto md:w-28 z-20 transition-transform duration-300 hover:scale-105"
        />
      </div>

      {showForgotPassword ? (
        <ForgotPassword onBackToLogin={() => setShowForgotPassword(false)} />
      ) : (
        <div className="w-full md:w-2/5 flex items-center justify-center relative bg-[#091224]">
          <div className="w-full max-w-md px-8 md:px-12 py-12 md:py-16 animate-fade-in">
            {/* Welcome Header */}
            <div className="mb-8">
              <h1 className="text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-[#E6FC5F] via-[#f0ff7a] to-[#E6FC5F] bg-clip-text text-transparent animate-gradient">
                Welcome to i-EMS
              </h1>
              <h2 className="text-xl md:text-2xl font-semibold text-white/90">
                Login to your account
              </h2>
            </div>

            {/* Login Form */}
            <form className="space-y-6" onSubmit={handleLogin}>
              {/* Username Field */}
              <div>
                <label
                  className="block text-sm font-medium text-white/90 mb-2"
                  htmlFor="username"
                >
                  Username
                </label>
                <input
                  className="form-input w-full py-3 px-4 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:bg-white/10 focus:border-[#E6FC5F]/50 focus:ring-2 focus:ring-[#E6FC5F]/20 transition-all duration-200"
                  id="username"
                  type="text"
                  placeholder="Enter your username"
                  required
                  disabled={loading}
                  style={{ color: 'white', WebkitTextFillColor: 'white' }}
                />
              </div>

              {/* Password Field */}
              <div className="relative">
                <label
                  className="block text-sm font-medium text-white/90 mb-2"
                  htmlFor="password"
                >
                  Password
                </label>
                <input
                  className="form-input w-full py-3 px-4 pr-12 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:bg-white/10 focus:border-[#E6FC5F]/50 focus:ring-2 focus:ring-[#E6FC5F]/20 transition-all duration-200"
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  required
                  disabled={loading}
                  style={{ color: 'white', WebkitTextFillColor: 'white' }}
                />
                <button
                  type="button"
                  className="absolute right-3 top-[38px] text-white/60 hover:text-white/90 transition-colors duration-200 p-1"
                  onClick={() => setShowPassword((prev) => !prev)}
                  tabIndex={-1}
                >
                  {showPassword ? <IoEyeOffOutline size={20} /> : <IoEyeOutline size={20} />}
                </button>
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-sm animate-slide-down">
                  {error}
                </div>
              )}

              {/* Remember Me & Forgot Password */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <label className="inline-flex items-center text-white/80 cursor-pointer group">
                  <input
                    type="checkbox"
                    className="w-4 h-4 rounded border-white/20 bg-white/5 text-[#E6FC5F] focus:ring-2 focus:ring-[#E6FC5F]/50 focus:ring-offset-0 transition-all duration-200"
                    id="rememberMe"
                    name="rememberMe"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    disabled={loading}
                  />
                  <span className="ml-2 text-sm group-hover:text-white transition-colors">Remember Me</span>
                </label>
                <Link
                  to="/forgotPassword"
                  className="text-sm text-[#E6FC5F] hover:text-[#f0ff7a] transition-colors duration-200 font-medium"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate("/forgotPassword");
                  }}
                >
                  Forgot Password?
                </Link>
              </div>

              {/* Login Button */}
              <button
                className="w-full bg-gradient-to-r from-[#E6FC5F] to-[#d4e84a] hover:from-[#f0ff7a] hover:to-[#E6FC5F] text-[#091224] font-semibold py-3 px-6 rounded-lg shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
                type="submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="spinner w-5 h-5 border-2 border-[#091224]/30 border-t-[#091224]"></div>
                    <span>Logging in...</span>
                  </>
                ) : (
                  "Login"
                )}
              </button>
            </form>

            {/* Sign Up Link */}
            <div className="mt-8 text-center">
              <p className="text-white/70 text-sm">
                Don't have an account?{" "}
                <Link 
                  to="/register" 
                  className="text-[#E6FC5F] hover:text-[#f0ff7a] font-semibold transition-colors duration-200 underline underline-offset-2"
                >
                  Sign up now!
                </Link>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;
