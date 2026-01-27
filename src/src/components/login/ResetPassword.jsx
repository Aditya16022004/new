import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { IoEyeOutline, IoEyeOffOutline } from 'react-icons/io5';

const ResetPassword = () => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [showPopup, setShowPopup] = useState(false);
  const navigate = useNavigate();
  const [email, setEmail] = useState('');

  const [passwordValidations, setPasswordValidations] = useState({
    startsWithCapital: false,
    isLongEnough: false,
    hasNumber: false,
  });
  const [touchedNewPassword, setTouchedNewPassword] = useState(false);
  const [touchedConfirmPassword, setTouchedConfirmPassword] = useState(false); // ✅ NEW

  useEffect(() => {
    const storedEmail = localStorage.getItem('forgot_email');
    if (!storedEmail) {
      alert('Access denied. Please initiate password reset from the "Forgot Password" page.');
      navigate('/forgotPassword');
    } else {
      setEmail(storedEmail);
    }
  }, []);

  const handleResetPassword = async () => {
    if (!newPassword || !confirmPassword) {
      setMessage('Please fill in all fields.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage('Passwords do not match.');
      return;
    }

    const passwordPattern = /^[A-Z][A-Za-z\d@$!%*#?&^_-]{7,}$/;
    const containsNumber = /\d/.test(newPassword);

    if (!passwordPattern.test(newPassword) || !containsNumber) {
      setMessage('Password must start with a capital letter, be at least 8 characters long, and contain at least one number.');
      return;
    }

    const apiUrl = import.meta.env.VITE_API_BASE_URL;
    try {
      const response = await fetch(`${apiUrl}/new-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, newPassword }),
      });

      const data = await response.json();
      // setMessage(data.message);

      if (response.ok && data.success) {
        setShowPopup(true);
        localStorage.removeItem('forgot_email');
        setTimeout(() => {
          setShowPopup(false);
          navigate('/');
        }, 5000);
      }

    } catch (error) {
      console.error('Error resetting password:', error);
      setMessage('Something went wrong.');
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-screen bg-[#091224]">
      {showPopup && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
          <div className="bg-[#0c1220] text-white px-10 py-10 rounded-2xl shadow-2xl w-[500px] relative text-center">
            <span className="absolute top-4 right-6 text-gray-400 text-2xl cursor-pointer" onClick={() => setShowPopup(false)}>×</span>
            <div className="bg-green-500 w-14 h-14 mx-auto rounded-full flex items-center justify-center text-white text-2xl mb-6">✅</div>
            <h2 className="text-2xl font-semibold mb-2">Password Reset Successfully</h2>
            <p className="text-base text-slate-400">Redirecting to login...</p>
          </div>
        </div>
      )}

      <div className="w-full md:w-3/5 relative h-2/5 md:h-full">
        <img src="src/assets/img/login/login.png" alt="Background" className="object-cover w-full h-full" />
        <img src="src/assets/img/login/buildintloginwhite.png" alt="Logo" className="absolute top-4 left-4 w-16 h-auto md:w-24" />
      </div>

      <div className="w-full md:w-2/5 flex items-center justify-center relative">
        <div className="absolute left-0 md:left-[-10%] w-full md:w-[110%] h-full bg-[#091224] flex flex-col justify-center p-[100px] shadow-lg z-10 rounded-none md:rounded-l-[30px]">
          <h1 className="text-start text-xl md:text-2xl font-bold mb-4 md:mb-6 text-[#E6FC5F]">Reset Password</h1>

          <form className="w-full max-w-sm" onSubmit={(e) => e.preventDefault()}>
            <div className="mb-4 text-white relative">
              <label className="block text-start text-white text-sm mb-2" htmlFor="newPassword">New Password</label>
              <input
                id="newPassword"
                type={showNewPassword ? 'text' : 'password'}
                placeholder="Enter new password"
                className="shadow border rounded w-full py-2 px-3 pr-10 text-gray-700 leading-tight focus:outline-none"
                value={newPassword}
                onChange={(e) => {
                  const value = e.target.value;
                  setNewPassword(value);
                  setTouchedNewPassword(true);
                  setPasswordValidations({
                    startsWithCapital: /^[A-Z]/.test(value),
                    isLongEnough: value.length >= 8,
                    hasNumber: /\d/.test(value),
                  });
                }}
              />
              <span className="absolute top-[42px] right-3 cursor-pointer text-gray-500" onClick={() => setShowNewPassword(!showNewPassword)}>
                {showNewPassword ? <IoEyeOffOutline /> : <IoEyeOutline />}
              </span>

              {touchedNewPassword && (
                <div className="text-sm text-white mt-2 space-y-1">
                  <p className={passwordValidations.startsWithCapital ? "text-green-400" : "text-red-400"}>• Starts with a capital letter</p>
                  <p className={passwordValidations.isLongEnough ? "text-green-400" : "text-red-400"}>• At least 8 characters long</p>
                  <p className={passwordValidations.hasNumber ? "text-green-400" : "text-red-400"}>• Contains at least one number</p>
                </div>
              )}
            </div>

            <div className="mb-4 text-white relative">
              <label className="block text-start text-white text-sm mb-2" htmlFor="confirmPassword">Confirm Password</label>
              <input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Confirm new password"
                className="shadow border rounded w-full py-2 px-3 pr-10 text-gray-700 leading-tight focus:outline-none"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setTouchedConfirmPassword(true); // ✅ set touched
                }}
                onPaste={(e) => e.preventDefault()}
                onCopy={(e) => e.preventDefault()}
              />
              <span className="absolute top-[42px] right-3 cursor-pointer text-gray-500" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                {showConfirmPassword ? <IoEyeOffOutline /> : <IoEyeOutline />}
              </span>

              {/* ✅ Live confirm password validation */}
              {touchedConfirmPassword && (
                <div className="text-sm mt-2">
                  <p className={confirmPassword === newPassword ? "text-green-400" : "text-red-400"}>
                    {confirmPassword === newPassword ? "✓ Passwords match" : " Passwords do not match"}
                  </p>
                </div>
              )}
            </div>

            {message && <p className="text-sm text-red-400 mt-4">{message}</p>}

            <button
              type="button"
              onClick={handleResetPassword}
              className="w-full bg-yellow-500 hover:bg-yellow-700 text-black font-bold py-2 px-4 rounded focus:outline-none mt-4"
            >
              Reset Password
            </button>

            <div className="mt-4 text-right">
              <button className="text-sm text-yellow-500 hover:text-yellow-700" onClick={() => navigate("/")}>
                Back to Login
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
