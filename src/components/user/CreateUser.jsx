
// // export default CreateUser;
// import { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
// import { faUpload } from "@fortawesome/free-solid-svg-icons";

// const CreateUser = () => {
//   const navigate = useNavigate();

//   const [username, setUsername] = useState("");
//   const [fname, setFname] = useState("");
//   const [lname, setLname] = useState("");
//   const [email, setEmail] = useState("");
//   const [newPassword, setNewPassword] = useState("");
//   const [confirmPassword, setConfirmPassword] = useState("");
//   const [selectedCountry, setSelectedCountry] = useState("");
//   const [countryCode, setCountryCode] = useState("");
//   const [phone, setPhone] = useState("");
//   const [designation, setDesignation] = useState("");
//   const [role, setRole] = useState("");
//   const [client, setClient] = useState("");
//   const [profileImage, setProfileImage] = useState(null);

//   const [countries, setCountries] = useState([]);
//   const [roles, setRoles] = useState([]);
//   const [clients, setClients] = useState([]);

//   const [usernameError, setUsernameError] = useState("");
//   const [fnameError, setfnameError] = useState("");
//   const [lnameError, setlnameError] = useState("");
//   const [emailError, setEmailError] = useState("");
//   const [emailSuccess, setEmailSuccess] = useState("");
//   const [newPasswordError, setNewPasswordError] = useState("");
//   const [passwordSuccess, setPasswordSuccess] = useState("");
//   const [confirmPasswordError, setConfirmPasswordError] = useState("");
//   const [countryError, setCountryError] = useState("");
//   const [phoneError, setPhoneError] = useState("");
//   const [showPopup, setShowPopup] = useState(false);

//   const validateUsername = (value) => {
//     if (!value.trim()) setUsernameError("Username is required");
//     else setUsernameError("");
//   };

//   const validatefname = (value) => {
//     if (!value.trim()) setfnameError("First name is required");
//     else setfnameError("");
//   };

//   const validatelname = (value) => {
//     if (!value.trim()) setlnameError("Last name is required");
//     else setlnameError("");
//   };

//   const validateEmail = (value) => {
//     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
//     if (!value.trim()) {
//       setEmailError("Email is required");
//       setEmailSuccess("");
//     } else if (value !== value.toLowerCase()) {
//       setEmailError("Email must be in lowercase");
//       setEmailSuccess("");
//     } else if (!emailRegex.test(value)) {
//       setEmailError("Invalid email format");
//       setEmailSuccess("");
//     } else {
//       setEmailError("");
//       setEmailSuccess("Email is valid");
//     }
//   };

//   const validateNewPassword = (value) => {
//     setNewPassword(value);
//     if (!value.trim()) {
//       setNewPasswordError("New password is required");
//       setPasswordSuccess("");
//     } else if (value.length < 8) {
//       setNewPasswordError("Password must be at least 8 characters");
//       setPasswordSuccess("");
//     } else {
//       const strongRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/;
//       if (!strongRegex.test(value)) {
//         setNewPasswordError("Must include uppercase, lowercase, number & special character");
//         setPasswordSuccess("");
//       } else {
//         setNewPasswordError("");
//         setPasswordSuccess("Strong password");
//       }
//     }

//     if (confirmPassword && confirmPassword !== value) {
//       setConfirmPasswordError("New password is updated, confirm password does not match");
//     } else {
//       setConfirmPasswordError("");
//     }
//   };

//   const validateConfirmPassword = (value) => {
//     if (!value.trim()) {
//       setConfirmPasswordError("Confirm password is required");
//     } else if (value !== newPassword) {
//       setConfirmPasswordError("Passwords do not match");
//     } else {
//       setConfirmPasswordError("");
//     }
//   };

//   const validateCountry = (value) => {
//     if (!value.trim()) setCountryError("Country is required");
//     else setCountryError("");
//   };

