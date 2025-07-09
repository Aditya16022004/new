
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

const EditUser = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const countryCode = "+91"; // Set your default country code here
  const [user, setUser] = useState({
    username: "",
    fname: "",
    lname: "",
    email: "",
    contact_no: "",
    designation: "",
    org_name: "",
    role_name: "",
    country_name: "",
    is_active: true, // Default to active
    created_by: localStorage.getItem("userId") || "system", // Default to
  });
  const [orgs, setOrgs] = useState([]);
  const [roles, setRoles] = useState([]);
  const [countries, setCountries] = useState([]);
  const [error, setError] = useState(null);
  const [showPopup, setShowPopup] = useState(false);

  // ✅ Error States
  const [usernameError, setUsernameError] = useState("");
  const [fnameError, setfnameError] = useState("");
  const [lnameError, setlnameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [emailSuccess, setEmailSuccess] = useState("");


  useEffect(() => {
    const fetchUser = async () => {
      try {
        const apiURL = import.meta.env.VITE_API_BASE_URL;
        const response = await fetch(`${apiURL}/users/${id}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        if (!response.ok) throw new Error("Failed to fetch user");
        const data = await response.json();
        setUser(data);

      } catch (err) {
        setError(err.message);

      }
    };

    const fetchDropdowns = async () => {
      try {
        const apiURL = import.meta.env.VITE_API_BASE_URL;
        const [orgsRes, rolesRes, countriesRes] = await Promise.all([
          fetch(`${apiURL}/organizations`, {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
          }),
          fetch(`${apiURL}/roles`, {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
          }),
          fetch(`${apiURL}/countries`, {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
          }),
        ]);
        if (!orgsRes.ok || !rolesRes.ok || !countriesRes.ok) throw new Error("Failed to fetch dropdowns");
        setOrgs(await orgsRes.json());
        setRoles(await rolesRes.json());
        setCountries(await countriesRes.json());
      } catch (err) {
        setError(err.message);
      }
    };

    fetchUser();
    fetchDropdowns();
  }, [id]);

  // ✅ Validations
  const validateUsername = async (value) => {
    const trimmedValue = value.trim();

    if (!trimmedValue) {
      setUsernameError("Username is required");
      return false;
    }

    try {
      const apiUrl = import.meta.env.VITE_API_BASE_URL;
      const res = await fetch(`${apiUrl}/users`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      const users = await res.json();

      const currentUserId = id; // From useParams

      const exists = users.some(
        (u) => u.username === trimmedValue && String(u.id) !== String(currentUserId)
      );

      if (exists) {
        setUsernameError("Username already exists");
        return false;
      } else {
        setUsernameError("");
        return true;
      }
    } catch (err) {
      console.error("Username check failed", err);
      return false;
    }
  };


  const validatefname = (value) => {
    if (!value.trim()) setfnameError("First name is required");
    else setfnameError("");
  };

  const validatelname = (value) => {
    if (!value.trim()) setlnameError("Last name is required");
    else setlnameError("");
  };

  const validateEmail = (value) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!value.trim()) {
      setEmailError("Email is required");
      setEmailSuccess("");
    } else if (value !== value.toLowerCase()) {
      setEmailError("Email must be lowercase");
      setEmailSuccess("");
    } else if (!emailRegex.test(value)) {
      setEmailError("Invalid email format");
      setEmailSuccess("");
    } else {
      setEmailError("");
      setEmailSuccess("Email is valid");
    }
  };


  const validatePhone = (value) => {
    const numberPart = value.replace(countryCode, "").replace(/\D/g, "");
    if (!numberPart.trim()) setPhoneError("Phone is required");
    else if (numberPart.length !== 10) setPhoneError("Phone must be 10 digits");
    else setPhoneError("");
  };




  const handleChange = async (e) => {
    const { name, value } = e.target;
    setUser((prev) => ({ ...prev, [name]: value }));

    switch (name) {
      case "username":
        await validateUsername(value);
        break;
      case "fname":
        validatefname(value);
        break;
      case "lname":
        validatelname(value);
        break;
      case "email":
        validateEmail(value);
        break;
      case "contact_no":
        validatePhone(value);
        break;
      default:
        break;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Wait for username validation result directly
    const isUsernameValid = await validateUsername(user.username);
    validatefname(user.fname);
    validatelname(user.lname);
    validateEmail(user.email);
    validatePhone(user.contact_no);

    const requiredFields = [
      { field: user.username, name: "Username" },
      { field: user.fname, name: "First Name" },
      { field: user.lname, name: "Last Name" },
      { field: user.email, name: "Email" },
      { field: user.contact_no, name: "Contact Number" },
      { field: user.org_name, name: "Organization" },
      { field: user.role_name, name: "Role" },
      { field: user.country_name, name: "Country" },
      { field: user.is_active ? "active" : "inactive", name: "Status" },
    ];

    const missingFields = requiredFields.filter((f) => !f.field || f.field.trim() === "");

    // Also check for other errors manually
    const hasErrors =
      missingFields.length > 0 ||
      !isUsernameValid ||
      fnameError ||
      lnameError ||
      emailError ||
      phoneError;

    if (hasErrors) {
      alert("Please fill all required fields correctly.");
      return;
    }

    try {
      const apiURL = import.meta.env.VITE_API_BASE_URL;

      const payload = {
        ...user,
        contact_no: user.contact_no.startsWith(countryCode)
          ? user.contact_no.replace(countryCode, "")
          : user.contact_no,
      };

      const response = await fetch(`${apiURL}/users/${id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Failed to update user");

      setShowPopup(true);
      setTimeout(() => navigate("/user"), 1000);
    } catch (err) {
      setError(err.message);
    }
  };




  if (error) return <div>{error}</div>;

  return (
    <div className="flex-1 overflow-y-auto pt-4 w-full px-4">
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
            <h2 className="text-2xl font-semibold mb-2">User Updated Successfully</h2>
            <p className="text-base text-slate-400">Redirecting to user list...</p>
          </div>
        </div>
      )}
      <h2 className="text-2xl font-bold text-white mb-4">Edit User</h2>
      <form onSubmit={handleSubmit} className="bg-[#0f172b] p-6 rounded-lg text-white">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block mb-1">Username <span className="text-red-500">*</span></label>
            <input
              type="text"
              name="username"
              value={user.username}
              onChange={handleChange}
              className="w-full px-4 py-2 rounded-md border border-gray-600 bg-[#0a101f] text-white"
              required
            />
            {usernameError && <p className="text-red-500 text-sm mt-1">{usernameError}</p>}
          </div>
          <div>
            <label className="block mb-1">First Name <span className="text-red-500">*</span></label>
            <input
              type="text"
              name="fname"
              value={user.fname}
              onChange={handleChange}
              className="w-full px-4 py-2 rounded-md border border-gray-600 bg-[#0a101f] text-white"
              required
            />
            {fnameError && <p className="text-red-500 text-sm mt-1">{fnameError}</p>}
          </div>
          <div>
            <label className="block mb-1">Last Name <span className="text-red-500">*</span></label>
            <input
              type="text"
              name="lname"
              value={user.lname}
              onChange={handleChange}
              className="w-full px-4 py-2 rounded-md border border-gray-600 bg-[#0a101f] text-white"
              required
            />
            {lnameError && <p className="text-red-500 text-sm mt-1">{lnameError}</p>}
          </div>
          <div>
            <label className="block mb-1">Email <span className="text-red-500">*</span></label>
            <input
              type="email"
              name="email"
              value={user.email}
              onChange={handleChange}
              className="w-full px-4 py-2 rounded-md border border-gray-600 bg-[#0a101f] text-white"
              required
            />
            {emailError && <p className="text-red-500 text-sm mt-1">{emailError}</p>}
            {!emailError && emailSuccess && (
              <p className="text-green-500 text-sm mt-1">{emailSuccess}</p>
            )}

          </div>
          <div>
            <label className="block mb-1">Contact Number <span className="text-red-500">*</span></label>
            <input
              type="text"
              name="contact_no"
              value={user.contact_no}
              onChange={(e) => {
                const input = e.target.value;
                if (!input.startsWith(countryCode)) {
                  setUser((prev) => ({ ...prev, contact_no: countryCode }));
                  return;
                }
                const digits = input.slice(countryCode.length).replace(/\D/g, "");
                if (digits.length <= 10) {
                  setUser((prev) => ({ ...prev, contact_no: countryCode + digits }));
                }
                if (digits.trim()) setPhoneError("");
              }}
              onBlur={(e) => validatePhone(e.target.value)}
              className="bg-transparent shadow border rounded w-full py-2 px-3"
            />
            {phoneError && <p className="text-red-500 text-sm">{phoneError}</p>}
          </div>
          <div>
            <label className="block mb-1">Designation</label>
            <input
              type="text"
              name="designation"
              value={user.designation}
              onChange={handleChange}
              className="w-full px-4 py-2 rounded-md border border-gray-600 bg-[#0a101f] text-white"
            />
          </div>
          <div>
            <label className="block mb-1">Organization <span className="text-red-500">*</span></label>
            <select
              name="org_name"
              value={user.org_name}
              onChange={handleChange}
              className="w-full px-4 py-2 rounded-md border border-gray-600 bg-[#0a101f] text-white"
              required
            >
              <option value="">Select Organization</option>
              {orgs.map((org) => (
                <option key={org.org_name} value={org.org_name}>
                  {org.org_name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block mb-1">Role <span className="text-red-500">*</span></label>
            <select
              name="role_name"
              value={user.role_name}
              onChange={handleChange}
              className="w-full px-4 py-2 rounded-md border border-gray-600 bg-[#0a101f] text-white"
              required
            >
              <option value="">Select Role</option>
              {roles.map((role) => (
                <option key={role.role_name} value={role.role_name}>
                  {role.role_name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block mb-1">Country <span className="text-red-500">*</span></label>
            <select
              name="country_name"
              value={user.country_name}
              onChange={handleChange}
              className="w-full px-3 py-2 rounded-md border border-gray-600 bg-[#0a101f] text-white"
              required
            >
              <option value="">Select Country</option>
              {countries.map((country) => (
                <option key={country.country_name} value={country.country_name}>
                  {country.country_name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block mb-1">
              Status <span className="text-red-500">*</span>
            </label>
            <select
              name="is_active"
              value={user.is_active ? "active" : "inactive"}
              onChange={(e) =>
                setUser((prev) => ({
                  ...prev,
                  is_active: e.target.value === "active",
                }))
              }
              className="w-full px-4 py-2 rounded-md border border-gray-600 bg-[#0a101f] text-white"
              required
            >
              <option value="">Select Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

        </div>
        {error && <p className="text-red-500 mt-4">{error}</p>}
        <div className="flex justify-end gap-2 mt-6">
          <button
            type="button"
            onClick={() => navigate("/user")}
            className="bg-[#D2DE07] text-black px-4 py-2 rounded lg font-bold"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="bg-[#D2DE07] text-black px-4 py-2 rounded lg font-bold"
            onClick={() => handleSubmit()}
          >
            Submit
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditUser;


