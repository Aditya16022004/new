import { faChevronDown, faUpload } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const CreateClient = () => {
  const navigate = useNavigate();
  const handleCreateClient = async (clientData) => {
    try {
      const apiURL = import.meta.env.VITE_API_BASE_URL;
      const response = await axios.post(`${apiURL}/client`, clientData);

      if (response.status === 200 || response.status === 201) {
        // Navigate back to client list with success state
        navigate("/client-management", {
          state: { clientCreated: true },
        });
      }
    } catch (error) {
      console.error("Error creating client:", error);
      // Handle error (show error popup or message)
    }
  };
  const handleFileInputClick = () => {
    document.getElementById("client-logo").click();
  };

  const [countries, setCountries] = useState([]);
  const [selectedCountryId, setSelectedCountryId] = useState("");

  const [contactNumber, setContactNumber] = useState("");
  const [contactNumberError, setContactNumberError] = useState("");
  const [phone, setPhone] = useState("");
  const [countryCode, setCountryCode] = useState(""); // For storing "+91"


  const [selectedCountryCode, setSelectedCountryCode] = useState("");

  const [contactEmail, setContactEmail] = useState("");
  const [contactEmailError, setContactEmailError] = useState("");

  const [clientDomain, setClientDomain] = useState("");
  const [clientDomainError, setClientDomainError] = useState("");

  const [clientName, setClientName] = useState("");
  const [clientNameError, setClientNameError] = useState("");

  const [contactPersonName, setContactPersonName] = useState("");
  const [contactPersonNameError, setContactPersonNameError] = useState("");

  const [registrationNumber, setRegistrationNumber] = useState("");
  const [registrationNumberError, setRegistrationNumberError] = useState("");

  const [hoAddress, setHoAddress] = useState("");
  const [hoAddressError, setHoAddressError] = useState("");


  const [showPopup, setShowPopup] = useState(false);
  useEffect(() => {
    const fetchCountries = async () => {
      try {
        const apiURL = import.meta.env.VITE_API_BASE_URL;
        const response = await axios.get(`${apiURL}/countries`);
        console.log("Country API response data:", response.data);
        if (Array.isArray(response.data)) {
          setCountries(response.data);
        } else {
          console.error("Invalid country list format:", response.data);
        }
      } catch (error) {
        console.error("Error fetching countries:", error);
      }
    };

    fetchCountries();
  }, []);

  const handleContactNumberChange = (e) => {
    const val = e.target.value;

    // Check if contains only digits (or empty)
    if (/^\d*$/.test(val)) {
      setContactNumber(val);

      if (val.length === 10) {
        setContactNumberError("");
      } else if (val.length > 10) {
        setContactNumberError("Contact number cannot be more than 10 digits.");
      } else {
        setContactNumberError("Contact number must be exactly 10 digits.");
      }
    } else {
      // Contains invalid chars
      setContactNumberError("Only digits are allowed.");
    }
  };

  // Email validation regex:
  const validateEmailFormat = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i;
    return regex.test(email);
  };

  // Website URL validation regex
  const partialDomainRegex = /^[\w\-.:/]*$/i;
  const fullDomainRegex =
    /^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(\/[\w\-./?%&=]*)?$/i;

  const handleContactEmailChange = (e) => {
    const val = e.target.value;
    setContactEmail(val);

    if (val === "") {
      setContactEmailError("Email is required.");
    } else if (!validateEmailFormat(val)) {
      setContactEmailError("Please enter a valid email address.");
    } else {
      setContactEmailError("");
    }
  };

  const validateContactEmail = () => {
    if (contactEmail === "") {
      setContactEmailError("Email is required.");
      return false;
    }
    if (!validateEmailFormat(contactEmail)) {
      setContactEmailError("Please enter a valid email address.");
      return false;
    }
    setContactEmailError("");
    return true;
  };

  const validateContactNumber = (number = phone) => {
    const userPart = number.slice(countryCode.length);
    if (userPart.length !== 10) {
      setContactNumberError("Contact number must be exactly 10 digits.");
      return false;
    }
    setContactNumberError("");
    return true;
  };


  const handleClientDomainChange = (value) => {
    if (!partialDomainRegex.test(value)) {
      setClientDomainError("Invalid characters detected.");
      setClientDomain(value);
      return;
    } else {
      setClientDomainError("");
    }

    setClientDomain(value);

    if (value.length > 3 && !fullDomainRegex.test(value)) {
      setClientDomainError("Please enter a valid website URL.");
    } else {
      setClientDomainError("");
    }
  };
  const validateClientDomain = () => {
    if (clientDomain && !fullDomainRegex.test(clientDomain)) {
      setClientDomainError("Please enter a valid website URL.");
      return false;
    }
    setClientDomainError("");
    return true;
  };


  const checkClientName = async (name) => {
    try {
      const apiURL = import.meta.env.VITE_API_BASE_URL;
      const response = await axios.get(`${apiURL}/check-name`, {
        params: { name },
      });

      if (response.data.exists) {
        setClientNameError("Client name already exists.");
      } else {
        setClientNameError("");
      }
    } catch (error) {
      console.error("Error checking client name:", error);
      setClientNameError("Error validating client name.");
    }
  };



  const validateHoAddress = () => {
    const trimmed = hoAddress.trim();
    if (trimmed.length === 0) {
      setHoAddressError("HO Address cannot be blank.");
      return false;
    }

    // if (hoAddress.includes(" ")) {
    //   setHoAddressError("HO Address should not contain any blank spaces.");
    //   return false;
    // }

    if (trimmed.length > 255) {
      setHoAddressError("HO Address cannot exceed 255 characters.");
      return false;
    }

    const validAddressRegex = /^[a-zA-Z0-9\s,.\-/#()]+$/;
    if (!validAddressRegex.test(trimmed)) {
      setHoAddressError("HO Address contains invalid characters.");
      return false;
    }
    setHoAddressError("");
    return true;
  };
  const isNonEmptyText = (val) => val.trim().length > 0;

  const handleClientNameChange = (e) => {
    const val = e.target.value;
    setClientName(val);

    if (!isNonEmptyText(val)) {
      setClientNameError("Client name cannot be blank.");
    } else {
      setClientNameError(""); // Clear error here, and validate onBlur
    }
  };


  const handleContactPersonNameChange = (e) => {
    const val = e.target.value;
    setContactPersonName(val);
    setContactPersonNameError(
      isNonEmptyText(val) ? "" : "Contact name cannot be blank."
    );
  };

  // const handleRegistrationNumberChange = (e) => {
  //   const val = e.target.value;
  //   setRegistrationNumber(val);
  //   setRegistrationNumberError(
  //     isNonEmptyText(val) ? "" : "Registration number cannot be blank."
  //   );
  // };


  const checkRegistrationNumber = async (regNumber) => {
    try {
      const apiURL = import.meta.env.VITE_API_BASE_URL;
      console.log("Checking registration number:", regNumber);
      console.log("API URL:", apiURL);
      const response = await axios.get(`${apiURL}/check-registration`, {
        params: { reg_number: regNumber },
      });

      console.log("Registration check response:", response.data);

      if (response.data.exists) {
        setRegistrationNumberError("Registration number already exists.");
      } else {
        setRegistrationNumberError(""); // clear error if unique
      }
    } catch (error) {
      console.error("Error checking registration number:", error);
      setRegistrationNumberError("Error validating registration number.");
    }
  };


  const handleRegistrationNumberChange = (e) => {
    const val = e.target.value;
    setRegistrationNumber(val);
    setRegistrationNumberError(
      isNonEmptyText(val) ? "" : "Registration number cannot be blank."
    );
  };

  // Backend check onBlur
  const handleRegistrationNumberBlur = () => {
    if (registrationNumber) {
      checkRegistrationNumber(registrationNumber);
    }
  };



  const handleHoAddressChange = (e) => {
    const val = e.target.value;
    setHoAddress(val);
    // Check if the value is empty
    if (val.trim().length === 0) {
      setHoAddressError("HO Address cannot be blank.");
      return;
    }

    // // Check if the value contains any blank spaces
    // if (val.includes(" ")) {
    //   setHoAddressError("HO Address should not contain any blank spaces.");
    //   return;
    // }

    // Check if the value exceeds 255 characters
    if (val.length > 255) {
      setHoAddressError("HO Address cannot exceed 255 characters.");
      return;
    }
    if (hoAddressError) setHoAddressError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const isContactValid = validateContactNumber();
    const isEmailValid = validateContactEmail();
    const isDomainValid = validateClientDomain();

    const isClientNameValid = isNonEmptyText(clientName);
    const isContactNameValid = isNonEmptyText(contactPersonName);
    const isRegNumberValid = isNonEmptyText(registrationNumber);
    const isHoAddressValid = validateHoAddress();

    setClientNameError(isClientNameValid ? "" : "Client name cannot be blank.");
    setContactPersonNameError(
      isContactNameValid ? "" : "Contact name cannot be blank."
    );
    setRegistrationNumberError(
      isRegNumberValid ? "" : "Registration number cannot be blank."
    );
    setHoAddressError(isHoAddressValid ? "" : "HO Address cannot be blank.");
    if (
      isContactValid &&
      isEmailValid &&
      isDomainValid &&
      isClientNameValid &&
      isContactNameValid &&
      isRegNumberValid &&
      isHoAddressValid
    ) {
      const userId = localStorage.getItem("userId");

      const clientData = {
        org_name: clientName,
        logo_url: "", // You can handle actual upload logic separately
        contact_person_name: contactPersonName,
        contact_person_mobile: phone,
        contact_person_email: contactEmail,
        org_website: clientDomain,
        ho_address: hoAddress,
        reg_number: registrationNumber,
        client_type: document.getElementById("client-type").value,
        country_id: selectedCountryId,
        created_by: userId,
        is_active: true, // Default to active
      };


      try {
        const apiURL = import.meta.env.VITE_API_BASE_URL;
        const nameCheckResponse = await axios.get(`${apiURL}/check-name`, {
          params: { name: clientName },
        });

        if (nameCheckResponse.data.exists) {
          setClientNameError("Client name already exists.");
          return;
        }
      } catch (err) {
        setClientNameError("Error validating client name.");
        return;
      }


      try {
        const apiURL = import.meta.env.VITE_API_BASE_URL;
        const response = await axios.post(`${apiURL}/client`, clientData, {
          headers: {
            "Content-Type": "application/json",
            "x-user-id": userId,
          },
        });
        console.log("API response data:", response.data);
        if (response.status === 200 || response.status === 201) {
          // setShowPopup(true);
          // console.log("Client created successfully:", response.data);
          // navigate('/client', { state: { clientCreated: true } });
          setShowPopup(true);
          console.log("Client created successfully:", response.data);

          setTimeout(() => {
            navigate("/client", { state: { clientCreated: true } });
          }, 2000); // waits 2 seconds
        }
      } catch (error) {
        console.error("Error creating client:", error);
      }
    }

    // You can add more validations here for other fields

    // Submit form data logic here
    console.log("Form submitted with", {
      clientName,
      contactPersonName,
      registrationNumber,
      hoAddress,
      contactNumber,
      clientDomain,
      contactEmail,
    });
    // console.log("Form submitted with Contact Number:", contactNumber);
    // console.log("Form submitted with Email:", contactEmail);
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

            </div>
            <h2 className="text-2xl font-semibold mb-2">
              Client Created Successfully
            </h2>
            <p className="text-base text-slate-400">
              Redirecting to Client List...
            </p>
          </div>
        </div>
      )}
      <div className="font-bold text-2xl pb-2 pl-5 2xl:text-3xl select-none">
        <h1>Create Client</h1>
      </div>

      <form className="w-full p-5" onSubmit={handleSubmit}>
        <div className="grid grid-cols-3 gap-4">
          <div className="mb-4">
            <label
              className="block text-sm font-bold mb-2"
              htmlFor="client-logo"
            >
              Client Logo
            </label>
            <input
              type="file"
              id="client-logo"
              name="clientLogo"
              className="hidden"
            />
            <button
              type="button"
              onClick={handleFileInputClick}
              className="h-[150px] w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline bg-transparent border rounded shadow flex flex-col items-center justify-center"
            >
              <FontAwesomeIcon icon={faUpload} size="2x" />
              <span className="mt-2">Upload Logo</span>
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* <div className="mb-4">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="client-id"
            >
              Client ID
            </label>
            <input
              type="text"
              id="client-id"
              name="clientId"
              className="bg-transparent shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
          </div> */}
          <div className="mb-4">
            <label
              className="block text-sm font-bold mb-2"
              htmlFor="client-name"
            >
              Client Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="client-name"
              name="clientName"
              value={clientName}
              onChange={handleClientNameChange}
              onBlur={() => {
                if (isNonEmptyText(clientName)) checkClientName(clientName);
              }}
              className="bg-transparent shadow appearance-none border rounded w-full py-2 px-3 text-white-700 leading-tight focus:outline-none focus:shadow-outline"
            />
            {clientNameError && (
              <p className="text-red-500 text-xs mt-1">{clientNameError}</p>
            )}
          </div>
          <div className="mb-4">
            <label
              className="block text-sm font-bold mb-2"
              htmlFor="client-type"
            >
              Client Type <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <select
                id="client-type"
                name="clientType"
                className="bg-transparent shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              >
                <option>Direct</option>
                <option>Indirect</option>
              </select>
              <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                <FontAwesomeIcon
                  icon={faChevronDown}
                  className="text-gray-700"
                />
              </div>
            </div>
          </div>
          {/* <div className="mb-4">
            <label
              className="block text-sm font-bold mb-2"
              htmlFor="client-status"
            >
              Status
            </label>
            <div className="relative">
              <select
                id="client-status"
                name="clientStatus"
                className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline bg-transparent"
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
          </div> */}
          {/* Line 2 */}
          <div className="mb-4">
            <label
              className="block text-sm font-bold mb-2"
              htmlFor="registration-number"
            >
              Registration Number
            </label>
            <input
              type="text"
              id="registration-number"
              name="registrationNumber"
              value={registrationNumber}
              onChange={handleRegistrationNumberChange}
              onBlur={handleRegistrationNumberBlur}
              className="bg-transparent shadow appearance-none border rounded w-full py-2 px-3 text-white-700 leading-tight focus:outline-none focus:shadow-outline"
            />
            {registrationNumberError && (
              <p className="text-red-500 text-xs mt-1">
                {registrationNumberError}
              </p>
            )}
          </div>
          <div className="mb-4">
            <label
              className="block text-sm font-bold mb-2"
              htmlFor="contact-name"
            >
              Contact Person Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="contact-name"
              name="contactName"
              value={contactPersonName}
              onChange={handleContactPersonNameChange}
              className="bg-transparent shadow appearance-none border rounded w-full py-2 px-3 text-white-700 leading-tight focus:outline-none focus:shadow-outline"
            />
            {contactPersonNameError && (
              <p className="text-red-500 text-xs mt-1">
                {contactPersonNameError}
              </p>
            )}
          </div>
          <div className="mb-4">
            <label
              className="block text-sm font-bold mb-2"
              htmlFor="contact-email"
            >
              Contact Person Email <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              id="contact-email"
              name="contactEmail"
              value={contactEmail}
              onChange={handleContactEmailChange}
              className="bg-transparent shadow appearance-none border rounded w-full py-2 px-3 text-white-700 leading-tight focus:outline-none focus:shadow-outline"
            />
            {contactEmailError && (
              <p className="text-red-500 text-xs mt-1">{contactEmailError}</p>
            )}
          </div>
          <div className="mb-4">
            <label
              className="block text-sm font-bold mb-2"
              htmlFor="country"
            >
              Country <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <select
                id="country"
                name="country"
                value={selectedCountryId}
                onChange={(e) => {
                  const selectedId = e.target.value;
                  setSelectedCountryId(selectedId);
                  const selectedCountry = countries.find(
                    (c) => c.country_id === parseInt(selectedId)
                  );
                  if (selectedCountry) {
                    const code = selectedCountry.country_code.toString(); // e.g., 91
                    setCountryCode(code);

                    setPhone(code); // reset phone with new code
                  } else {
                    setCountryCode("");
                    setPhone("");
                  }
                }}
                className="bg-transparent shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              >
                <option value="">-- Select Country --</option>
                {countries.map((country) => (
                  <option key={country.country_id} value={country.country_id}>
                    {country.country_name}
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
          </div>
          <div className="mb-4">
            <label
              className="block text-sm font-bold mb-2"
              htmlFor="contact-number"
            >
              Contact Person Number <span className="text-red-500">*</span>
            </label>
            <input
              className="bg-transparent shadow appearance-none border rounded w-full py-2 px-3 text-white-700 leading-tight focus:outline-none focus:shadow-outline"
              id="contact-number"
              type="tel"
              placeholder=""
              value={phone}
              onChange={(e) => {
                const input = e.target.value;

                // Prevent modifying the country code prefix
                if (!input.startsWith(countryCode)) {
                  setPhone(countryCode);
                  return;
                }

                const userPart = input.slice(countryCode.length).replace(/\D/g, "");
                if (userPart.length > 10) return;

                const updated = countryCode + userPart;
                setPhone(updated);
                if (contactNumberError) validateContactNumber(updated);
              }}
              onKeyDown={(e) => {
                if (
                  phone.startsWith(countryCode) &&
                  e.target.selectionStart <= countryCode.length &&
                  ["Backspace", "Delete"].includes(e.key)
                ) {
                  e.preventDefault();
                }
              }}
              onBlur={(e) => validateContactNumber(e.target.value)}
            />
            {contactNumberError && (
              <p className="text-red-500 text-xs mt-1">{contactNumberError}</p>
            )}
          </div>


          {/* Line 3 */}
          <div className="mb-4">
            <label
              className="block text-sm font-bold mb-2"
              htmlFor="client-domain"
            >
              Client Domain
            </label>
            <input
              type="text"
              id="client-domain"
              name="clientDomain"
              value={clientDomain}
              onChange={(e) => handleClientDomainChange(e.target.value)}
              onBlur={validateClientDomain}
              className="bg-transparent shadow appearance-none border rounded w-full py-2 px-3 text-white-700 leading-tight focus:outline-none focus:shadow-outline"
            />
            {clientDomainError && (
              <p className="text-red-500 text-xs mt-1">{clientDomainError}</p>
            )}
          </div>
          <div className="mb-4 col-span-2">
            <label
              className="block text-sm font-bold mb-2"
              htmlFor="ho-address"
            >
              HO Address <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="ho-address"
              name="hoAddress"
              value={hoAddress}
              onChange={handleHoAddressChange}
              maxLength={255}
              className="bg-transparent shadow appearance-none border rounded w-full py-2 px-3 text-white-700 leading-tight focus:outline-none focus:shadow-outline"
            />
            <div className="flex justify-between items-center mt-1">
              {hoAddressError ? (
                <p className="text-red-500 text-xs">{hoAddressError}</p>
              ) : (
                <span className="text-gray-400 text-xs">
                  Characters: {hoAddress.length} / 255
                </span>
              )}
            </div>
            {/* {hoAddressError && (
              <p className="text-red-500 text-xs mt-1">{hoAddressError}</p>
            )} */}
          </div>
          {/* <div className="mb-4">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="country"
            >
              Country
            </label>
            <input
              type="text"
              id="country"
              name="country"
              className="bg-transparent shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
          </div> */}
          {/* <div className="mb-4">
            <label
              className="block text-sm font-bold mb-2"
              htmlFor="country"
            >
              Country <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <select
                id="country"
                name="country"
                value={selectedCountryId}
                onChange={(e) => {
                  const selectedId = e.target.value;
                  setSelectedCountryId(selectedId);
                  const selectedCountry = countries.find(
                    (c) => c.country_id === parseInt(selectedId)
                  );
                  if (selectedCountry) {
                    const code = selectedCountry.country_code.toString(); // e.g., 91
                    setCountryCode(code);

                    setPhone(code); // reset phone with new code
                  } else {
                    setCountryCode("");
                    setPhone("");
                  }
                }}
                className="bg-transparent shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              >
                <option value="">-- Select Country --</option>
                {countries.map((country) => (
                  <option key={country.country_id} value={country.country_id}>
                    {country.country_name}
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
              onClick={() => navigate("/client")}
            >
              Cancel
            </button>
          </div>
          <div>
            <button
              type="submit"
              className="font-bold px-4 py-2 hover:opacity-90 text-black rounded-lg transition duration-300"
              style={{ backgroundColor: "#D2DE07" }}
              onClick={handleSubmit}
            >
              Submit
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CreateClient;