//   const validatePhone = (value) => {
//     const numberPart = value.replace(countryCode, "").replace(/\D/g, "");
//     if (!numberPart.trim()) setPhoneError("Phone is required");
//     else if (numberPart.length !== 10) setPhoneError("Phone must be 10 digits");
//     else setPhoneError("");
//   };

//   const checkUsernameExists = async (value) => {
//     if (!value.trim()) return;
//     try {
//       const apiUrl = import.meta.env.VITE_API_BASE_URL;
//       const response = await fetch(`${apiUrl}/users`);
//       const data = await response.json();
//       const exists = data.some((user) => user.username === value);
//       if (exists) {
//         setUsernameError("Username already exists");
//       }
//     } catch (err) {
//       console.error("Error checking username:", err);
//     }
//   };

//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         const apiUrl = import.meta.env.VITE_API_BASE_URL;
//         const [orgRes, rolesRes, countriesRes] = await Promise.all([
//           fetch(`${apiUrl}/organizations`),
//           fetch(`${apiUrl}/roles`),
//           fetch(`${apiUrl}/countries`)
//         ]);

//         const [orgData, roleData, countryData] = await Promise.all([
//           orgRes.json(),
//           rolesRes.json(),
//           countriesRes.json()
//         ]);

//         setClients(orgData);
//         setRoles(roleData);
//         setCountries(countryData);
//       } catch (error) {
//         console.error("Fetch error:", error);
//       }
//     };
//     fetchData();
//   }, []);

//   const handleFileInputClick = () => document.getElementById("user-image").click();
//   const handleFileChange = (e) => {
//     const file = e.target.files[0];
//     setProfileImage(file);
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     validateUsername(username);
//     validatefname(fname);
//     validatelname(lname);
//     validateEmail(email);
//     validateNewPassword(newPassword);
//     validateConfirmPassword(confirmPassword);
//     validateCountry(selectedCountry);
//     validatePhone(phone);

//     if (
//       usernameError || fnameError || lnameError || emailError || newPasswordError ||
//       confirmPasswordError || countryError || phoneError
//     ) return;

//     if (
//       !username || !fname || !lname || !email || !newPassword || !confirmPassword ||
//       !selectedCountry || !phone || !role || !client
//     ) {
//       alert("All fields marked * are required");
//       return;
//     }

//     const payload = {
//       username,
//       fname,
//       lname,
//       email,
//       password: newPassword,
//       org_id: parseInt(client),
//       role_id: parseInt(role),
//       contact_no: phone,
//       country_id: parseInt(selectedCountry),
//       designation,
//       is_active: true,
//       // profile_image: profileImage ? profileImage.name : null,
//     };

//     try {
//       const apiUrl = import.meta.env.VITE_API_BASE_URL;
//       const res = await fetch(`${apiUrl}/users`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload),
//       });

//       const result = await res.json();

//       if (res.ok) {
//         setShowPopup(true);
//         setTimeout(() => {
//           navigate("/user");
//         }, 2000); // Wait 2 seconds before navigating
//       } else {
//         alert(result.error || "Error creating user");
//       }
//     } catch (err) {
//       console.error("Submit error:", err);
//       alert("Something went wrong");
//     }
//   };

//   return (
//     <div className="flex flex-col items-start justify-start pt-4 pl-1 2xl:gap-2 2xl:pt-6">
//       {/* Popup */}
//       {showPopup && (
//         <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
//           <div className="bg-[#0c1220] text-white px-10 py-10 rounded-2xl shadow-2xl w-[500px] relative text-center">
//             <span
//               className="absolute top-4 right-6 text-gray-400 text-2xl cursor-pointer"
//               onClick={() => setShowPopup(false)}
//             >
//               ×
//             </span>
//             <div className="bg-green-500 w-14 h-14 mx-auto rounded-full flex items-center justify-center text-white text-2xl mb-6">
//               ✅
//             </div>
//             <h2 className="text-2xl font-semibold mb-2">User Created Successfully</h2>
//             <p className="text-base text-slate-400">Redirecting to user list...</p>
//           </div>
//         </div>
//       )}
//       {/* Header */}
//       <div className="font-bold text-2xl pb-2 pl-5 2xl:text-3xl select-none">
//         <h1>Create User</h1>
//       </div>

