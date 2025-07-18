
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

const LocationForm = () => {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const apiUrl = import.meta.env.VITE_API_BASE_URL;

  const [formData, setFormData] = useState({
    branch_code: "",
    loc_name: "",
    site_person_name: "",
    site_person_contact: "",
    site_person_email: "",
    latitude: "",
    longitude: "",
    org_id: "",
    country_id: "",
    region_id: "",
    state_id: "",
    city_id: "",
    loc_type_id: "",
    working_hours: "",
    checklist: "",
    is_active: true
  });

  const [address, setAddress] = useState("");
  const [addressError, setAddressError] = useState("");

  const [errors, setErrors] = useState({});
  const [countries, setCountries] = useState([]);
  const [regions, setRegions] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [clients, setClients] = useState([]);
  const [locationTypes, setLocationTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPopup, setShowPopup] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [validationPopup, setValidationPopup] = useState(false);
  const [statusError, setStatusError] = useState("");
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [countryRes, clientRes, typeRes] = await Promise.all([
          fetch(`${apiUrl}/countries`),
          fetch(`${apiUrl}/client`, {
            headers: {
              Authorization: `${localStorage.getItem("token") || sessionStorage.getItem("token")}`,
            },
          }),
          fetch(`${apiUrl}/location-types`),
        ]);

        const [countryData, clientData, typeData] = await Promise.all([
          countryRes.json(),
          clientRes.json(),
          typeRes.json(),
        ]);

        setCountries(countryData);
        setClients(clientData);
        setLocationTypes(typeData);
      } catch (err) {
        console.error("Error fetching initial data:", err);
      }
    };
    fetchInitialData();
  }, []);

  useEffect(() => {
    const fetchLocation = async () => {
      try {
        const res = await axios.get(`${apiUrl}/location/${id}`
        );
        const data = res.data;

        if (isEditMode) {
          setFormData({
            branch_code: data.branch_code || "",
            loc_name: data.loc_name,
            site_person_name: data.contact_person_name,
            site_person_contact: data.contact_person_mobile,
            site_person_email: data.contact_person_email,
            latitude: data.geo_lat,
            longitude: data.geo_long,
            loc_type_id: data.loc_type_id,
            org_id: data.org_id,
            country_id: data.country_id,
            region_id: data.region_id,
            state_id: data.state_id,
            city_id: data.city_id,
            working_hours: "",
            checklist: "",
            is_active: data.is_active ?? true,
          });
          setAddress(data.loc_address || "");
        }

        await fetchRegions(data.country_id).then(() => {
          setFormData((prev) => ({ ...prev, region_id: data.region_id }));
        });
        await fetchStates(data.region_id).then(() => {
          setFormData((prev) => ({ ...prev, state_id: data.state_id }));
        });
        await fetchCities(data.state_id).then(() => {
          setFormData((prev) => ({ ...prev, city_id: data.city_id }));
        });


        setLoading(false);
      } catch (err) {
        console.error("Error loading location:", err);
      }
    };

    if (isEditMode) {
      fetchLocation();
    } else {
      setLoading(false);
    }
  }, [id]);

  const fetchRegions = async (countryId) => {
    const res = await fetch(`${apiUrl}/regions/${countryId}`);
    const data = await res.json();
    setRegions(data);
  };

  const fetchStates = async (regionId) => {
    const res = await fetch(`${apiUrl}/states/${regionId}`);
    const data = await res.json();
    setStates(data);
  };

  const fetchCities = async (stateId) => {
    const res = await fetch(`${apiUrl}/cities/${stateId}`);
    const data = await res.json();
    setCities(data);
  };

  useEffect(() => {
    if (formData.country_id) {
      fetchRegions(formData.country_id);
      setFormData(prev => ({ ...prev, region_id: "", state_id: "", city_id: "" }));
    }
  }, [formData.country_id]);

  useEffect(() => {
    if (formData.region_id) {
      fetchStates(formData.region_id);
      setFormData(prev => ({ ...prev, state_id: "", city_id: "" }));
    }
  }, [formData.region_id]);

  useEffect(() => {
    if (formData.state_id) {
      fetchCities(formData.state_id);
      setFormData(prev => ({ ...prev, city_id: "" }));
    }
  }, [formData.state_id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "site_person_contact") {
      // Allow only digits
      const onlyDigits = value.replace(/\D/g, "");
      if (onlyDigits.length <= 10) {
        setFormData((prev) => ({ ...prev, site_person_contact: onlyDigits }));
        setErrors((prev) => ({ ...prev, site_person_contact: "" }));
      }
      return;
    }



    // Allow only float-compatible characters for latitude/longitude
    if (name === "latitude" || name === "longitude") {
      // Allow intermediate typing (digits, dot, minus) but filter out letters
      const allowedChars = /^-?\d*\.?\d*$/;
      if (value === "" || allowedChars.test(value)) {
        setFormData((prev) => ({ ...prev, [name]: value }));
        setErrors((prev) => ({ ...prev, [name]: "" }));
      }
      return;
    }
    setFormData(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: "" }));
  };

  const handleBlur = async (e) => {
    const { name, value } = e.target;
    if (!value) return;

    let error = "";

    if (name === "branch_code" && value && !isEditMode) {
      try {
        const res = await fetch(`${apiUrl}/locations/${value}`);
        const result = await res.json();
        if (result?.exists === true) {
          error = "Branch Code already exists";
        }
      } catch (err) {
        console.error("Branch code check failed:", err);
      }
    }

    if (name === "latitude" || name === "longitude") {
      const floatRegex = /^-?\d+\.\d+$/;
      if (value && !floatRegex.test(value)) {
        setErrors((prev) => ({
          ...prev,
          [name]: `${name === "latitude" ? "Latitude" : "Longitude"} must be a float (e.g. 12.34)`,
        }));
      } else {
        setErrors((prev) => ({ ...prev, [name]: "" }));
      }
      return;
    }

    if (name === "site_person_contact") {
      if (!/^\d{10}$/.test(value)) {
        setErrors((prev) => ({
          ...prev,
          site_person_contact: "Mobile number must be exactly 10 digits",
        }));
      } else {
        setErrors((prev) => ({ ...prev, site_person_contact: "" }));
      }
      return;
    }


    setErrors(prev => ({ ...prev, [name]: error }));
  };

  const validateAddress = (value) => {
    if (!value.trim()) {
      setAddressError("Address is required.");
    } else if (value.length > 255) {
      setAddressError("Address cannot exceed 255 characters.");
    } else {
      setAddressError("");
    }
  };

  const validate = async () => {
    let hasErrors = false;
    const requiredFields = [
      "branch_code", "loc_name", "site_person_name", "site_person_contact", "site_person_email",
      "latitude", "longitude", "org_id", "country_id", "region_id", "state_id", "city_id", "loc_type_id"
    ];

    for (const field of requiredFields) {
      if (!formData[field]) {
        setErrors(prev => ({ ...prev, [field]: "This field is required" }));
        hasErrors = true;
      }
    }

    const floatRegex = /^-?\d+\.\d+$/;

    if (!floatRegex.test(formData.latitude)) {
      setErrors(prev => ({ ...prev, latitude: "Latitude must be a float (e.g. 12.34)" }));
      hasErrors = true;
    }

    if (!floatRegex.test(formData.longitude)) {
      setErrors(prev => ({ ...prev, longitude: "Longitude must be a float (e.g. 77.12)" }));
      hasErrors = true;
    }

    if (!/^\d{10}$/.test(formData.site_person_contact)) {
      setErrors((prev) => ({
        ...prev,
        site_person_contact: "Mobile number must be exactly 10 digits",
      }));
      hasErrors = true;
    }


    if (!address.trim()) {
      setAddressError("Address is required.");
      hasErrors = true;
    }

    return !hasErrors;
  };


  // const handleSubmit = async (e) => {
  //   e.preventDefault();
  //   const isValid = await validate();
  //   if (!isValid) {
  //     setValidationPopup(true);
  //     return;
  //   }

  //   const { working_hours, checklist, ...dataToSend } = formData;
  //   dataToSend.loc_address = address;

  //   const url = isEditMode ? `${apiUrl}/locations/${id}` : `${apiUrl}/locations`;
  //   const method = isEditMode ? "PUT" : "POST";

  //   try {
  //     const res = await fetch(url, {
  //       method,
  //       headers: {
  //         "Content-Type": "application/json",
  //         Authorization: `${localStorage.getItem("token") || sessionStorage.getItem("token")}`,
  //       },
  //       body: JSON.stringify(dataToSend),
  //     });

  //     if (!res.ok) throw new Error("Submission failed");

  //     setSuccessMessage(isEditMode ? "Location Updated Successfully" : "Location Created Successfully");
  //     setShowPopup(true);
  //     setTimeout(() => navigate("/location"), 2000);
  //   } catch (err) {
  //     console.error("Submit error:", err);
  //   }
  // };





  const handleSubmit = async (e) => {
    e.preventDefault();

    setErrors({}); // reset

    const isValid = await validate();
    if (!isValid) {
      setValidationPopup(true);
      return;
    }

    const { working_hours, checklist, ...dataToSend } = formData;
    dataToSend.loc_address = address;

    const url = isEditMode ? `${apiUrl}/locations/${id}` : `${apiUrl}/locations`;
    const method = isEditMode ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `${localStorage.getItem("token") || sessionStorage.getItem("token")}`,
        },
        body: JSON.stringify(dataToSend),
      });

      if (!res.ok) {
        const errorData = await res.json();
        if (errorData?.error) {
          // Show field-specific error if it's a known one
          if (errorData.error.includes("Branch Code")) {
            setErrors((prev) => ({ ...prev, branch_code: errorData.error }));
          } else {
            // General error fallback
            alert(errorData.error);
          }
          return; // Stop execution
        }

        // Fallback in case no error message is returned
        throw new Error("Submission failed");
      }


      setSuccessMessage(isEditMode ? "Location Updated Successfully" : "Location Created Successfully");
      setShowPopup(true);
      setTimeout(() => navigate("/location"), 2000);
    } catch (err) {
      console.error("Submit error:", err);
      alert("Something went wrong. Please try again.");
    }
  };

  const renderInput = (label, name, type = "text") => {
    const isRequired = [
      "branch_code", "loc_name", "site_person_name", "site_person_contact",
      "site_person_email", "latitude", "longitude", "org_id",
      "country_id", "region_id", "state_id", "city_id", "loc_type_id"
    ].includes(name);

    return (
      <div className="mb-4">
        <label className="block text-sm font-bold mb-2">
          {label} {isRequired && <span className="text-red-500">*</span>}
        </label>
        <input
          type={type}
          name={name}
          value={formData[name] || ""}
          onChange={handleChange}
          onBlur={handleBlur}
          disabled={isEditMode && name === "branch_code"}
          className="bg-transparent shadow border rounded w-full py-2 px-3"
        />
        {errors[name] && <p className="text-red-500 text-sm">{errors[name]}</p>}
      </div>
    );
  };

  const renderSelect = (label, name, options = [], labelKey, valueKey) => {
    const isRequired = [
      "branch_code", "loc_name", "site_person_name", "site_person_contact",
      "site_person_email", "latitude", "longitude", "org_id",
      "country_id", "region_id", "state_id", "city_id", "loc_type_id"
    ].includes(name);

    return (
      <div className="mb-4">
        <label className="block text-sm font-bold mb-2">
          {label} {isRequired && <span className="text-red-500">*</span>}
        </label>
        <select
          name={name}
          value={formData[name] || ""}
          onChange={handleChange}
          className="w-full px-4 py-2 rounded-md border border-gray-600 bg-[#0a101f] text-white"
        >
          <option value="">Select {label}</option>
          {options.map(opt => (
            <option key={opt[valueKey]} value={opt[valueKey]}>{opt[labelKey]}</option>
          ))}
        </select>
        {errors[name] && <p className="text-red-500 text-sm">{errors[name]}</p>}
      </div>
    );
  };

  if (loading) return <div className="p-4">Loading...</div>;

  return (
    <div className="p-5">
      {showPopup && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
          <div className="bg-[#0c1220] text-white px-10 py-10 rounded-2xl shadow-2xl w-[500px] relative text-center">
            <div className="bg-green-500 w-14 h-14 mx-auto rounded-full flex items-center justify-center text-white text-2xl mb-6">
              ✅
            </div>
            <h2 className="text-2xl font-semibold mb-2">{successMessage}</h2>
            <p className="text-base text-slate-400">Redirecting to location list...</p>
          </div>
        </div>
      )}

      {validationPopup && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-60 flex items-center justify-center">
          <div className="bg-white p-6 rounded-lg shadow-md text-center">
            <h2 className="text-lg font-semibold text-red-600 mb-4">Please fill all required fields correctly</h2>
            <button onClick={() => setValidationPopup(false)} className="bg-red-500 text-white px-4 py-2 rounded">
              Close
            </button>
          </div>
        </div>
      )}

      <h1 className="text-2xl font-bold mb-4">{isEditMode ? "Edit Location" : "Create Location"}</h1>
      <form onSubmit={handleSubmit} className="w-full">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {renderInput("Branch Code", "branch_code")}
          {renderInput("Location Name", "loc_name")}
          {renderInput("Site Person Name", "site_person_name")}
          {renderInput("Site Person Contact", "site_person_contact", "number")}
          {renderInput("Site Person Email", "site_person_email", "email")}
          {renderInput("Latitude", "latitude")}
          {renderInput("Longitude", "longitude")}
          {renderSelect("Country", "country_id", countries, "country_name", "country_id")}
          {renderSelect("Region", "region_id", regions, "region_name", "region_id")}
          {renderSelect("State", "state_id", states, "state_name", "state_id")}
          {renderSelect("City", "city_id", cities, "city_name", "city_id")}
          {renderSelect("Client Name", "org_id", clients, "clientName", "clientId")}
          {renderSelect("Location Type", "loc_type_id", locationTypes, "loc_type_name", "loc_type_id")}
          {renderInput("Working Hours (Optional)", "working_hours")}
          {renderInput("Checklist (Optional)", "checklist")}

          {isEditMode && (
            <div className="mb-4">
              <label className="block text-sm font-bold mb-2">
                Status <span className="text-red-500">*</span>
              </label>
              <select
                name="is_active"
                value={formData.is_active ? "active" : "inactive"}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    is_active: e.target.value === "active",
                  }))
                }
                className="w-full px-4 py-2 rounded-md border border-gray-600 bg-[#0a101f] text-white"
              >
                <option value="">Select Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>

              {statusError && (
                <p className="text-red-500 text-sm mt-1">{statusError}</p>
              )}
            </div>
          )}

          {/* Address Field */}
          <div className="text-white">
            <label className="block text-start text-sm mb-2" htmlFor="address">
              Address *
            </label>
            <textarea
              className="w-full px-4 py-2 rounded-md border border-gray-600 bg-[#0a101f] text-white"
              id="address"
              placeholder="Enter your address"
              rows={3}
              maxLength={255}
              value={address}
              onKeyDown={(e) => {
                const currentValue = e.target.value;
                const lines = currentValue.split('\n');
                const currentLine = lines[lines.length - 1];
                if (e.key === 'Enter' && currentLine.length < 50) {
                  e.preventDefault();
                }
              }}
              onChange={(e) => {
                let value = e.target.value;
                const maxChars = 255;
                const lineLimit = 82;

                value = value.replace(/\r/g, '');

                let formatted = '';
                let line = '';

                for (let i = 0; i < value.length && formatted.length < maxChars; i++) {
                  const char = value[i];
                  if (char === '\n') continue;
                  line += char;
                  if (line.length === lineLimit) {
                    formatted += line + '\n';
                    line = '';
                  }
                }
                formatted += line;
                if (formatted.length > maxChars) {
                  formatted = formatted.slice(0, maxChars);
                }

                setAddress(formatted);
                validateAddress(formatted);
              }}
            />
            <p className={`text-sm mt-1 ${address.length === 255 ? 'text-yellow-400' : 'text-gray-300'}`}>
              ({address.length}/255)
            </p>
            {addressError && (
              <p className="text-red-500 text-sm mt-1">{addressError}</p>
            )}
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <button type="button" onClick={() => navigate("/location")} className="bg-gray-500 px-4 py-2 rounded text-white font-bold">
            Cancel
          </button>
          <button type="submit" className="bg-yellow-400 px-4 py-2 rounded text-black font-bold">
            {isEditMode ? "Submit" : "Create Location"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default LocationForm;
