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
  const navigate = useNavigate();
  useEffect(() => {
    const token = localStorage.getItem("token") || sessionStorage.getItem("token");
    if (token) {

      navigate("/dashboard");
    }
  }, []);
  const handleLogin = async (e) => {
    e.preventDefault();

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    try {

      const apiUrl = import.meta.env.VITE_API_BASE_URL;
      console.log("API URL:", apiUrl);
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
        const payload = JSON.parse(atob(token.split('.')[1]));
        const userId = payload.id;
        const roleId = payload.role_id;
        const entityId = payload.entity_id;
        localStorage.setItem("userId", userId);
        localStorage.setItem("roleId", roleId);
        localStorage.setItem("entityId", entityId);
        sessionStorage.setItem("token", token);
        localStorage.setItem("token", token);

        // Conditionally store based on Remember Me checkbox
        if (rememberMe) {
          localStorage.setItem("token", token);
          localStorage.setItem("Username", username);
          localStorage.setItem("password", password);
        } else {
          sessionStorage.setItem("token", token);
        }

        console.log("Logged in user ID:", userId);
        navigate("/dashboard");
      } else {
        setError(data.message || "Login failed");
      }
    } catch (error) {
      console.error("Login error:" + error);
      alert("Something went wrong. Try again.");
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-screen bg-[#091224]">
      <div className="w-full md:w-3/5 relative h-2/5 md:h-full">
        <img
          src="src/assets/img/login/login.png"
          alt="Background"
          className="object-cover w-full h-full"
        />
        <img
          src="src/assets/img/login/buildintloginwhite.png"
          alt="Logo"
          className="absolute top-4 left-4 w-16 h-auto md:w-24"
        />
      </div>

      {showForgotPassword ? (
        <ForgotPassword onBackToLogin={() => setShowForgotPassword(false)} />
      ) : (
        <div className="w-full md:w-2/5 flex items-center justify-center relative">
          <div className="absolute left-0 md:left-[-10%] w-full md:w-[110%] h-full bg-[#091224] flex flex-col justify-center p-[100px] shadow-lg z-10 rounded-none md:rounded-l-[30px]">
            <h1 className="text-start text-xl md:text-2xl font-bold mb-4 md:mb-6 text-[#E6FC5F]">
              Welcome to i-EMS
            </h1>
            <h2 className="text-start text-md md:text-lg font-bold mb-2 md:mb-3 text-white">
              Login
            </h2>
            <form className="w-full max-w-sm" onSubmit={handleLogin}>
              <div className="mb-4 text-white">
                <label
                  className="block text-start text-white text-sm mb-2"
                  htmlFor="username"
                >
                  Username
                </label>
                <input
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  id="username"
                  type="text"
                  placeholder="Enter your username"
                  required
                />
              </div>
              
              <div className="mb-4 relative">
                <label
                  className="block text-start text-white text-sm mb-2"
                  htmlFor="password"
                >
                  Password
                </label>
                <input
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 mb-3 leading-tight focus:outline-none focus:shadow-outline pr-10"
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  required
                />
                <div
                  className="absolute top-[38px] right-3 text-gray-500 cursor-pointer"
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <IoEyeOffOutline size={20} /> : <IoEyeOutline size={20} />}
                </div>
              </div>
              {
                error && (
                  <div className="text-red-500 mb-4">{error}</div>
                )
              }
              <div className="mb-6 flex flex-col md:flex-row items-center justify-between">
                <label className="inline-flex items-center text-white mb-2 md:mb-0">
                  <input
                    type="checkbox"
                    className="form-checkbox h-5 w-5 text-yellow-500"
                    id="rememberMe"
                    name="rememberMe"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span className="ml-2">Remember Me</span>
                </label>
                <a
                  href="/forgotPassword"
                  className="text-sm text-yellow-500 hover:text-yellow-700"
                  onClick={(e) => {
                    e.preventDefault(); // prevents "#" navigation
                    navigate("/forgotPassword");
                  }}
                >
                  Forgot Password?
                </a>
              </div>

              <div className="flex items-center justify-between">
                <button
                  className="w-full bg-yellow-500 hover:bg-yellow-700 text-black font-bold py-2 px-4 md:px-9 rounded focus:outline-none focus:shadow-outline"
                  type="submit"
                >
                  Login
                </button>
              </div>
            </form>

            <div className="mt-6 pl-16 text-white">
              <div className="text-sm">
                <p>
                  Don't have an account?{" "}
                  <Link to="/register" className="underline text-blue-300">
                    Sign up now!
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Login;