//       <form className="w-full p-5" onSubmit={handleSubmit}>
//         <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//           {/* Username */}
//           <div className="mb-4">
//             <label className="block text-sm font-bold mb-2">Username *</label>
//             <input
//               type="text"
//               value={username}
//               onChange={(e) => {
//                 setUsername(e.target.value);
//                 if (e.target.value.trim()) setUsernameError("");
//               }}
//               onBlur={(e) => {
//                 validateUsername(e.target.value);
//                 checkUsernameExists(e.target.value);
//               }}
//               className="bg-transparent shadow border rounded w-full py-2 px-3"
//             />
//             {usernameError && <p className="text-red-500 text-sm">{usernameError}</p>}
//           </div>

//           {/* First Name */}
//           <div className="mb-4">
//             <label className="block text-sm font-bold mb-2">First Name *</label>
//             <input
//               type="text"
//               value={fname}
//               onChange={(e) => {
//                 setFname(e.target.value);
//                 if (e.target.value.trim()) setfnameError("");
//               }}
//               onBlur={(e) => validatefname(e.target.value)}
//               className="bg-transparent shadow border rounded w-full py-2 px-3"
//             />
//             {fnameError && <p className="text-red-500 text-sm">{fnameError}</p>}
//           </div>

//           {/* Last Name */}
//           <div className="mb-4">
//             <label className="block text-sm font-bold mb-2">Last Name *</label>
//             <input
//               type="text"
//               value={lname}
//               onChange={(e) => {
//                 setLname(e.target.value);
//                 if (e.target.value.trim()) setlnameError("");
//               }}
//               onBlur={(e) => validatelname(e.target.value)}
//               className="bg-transparent shadow border rounded w-full py-2 px-3"
//             />
//             {lnameError && <p className="text-red-500 text-sm">{lnameError}</p>}
//           </div>

//           {/* Email */}
//           <div className="mb-4">
//             <label className="block text-sm font-bold mb-2">Email *</label>
//             <input
//               type="email"
//               value={email}
//               onChange={(e) => {
//                 setEmail(e.target.value);
//                 if (e.target.value.trim()) setEmailError("");
//               }}
//               onBlur={(e) => validateEmail(e.target.value)}
//               className="bg-transparent shadow border rounded w-full py-2 px-3"
//             />
//             {emailError && <p className="text-red-500 text-sm">{emailError}</p>}
//             {emailSuccess && !emailError && <p className="text-green-500 text-sm">{emailSuccess}</p>}
//           </div>

//           {/* New Password */}
//           <div className="mb-4">
//             <label className="block text-sm font-bold mb-2">New Password *</label>
//             <input
//               type="password"
//               value={newPassword}
//               onChange={(e) => validateNewPassword(e.target.value)}
//               className="bg-transparent shadow border rounded w-full py-2 px-3"
//             />
//             {newPasswordError && <p className="text-red-500 text-sm">{newPasswordError}</p>}
//             {passwordSuccess && !newPasswordError && <p className="text-green-500 text-sm">{passwordSuccess}</p>}
//           </div>

//           {/* Confirm Password */}
//           <div className="mb-4">
//             <label className="block text-sm font-bold mb-2">Confirm Password *</label>
//             <input
//               type="password"
//               value={confirmPassword}
//               onChange={(e) => {
//                 setConfirmPassword(e.target.value);
//                 validateConfirmPassword(e.target.value);
//               }}
//               onPaste={(e) => {
//                 e.preventDefault();
//                 alert("Pasting is disabled for Confirm Password.");
//               }}
//               className="bg-transparent shadow border rounded w-full py-2 px-3"
//             />
//             {confirmPasswordError && <p className="text-red-500 text-sm">{confirmPasswordError}</p>}
//           </div>

