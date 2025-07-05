import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [showPopup, setShowPopup] = useState(false);
  const navigate = useNavigate();

  const handleSendOtp = async () => {
    if (!email) {
      setMessage("Please enter your email.");
      return;
    }

    const apiUrl = import.meta.env.VITE_API_BASE_URL;
    console.log("API URL:", apiUrl);

    try {
      const response = await fetch(`${apiUrl}/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();
      // console.log("Response data:", data);
      setMessage(data.message);

      if (response.ok) {
        
        setShowPopup(true);
        setTimeout(() => {
          setShowPopup(false);
          navigate("/otpVerification");
        }, 5000);
        localStorage.setItem('forgot_email', email);
        
      }
    } catch (error) {
      console.error("Error sending OTP:" + error);
      setMessage("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-screen bg-[#091224]">
      {/* ✅ Popup */}
      {showPopup && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
          <div className="bg-[#0c1220] text-white px-10 py-10 rounded-2xl shadow-2xl w-[500px] relative text-center">
            <span
              className="absolute top-4 right-6 text-gray-400 text-2xl cursor-pointer"
              onClick={() => setShowPopup(false)}
            >
              ×
            </span>
            <div className="bg-green-500 w-14 h-14 mx-auto rounded-full flex items-center justify-center text-white text-2xl mb-6">
              ✅
            </div>
            <h2 className="text-2xl font-semibold mb-2">OTP Sent Successfully</h2>
            <p className="text-base text-slate-400">Redirecting to OTP verification...</p>
          </div>
        </div>
      )}
      {/* Left Image Section */}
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

      {/* Right Form Section */}
      <div className="w-full md:w-2/5 flex items-center justify-center relative">
        <div className="absolute left-0 md:left-[-10%] w-full md:w-[110%] h-full bg-[#091224] flex flex-col justify-center p-[100px] shadow-lg z-10 rounded-none md:rounded-l-[30px]">
          <h1 className="text-start text-xl md:text-2xl font-bold mb-4 md:mb-6 text-[#E6FC5F]">
            Forgot Password
          </h1>

          <form className="w-full max-w-sm" onSubmit={(e) => e.preventDefault()}>
            <div className="mb-4 text-white">
              <label className="block text-start text-white text-sm mb-2" htmlFor="email">
                Email ID
              </label>
              <input
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
               {message && (
              <p className="text-sm text-red-400 mt-4">{message}</p>
            )}
            </div>

            <div className="flex items-center justify-between">
              <button
                className="w-full bg-yellow-500 hover:bg-yellow-700 text-black font-bold py-2 px-4 md:px-9 rounded focus:outline-none focus:shadow-outline"
                type="button"
                onClick={handleSendOtp}
              >
                Send OTP
              </button>
            </div>

           
            <div className="mt-4 text-right">
              <button
                className="text-sm text-yellow-500 hover:text-yellow-700"
                type="button"
                onClick={() => navigate("/")}
              >
                Back to Login
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
