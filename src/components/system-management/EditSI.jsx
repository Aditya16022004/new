import { faChevronDown, faUpload } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
 
import axios from "axios";
 
const EditSI = () => {
  const { siId } = useParams();
  const navigate = useNavigate();
 
  const [si, setSi] = useState({
    siName: "",
  status: "Inactive",
  logoUrl: "",
  country_id: "", // only if used
  });
 
  const [logoPreview, setLogoPreview] = useState(null);
  const [originalSI, setOriginalSI] = useState(null);
  const [countries, setCountries] = useState([]);
  const [errors, setErrors] = useState({});
  // Popup state
  const [popup, setPopup] = useState({ message: "", type: "" });
  const [showPopup, setShowPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");
 
  useEffect(() => {
    // Fetch the client details based on clientId
    const fetchSI = async () => {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/si/${siId}`,
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              Authorization: localStorage.getItem("token") || sessionStorage.getItem("token"),
            },
          }
        );
        const data = await res.json();
   
        // Map the API response to your local state format
        const mappedSI = {
          siName: data.siName || data.si_name,
          status: data.status || (data.is_active ? "Active" : "Inactive"),
          logoUrl: data.logoUrl || data.logo_url,
          country_id: data.country_id,
        };
   
        setSi(mappedSI);
        setOriginalSI(mappedSI);
      } catch (error) {
        console.error("Error fetching si:", error);
      }
    };
   
    // Fetch list of countries from backend
    const fetchCountries = async () => {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/countries`
        );
        const data = await res.json();
        setCountries(data); // *** set countries list [{country_id, country_name}, ...]
      } catch (error) {
        console.error("Error fetching countries:", error);
      }
    };
 
    fetchSI();
    fetchCountries();
  }, [siId]);
 
  // Auto-hide popup after 3 seconds
  useEffect(() => {
    if (popup.message) {
      const timer = setTimeout(() => {
        setPopup({ message: "", type: "" });
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [popup.message]);
 
  // Compare if any field changed
  const isSIChanged = () => {
    if (!originalSI) return false;
 
    const keysToCheck = [
      "siName",
     
      "status",
      "logoUrl",
     
      "country_id",
    ];
 
    return keysToCheck.some(
      (key) =>
        (si[key] ?? "").toString().trim() !==
        (originalSI[key] ?? "").toString().trim()
    );
  };
 
  const handleInputChange = async (e) => {
    const { name, value } = e.target;
 
    // Update local state
    setSi((prevSI) => ({
      ...prevSI,
      [name === "si_name" ? "siName" : name]: value,
    }));
 
    // Only validate SI name on blur/change
    if (name === "si_name") {
      if (value.trim() === "") return;
 
      try {
        const apiURL = import.meta.env.VITE_API_BASE_URL;
        const res = await axios.get(`${apiURL}/check-name-si`, {
          params: { si_name: name },
          headers: {
            "Content-Type": "application/json",
            Authorization:
              localStorage.getItem("token") || sessionStorage.getItem("token"),
          },
        });
        const data = res.data;
 
        if (data.exists) {
          setErrors((prev) => ({
            ...prev,
            si_name: "SI name already exists.",
          }));
          setPopup({ message: "SI name already exists.", type: "error" });
        } else {
          setErrors((prev) => ({ ...prev, si_name: null }));
        }
      } catch (err) {
        console.error("Error checking si name:", err);
      }
    }
  };
 
  const handleFileInputChange = (e) => {
    // setClient({
    //   ...client,
    //   clientLogo: e.target.files[0],
    // });
    const file = e.target.files[0];
    if (file) {
      // Create preview URL for the selected file
      const previewUrl = URL.createObjectURL(file);
      setLogoPreview(previewUrl);
 
      // Save the file object to client state (for upload)
      setSI((prevSI) => ({
        ...prevSI,
        logo_file: file, // store file separately
      }));
    }
  };
 
  const handleFileInputClick = () => {
    document.getElementById("si-logo").click();
  };
 
  const handleSubmit = async (e) => {
    e.preventDefault();
 
    // Check for unchanged data
    const isChanged = Object.keys(si).some(
      (key) => si[key] !== originalSI[key]
    );
    if (!isChanged) {
      //alert("No changes made.");
      //setPopup({ message: "No changes made.", type: "info" });
      setPopupMessage("No changes made.");
      setShowPopup(true);
      return;
    }
 
    if (errors.si_name) {
      setPopup({
        message: "Please fix validation errors before submitting.",
        type: "error",
      });
      return;
    }
 
    const payload = {
      si_name: si.siName,
      is_active: si.status === "Active" || si.is_active === true,
      logo_url: si.logoUrl,
     
     
      country_id: si.country_id,
    };
    console.log("Payload sent for update:", payload);
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/si/${siId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `${localStorage.getItem("token") || sessionStorage.getItem("token")}`,
          },
          body: JSON.stringify(payload),
        }
      );
 
      if (!res.ok) {
        let errMsg = "Update failed";
        try {
          const text = await res.text(); // read raw text first
          if (text) {
            const errData = JSON.parse(text); // parse only if text exists
            errMsg = errData.message || errMsg;
          }
        } catch {
          // ignore parse errors or empty body
        }
        throw new Error(errMsg);
      }
      //setPopup({ message: "Client updated successfully!", type: "success" });
 
      // alert("Client updated successfully!");
      //navigate("/client");
      setPopupMessage("SI updated successfully!");
      setShowPopup(true);
      setTimeout(() => {
        navigate("/system-management");
      }, 2000); // Navigate after popup shows
    } catch (err) {
      console.error("Update failed:", err);
      setPopup({ message: err.message, type: "error" });
    }
  };
 
  return (
    <div className="flex flex-col items-start justify-start pt-4 pl-1 2xl:gap-2 2xl:pt-6">
      <div className="font-bold text-2xl pb-2 pl-5 2xl:text-3xl select-none">
        <h1>Edit SI</h1>
      </div>
 
      {/* Popup Toast */}
      {popup.message && (
        <div
          className={`fixed bottom-5 right-5 p-4 rounded shadow-lg text-white z-50 ${popup.type === "success"
            ? "bg-green-600"
            : popup.type === "error"
              ? "bg-red-600"
              : "bg-gray-600"
            } flex items-center space-x-4`}
        >
 
          <span>{popup.message}</span>
          <button
            className="font-bold ml-4"
            onClick={() => setPopup({ message: "", type: "" })}
            aria-label="Close notification"
          >
            ✕
          </button>
        </div>
      )}
      <form className="w-full p-5" onSubmit={handleSubmit}>
        <div className="grid grid-cols-3 gap-4">
          <div className="mb-4">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="si-logo"
            >
              SI Logo
            </label>
            <input
              type="file"
              id="si-logo"
              accept="image/*"
              name="logo_url"
              className="hidden"
              // value={client.logo_url}
              onChange={handleFileInputChange}
            />
 
            <div
              className="relative w-full h-[180px] border border-gray-400 rounded flex items-center justify-center cursor-pointer group overflow-hidden"
              onClick={handleFileInputClick}
              title="Upload Logo"
            >
              {logoPreview || si.logo_url ? (
                <img
                  src={logoPreview || si.logo_url}
                  alt="SI Logo"
                  className="w-full h-full object-contain"
                />
              ) : (
                <div className="flex flex-col items-center text-gray-500 group-hover:text-gray-700">
                  <FontAwesomeIcon icon={faUpload} size="2x" />
                  <span className="mt-2">Upload Logo</span>
                </div>
              )}
              <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-full mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black text-white text-xs rounded px-2 py-1 z-10">
                Upload Logo
              </div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
 
          <div className="mb-4">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="si-name"
            >
              SI Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="si-name"
              name="si_name"
              value={si.siName}
              onChange={handleInputChange}
              readOnly
              className="bg-transparent shadow appearance-none border rounded w-full py-2 px-3 text-white-700 leading-tight focus:outline-none focus:shadow-outline"
            />
            <p className="text-gray-500 text-xs mt-1">SI Name cannot be edited.</p>
            {errors.si_name && (
              <p className="text-red-500 text-sm mt-1">{errors.si_name}</p>
            )}
          </div>
       
          <div className="mb-4">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="si-status"
            >
              Status
            </label>
            <div className="relative">
              <select
                id="si-status"
                name="status"
                value={si.status}
                onChange={handleInputChange}
                className="shadow appearance-none border rounded w-full py-2 px-3 text-white-700 leading-tight focus:outline-none focus:shadow-outline bg-transparent"
              >
                <option>Active</option>
                <option>Inactive</option>
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                <FontAwesomeIcon
                  icon={faChevronDown}
                  className="text-gray-700"
                />
              </div>
            </div>
          </div>
          {/* Line 2 */}
         
       
     
         
 
          {/* Line 3 */}
         
         
          {/* <div className="mb-4">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="country"
            >
              Country
            </label>
 
            <div className="relative">
              <select
                id="country"
                name="country_id"
                value={si.country_id || ""} // *** controlled select input with fallback to ""
                onChange={handleInputChange}
                className="bg-transparent shadow appearance-none border rounded w-full py-2 px-3 text-white-700 leading-tight focus:outline-none focus:shadow-outline"
              >
                <option value="">Select Country</option>
                {countries.map((c) => (
                  <option key={c.country_id} value={c.country_id}>
                    {c.country_name}
                  </option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                <FontAwesomeIcon
                  icon={faChevronDown}
                  className="text-gray-700"
                />
              </div>
            </div>
          </div> */}
        </div>
        <div className="flex items-center justify-end">
          <div className="p-3">
            <button
              type="button"
              className="font-bold px-4 py-2 text-black rounded-lg hover:opacity-90 transition duration-300"
              style={{ backgroundColor: "#D2DE07" }}
              onClick={() => navigate("/system-management")}
            >
              Cancel
            </button>
          </div>
          <div>
            <button
              type="submit"
              className="font-bold px-4 py-2 text-black rounded-lg hover:opacity-90 transition duration-300"
              style={{ backgroundColor: "#D2DE07" }}
            >
              Save Changes
            </button>
          </div>
        </div>
      </form>
      {/* Popup Modal */}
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
            <h2 className="text-2xl font-semibold mb-2">{popupMessage}</h2>
            <p className="text-base text-slate-400">
              {popupMessage === "SI updated successfully!"
                ? "Redirecting to SI list..."
                : ""}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
 
export default EditSI   ;
 