//           {/* Country */}
//           <div className="mb-4">
//             <label className="block text-sm font-bold mb-2">Country *</label>
//             <select
//               value={selectedCountry}
//               onChange={(e) => {
//                 const val = e.target.value;
//                 setSelectedCountry(val);
//                 const selected = countries.find((c) => String(c.country_id) === val);
//                 const code = selected?.country_code || "";
//                 setCountryCode(code);
//                 setPhone(code);
//                 if (val.trim()) setCountryError("");
//               }}
//               onBlur={(e) => validateCountry(e.target.value)}
//               className="border rounded w-full px-4 py-2 border border-gray-600 bg-[#0a101f] hover:bg-[#1a253f] text-white cursor-pointer"
//             >
//               <option value="">-- Select Country --</option>
//               {countries.map((c) => (
//                 <option key={c.country_id} value={c.country_id}>{c.country_name}</option>
//               ))}
//             </select>
//             {countryError && <p className="text-red-500 text-sm">{countryError}</p>}
//           </div>

//           {/* Phone */}
//           <div className="mb-4">
//             <label className="block text-sm font-bold mb-2">Phone *</label>
//             <input
//               type="tel"
//               value={phone}
//               onChange={(e) => {
//                 const input = e.target.value;
//                 if (!input.startsWith(countryCode)) {
//                   setPhone(countryCode);
//                   return;
//                 }
//                 const digits = input.slice(countryCode.length).replace(/\D/g, "");
//                 if (digits.length <= 10) {
//                   setPhone(countryCode + digits);
//                 }
//                 if (digits.trim()) setPhoneError("");
//               }}
//               onBlur={(e) => validatePhone(e.target.value)}
//               className="bg-transparent shadow border rounded w-full py-2 px-3"
//             />
//             {phoneError && <p className="text-red-500 text-sm">{phoneError}</p>}
//           </div>

//           {/* Designation */}
//           <div className="mb-4">
//             <label className="block text-sm font-bold mb-2">Designation</label>
//             <input
//               type="text"
//               value={designation}
//               onChange={(e) => setDesignation(e.target.value)}
//               className="bg-transparent shadow border rounded w-full py-2 px-3"
//             />
//           </div>

//           {/* Role */}
//           <div className="mb-4">
//             <label className="block text-sm font-bold mb-2">User Role *</label>
//             <select
//               value={role}
//               onChange={(e) => setRole(e.target.value)}
//               className="border rounded w-full px-4 py-2 border border-gray-600 bg-[#0a101f] hover:bg-[#1a253f] text-white cursor-pointer"
//             >
//               <option value="">-- Select Role --</option>
//               {roles.map((r) => (
//                 <option key={r.role_id} value={r.role_id}>{r.role_name}</option>
//               ))}
//             </select>
//           </div>

//           {/* Client */}
//           <div className="mb-4">
//             <label className="block text-sm font-bold mb-2">Client *</label>
//             <select
//               value={client}
//               onChange={(e) => setClient(e.target.value)}
//               className="border rounded w-full px-4 py-2 border border-gray-600 bg-[#0a101f] hover:bg-[#1a253f] text-white cursor-pointer"
//             >
//               <option value="">-- Select Client --</option>
//               {clients.map((c) => (
//                 <option key={c.org_id} value={c.org_id}>{c.org_name}</option>
//               ))}
//             </select>
//           </div>

//           {/* Image Upload */}
//           <div className="mb-4">
//             <label className="block text-sm font-bold mb-2">User Profile Image</label>
//             <input
//               type="file"
//               id="user-image"
//               className="hidden"
//               onChange={handleFileChange}
//             />
//             <button
//               type="button"
//               onClick={handleFileInputClick}
//               className="h-[150px] w-full border rounded shadow flex flex-col justify-center items-center"
//             >
//               <FontAwesomeIcon icon={faUpload} size="2x" />
//               <span className="mt-2">Upload Image</span>
//             </button>
//           </div>
//         </div>

//         <div className="flex items-center justify-end mt-6 gap-4">
//           <button
//             type="button"
//             className="px-4 py-2 rounded-lg font-bold bg-yellow-300 text-black"
//             onClick={() => navigate("/users")}
//           >
//             Cancel
//           </button>
//           <button
//             type="submit"
//             className="px-4 py-2 rounded-lg font-bold bg-yellow-300 text-black"
//             onClick={handleSubmit}
//           >
//             Submit
//           </button>

//         </div>

//       </form>
//     </div>
//   );

// };

// export default CreateUser;

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUpload } from "@fortawesome/free-solid-svg-icons";
import { Eye, EyeOff } from "lucide-react"; // or use FontAwesome if preferred

const CreateUser = () => {
  const navigate = useNavigate();
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [username, setUsername] = useState("");
  const [fname, setFname] = useState("");
  const [lname, setLname] = useState("");
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("");
  const [countryCode, setCountryCode] = useState("");
  const [phone, setPhone] = useState("");
  const [designation, setDesignation] = useState("");
  const [role, setRole] = useState("");
  const [client, setClient] = useState("");
  const [profileImage, setProfileImage] = useState(null);

  const [countries, setCountries] = useState([]);
  const [roles, setRoles] = useState([]);
  const [clients, setClients] = useState([]);

  const [usernameError, setUsernameError] = useState("");
  const [fnameError, setfnameError] = useState("");
  const [lnameError, setlnameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [emailSuccess, setEmailSuccess] = useState("");
  const [newPasswordError, setNewPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [confirmPasswordError, setConfirmPasswordError] = useState("");
  const [countryError, setCountryError] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [designationError, setDesignationError] = useState("");
  const [roleError, setRoleError] = useState("");
  const [clientError, setClientError] = useState("");
  const [showPopup, setShowPopup] = useState(false);

  const validateUsername = (value) => {
    if (!value.trim()) setUsernameError("Username is required");
    else setUsernameError("");
  };

  const validatefname = (value) => {
    if (!value.trim()) setfnameError("First name is required");
    else setfnameError("");
  };

  const validatelname = (value) => {
    if (!value.trim()) setlnameError("Last name is required");
    else setlnameError("");
  };
  const validateClient = (value) => {
    if (!value.trim()) setClientError("client name is required");
    else setClientError("");
  };
  const validateRole = (value) => {
    if (!value.trim()) setRoleError("Role is required");
    else setRoleError("");
  };
  const validateDesignation = (value) => {
    if (!value.trim()) setDesignationError("Designation is required");
    else setDesignationError("");
  };
  const validateEmail = (value) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!value.trim()) {
      setEmailError("Email is required");
      setEmailSuccess("");
    } else if (value !== value.toLowerCase()) {
      setEmailError("Email must be in lowercase");
      setEmailSuccess("");
    } else if (!emailRegex.test(value)) {
      setEmailError("Invalid email format");
      setEmailSuccess("");
    } else {
      setEmailError("");
      setEmailSuccess("Email is valid");
    }
  };

  const validateNewPassword = (value) => {
    if (!value.trim()) {
      setNewPasswordError("New password is required");
      setPasswordSuccess("");
    } else if (value.length < 8) {
      setNewPasswordError("Password must be at least 8 characters long");
      setPasswordSuccess("");
    } else {
      const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/;
      if (!strongPasswordRegex.test(value)) {
        setNewPasswordError("Password must include uppercase, lowercase, number & special character");
        setPasswordSuccess("");
      } else {
        setNewPasswordError("");
        setPasswordSuccess("✓ Strong Password");
      }
    }

    const confirmPasswordValue = document.getElementById("confirmPassword")?.value.trim();
    if (confirmPasswordValue) {
      validateConfirmPassword(confirmPasswordValue);
    }
  };

  const validateConfirmPassword = (value) => {
    const newPasswordValue = document.getElementById("newPassword")?.value.trim();
    if (!value.trim()) {
      setConfirmPasswordError("Confirm password is required");
    } else if (value !== newPasswordValue) {
      setConfirmPasswordError("Passwords do not match");
    } else {
      setConfirmPasswordError("");
    }
  };

  const validateCountry = (value) => {
    if (!value.trim()) setCountryError("Country is required");
    else setCountryError("");
  };

  const validatePhone = (value) => {
    const numberPart = value.replace(countryCode, "").replace(/\D/g, "");
    if (!numberPart.trim()) setPhoneError("Phone is required");
    else if (numberPart.length !== 10) setPhoneError("Phone must be 10 digits");
    else setPhoneError("");
  };

  const checkUsernameExists = async (value) => {
    if (!value.trim()) return;
    try {
      const apiUrl = import.meta.env.VITE_API_BASE_URL;
      const response = await fetch(`${apiUrl}/users`);
      const data = await response.json();
      const exists = data.some((user) => user.username === value);
      if (exists) {
        setUsernameError("Username already exists");
      }
    } catch (err) {
      console.error("Error checking username:", err);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const apiUrl = import.meta.env.VITE_API_BASE_URL;
        const [orgRes, rolesRes, countriesRes] = await Promise.all([
          fetch(`${apiUrl}/organizations`),
          fetch(`${apiUrl}/roles`),
          fetch(`${apiUrl}/countries`)
        ]);

        const [orgData, roleData, countryData] = await Promise.all([
          orgRes.json(),
          rolesRes.json(),
          countriesRes.json()
        ]);

        setClients(orgData);
        setRoles(roleData);
        setCountries(countryData);
      } catch (error) {
        console.error("Fetch error:", error);
      }
    };
    fetchData();
  }, []);

  const handleFileInputClick = () => document.getElementById("user-image").click();
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setProfileImage(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    validateUsername(username);
    validatefname(fname);
    validatelname(lname);
    validateEmail(email);
    validateNewPassword(newPassword);
    validateConfirmPassword(confirmPassword);
    validateCountry(selectedCountry);
    validatePhone(phone);
    validateRole(role);
    validateClient(client);
    validateDesignation(designation);

    if (
      usernameError || fnameError || lnameError || emailError || newPasswordError ||
      confirmPasswordError || countryError || phoneError || designationError || roleError || clientError
    ) return;

    if (
      !username || !fname || !lname || !email || !newPassword || !confirmPassword ||
      !selectedCountry || !phone || !role || !client || !designation
    ) {
      // alert("All fields marked * are required");
      return;
    }

    const payload = {
      username,
      fname,
      lname,
      email,
      password: newPassword,
      org_id: parseInt(client),
      role_id: parseInt(role),
      contact_no: phone,
      country_id: parseInt(selectedCountry),
      designation,
      is_active: true,
    };

    try {
      const apiUrl = import.meta.env.VITE_API_BASE_URL;
      const res = await fetch(`${apiUrl}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await res.json();

      if (res.ok) {
        setShowPopup(true);
        setTimeout(() => {
          navigate("/user");
        }, 2000); // Wait 2 seconds before navigating
      } else {
        alert(result.error || "Error creating user");
      }
    } catch (err) {
      console.error("Submit error:", err);
      alert("Something went wrong");
    }
  };

  return (
    <div className="flex flex-col items-start justify-start pt-4 pl-1 2xl:gap-2 2xl:pt-6">
      {/* Popup */}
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
            <h2 className="text-2xl font-semibold mb-2">User Created Successfully</h2>
            <p className="text-base text-slate-400">Redirecting to user list...</p>
          </div>
        </div>
      )}
      {/* Header */}
      <div className="font-bold text-2xl pb-2 pl-5 2xl:text-3xl select-none">
        <h1>Create User</h1>
      </div>

      <form className="w-full p-5" onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Username */}
          <div className="mb-4">
            <label className="block text-sm font-bold mb-2">Username *</label>
            <input
              type="text"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (e.target.value.trim()) setUsernameError("");
              }}
              onBlur={(e) => {
                validateUsername(e.target.value);
                checkUsernameExists(e.target.value);
              }}
              className="bg-transparent shadow border rounded w-full py-2 px-3"
            />
            {usernameError && <p className="text-red-500 text-sm">{usernameError}</p>}
          </div>

          {/* First Name */}
          <div className="mb-4">
            <label className="block text-sm font-bold mb-2">First Name *</label>
            <input
              type="text"
              value={fname}
              onChange={(e) => {
                setFname(e.target.value);
                if (e.target.value.trim()) setfnameError("");
              }}
              onBlur={(e) => validatefname(e.target.value)}
              className="bg-transparent shadow border rounded w-full py-2 px-3"
            />
            {fnameError && <p className="text-red-500 text-sm">{fnameError}</p>}
          </div>

          {/* Last Name */}
          <div className="mb-4">
            <label className="block text-sm font-bold mb-2">Last Name *</label>
            <input
              type="text"
              value={lname}
              onChange={(e) => {
                setLname(e.target.value);
                if (e.target.value.trim()) setlnameError("");
              }}
              onBlur={(e) => validatelname(e.target.value)}
              className="bg-transparent shadow border rounded w-full py-2 px-3"
            />
            {lnameError && <p className="text-red-500 text-sm">{lnameError}</p>}
          </div>

          {/* Email */}
          <div className="mb-4">
            <label className="block text-sm font-bold mb-2">Email *</label>
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (e.target.value.trim()) setEmailError("");
              }}
              onBlur={(e) => validateEmail(e.target.value)}
              className="bg-transparent shadow border rounded w-full py-2 px-3"
            />
            {emailError && <p className="text-red-500 text-sm">{emailError}</p>}
            {emailSuccess && !emailError && <p className="text-green-500 text-sm">{emailSuccess}</p>}
          </div>

          {/* New Password */}
          <div className="text-white relative">
            <label className="block text-start text-sm mb-2" htmlFor="newPassword">
              New Password *
            </label>
            <input
              id="newPassword"
              type={showNewPassword ? "text" : "password"}
              value={newPassword}
              className="bg-transparent shadow border rounded w-full py-2 px-3"
              placeholder="Enter a new password"
              onChange={(e) => {
                const value = e.target.value;
                setNewPassword(value);
                validateNewPassword(value);
              }}
              onBlur={(e) => validateNewPassword(e.target.value)}
            />
            {newPassword && (
              <span
                className="absolute right-3 top-10 text-gray-600 cursor-pointer select-none"
                onClick={() => setShowNewPassword(!showNewPassword)}
              >
                {showNewPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </span>
            )}
            {newPasswordError ? (
              <p className="text-red-500 text-sm mt-1">{newPasswordError}</p>
            ) : newPassword && (
              <p className="text-green-500 text-sm mt-1">{passwordSuccess}</p>
            )}
          </div>


          {/* Confirm Password */}
          <div className="text-white relative">
            <label className="block text-start text-sm mb-2" htmlFor="confirmPassword">
              Confirm Password *
            </label>
            <input
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              className="bg-transparent shadow border rounded w-full py-2 px-3"
              placeholder="Confirm your password"
              onChange={(e) => {
                const value = e.target.value;
                setConfirmPassword(value);
                validateConfirmPassword(value);
              }}
              onPaste={(e) => {
                e.preventDefault();
                alert("Pasting is disabled for Confirm Password.");
              }}
              onBlur={(e) => validateConfirmPassword(e.target.value)}
            />
            {confirmPassword && (
              <span
                className="absolute right-3 top-10 text-gray-600 cursor-pointer select-none"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </span>
            )}
            {confirmPasswordError ? (
              <p className="text-red-500 text-sm mt-1">{confirmPasswordError}</p>
            ) : confirmPassword && (
              <p className="text-green-500 text-sm mt-1">✓ Passwords Match</p>
            )}
          </div>


          {/* Country */}
          <div className="mb-4">
            <label className="block text-sm font-bold mb-2">Country *</label>
            <select
              value={selectedCountry}
              onChange={(e) => {
                const val = e.target.value;
                setSelectedCountry(val);
                const selected = countries.find((c) => String(c.country_id) === val);
                const code = selected?.country_code || "";
                setCountryCode(code);
                setPhone(code);
                if (val.trim()) setCountryError("");
              }}
              onBlur={(e) => validateCountry(e.target.value)}
              className="border rounded w-full px-4 py-2 border border-gray-600 bg-[#0a101f] hover:bg-[#1a253f] text-white cursor-pointer"
            >
              <option value="">-- Select Country --</option>
              {countries.map((c) => (
                <option key={c.country_id} value={c.country_id}>{c.country_name}</option>
              ))}
            </select>
            {countryError && <p className="text-red-500 text-sm">{countryError}</p>}
          </div>

          {/* Phone */}
          <div className="mb-4">
            <label className="block text-sm font-bold mb-2">Phone *</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => {
                const input = e.target.value;
                if (!input.startsWith(countryCode)) {
                  setPhone(countryCode);
                  return;
                }
                const digits = input.slice(countryCode.length).replace(/\D/g, "");
                if (digits.length <= 10) {
                  setPhone(countryCode + digits);
                }
                if (digits.trim()) setPhoneError("");
              }}
              onBlur={(e) => validatePhone(e.target.value)}
              className="bg-transparent shadow border rounded w-full py-2 px-3"
            />
            {phoneError && <p className="text-red-500 text-sm">{phoneError}</p>}
          </div>

          {/* Designation */}
          <div className="mb-4">
            <label className="block text-sm font-bold mb-2">Designation</label>
            <input
              type="text"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              onBlur={(e) => validateDesignation(e.target.value)}
              className="bg-transparent shadow border rounded w-full py-2 px-3"
            />
            {designationError && <p className="text-red-500 text-sm">{designationError}</p>}
          </div>

          {/* Role */}
          <div className="mb-4">
            <label className="block text-sm font-bold mb-2">User Role *</label>
            <select
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                validateRole(e.target.value);
              }}
              onBlur={(e) => validateRole(e.target.value)}
              className="border rounded w-full px-4 py-2 border border-gray-600 bg-[#0a101f] hover:bg-[#1a253f] text-white cursor-pointer"
            >
              <option value="">-- Select Role --</option>
              {roles.map((r) => (
                <option key={r.role_id} value={r.role_id}>{r.role_name}</option>
              ))}
            </select>
            {roleError && <p className="text-red-500 text-sm">{roleError}</p>}
          </div>

          {/* Client */}
          <div className="mb-4">
            <label className="block text-sm font-bold mb-2">Client *</label>
            <select
              value={client}
              onChange={(e) => {
                setClient(e.target.value);
                validateClient(e.target.value);
              }}
              onBlur={(e) => validateClient(e.target.value)}
              className="border rounded w-full px-4 py-2 border border-gray-600 bg-[#0a101f] hover:bg-[#1a253f] text-white cursor-pointer"
            >
              <option value="">-- Select Client --</option>
              {clients.map((c) => (
                <option key={c.org_id} value={c.org_id}>{c.org_name}</option>
              ))}
            </select>
            {clientError && <p className="text-red-500 text-sm">{clientError}</p>}
          </div>

          {/* Image Upload */}
          <div className="mb-4">
            <label className="block text-sm font-bold mb-2">User Profile Image</label>
            <input
              type="file"
              id="user-image"
              className="hidden"
              onChange={handleFileChange}
            />
            <button
              type="button"
              onClick={handleFileInputClick}
              className="h-[150px] w-full border rounded shadow flex flex-col justify-center items-center"
            >
              <FontAwesomeIcon icon={faUpload} size="2x" />
              <span className="mt-2">Upload Image</span>
            </button>
          </div>
        </div>

        <div className="flex items-center justify-end mt-6 gap-4">
          <button
            type="button"
            className="px-4 py-2 rounded-lg font-bold bg-yellow-300 text-black"
            onClick={() => navigate("/user")}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg font-bold bg-yellow-300 text-black"
            onClick={handleSubmit}
          >
            Submit
          </button>

        </div>

      </form>
    </div>
  );

};

export default CreateUser;
