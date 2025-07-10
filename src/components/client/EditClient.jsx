import { faChevronDown, faUpload } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const EditClient = () => {
  const { clientId } = useParams();
  const navigate = useNavigate();

  const [client, setClient] = useState({
    org_name: "",
    reg_number: "",
    client_type: "",
    is_active: "",
    logo_url: "",
    contact_person_name: "",
    contact_person_mobile: "",
    contact_person_email: "",
    org_website: "",
    ho_address: "",
    country_id: "",
  });

  const [logoPreview, setLogoPreview] = useState(null);
  const [originalClient, setOriginalClient] = useState(null);
  const [countries, setCountries] = useState([]);
  const [errors, setErrors] = useState({});
  // Popup state
  const [popup, setPopup] = useState({ message: "", type: "" });
  const [showPopup, setShowPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");

  useEffect(() => {
    // Fetch the client details based on clientId
    const fetchClient = async () => {
      try {
        const res = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/client/${clientId}`
        );
        const data = await res.json();
        console.log("Fetched client data:", data);
        setClient(data);
        setOriginalClient(data);
      } catch (error) {
        console.error("Error fetching client:", error);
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

    fetchClient();
    fetchCountries();
  }, [clientId]);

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
  const isClientChanged = () => {
    if (!originalClient) return false;

    const keysToCheck = [
      "org_name",
      "client_type",
      "is_active",
      "logo_url",
      "contact_person_name",
      "contact_person_mobile",
      "contact_person_email",
      "org_website",
      "ho_address",
      "country_id",
    ];

    return keysToCheck.some(
      (key) =>
        (client[key] ?? "").toString().trim() !==
        (originalClient[key] ?? "").toString().trim()
    );
  };

  const handleInputChange = async (e) => {
    const { name, value } = e.target;
    setClient((prevClient) => ({
      ...prevClient,
      [name]: value,
    }));

    if (name === "org_name") {
      if (value.trim() === "") return;

      try {
        //const nameToCheck = value.trim().toLowerCase();
        const res = await fetch(
          `${import.meta.env.VITE_API_BASE_URL
          }/client/check-name?name=${encodeURIComponent(
            value
          ).toLowerCase()}&excludeId=${clientId}`
        );
        const data = await res.json();

        if (data.exists) {
          setErrors((prev) => ({
            ...prev,
            org_name: "Client name already exists.",
          }));
          setPopup({ message: "Client name already exists.", type: "error" });
        } else {
          setErrors((prev) => ({ ...prev, org_name: null }));
        }
      } catch (err) {
        console.error("Error checking client name:", err);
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
      setClient((prevClient) => ({
        ...prevClient,
        logo_file: file, // store file separately
      }));
    }
  };

  const handleFileInputClick = () => {
    document.getElementById("client-logo").click();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Perform update operation here
    // Replace with your API call
    // const formData = new FormData();
    // formData.append("clientName", client.clientName);
    // formData.append("clientId", client.clientId);
    // formData.append("clientType", client.clientType);
    // formData.append("clientStatus", client.clientStatus);
    // if (client.clientLogo) {
    //   formData.append("clientLogo", client.clientLogo);
    // }

    // await fetch(`/api/clients/${clientId}`, {
    //   method: "PUT",
    //   body: formData,
    // });

    // navigate("/client");

    // if (!isClientChanged()) {
    //   alert("No changes made");
    //   return;
    // }

    // // Check client name uniqueness
    // try {
    //   const checkRes = await fetch(
    //     `${import.meta.env.VITE_API_BASE_URL}/client/check-name?name=${encodeURIComponent(
    //       client.org_name
    //     )}&excludeId=${clientId}`
    //   );
    //   const checkData = await checkRes.json();

    //   if (checkData.exists) {
    //     alert("Client name already exists. Please choose a different name.");
    //     return;
    //   }
    // } catch {
    //   alert("Error checking client name uniqueness");
    //   return;
    // }

    // ✅ Check for unchanged data
    const isChanged = Object.keys(client).some(
      (key) => client[key] !== originalClient[key]
    );
    if (!isChanged) {
      //alert("No changes made.");
      //setPopup({ message: "No changes made.", type: "info" });
      setPopupMessage("No changes made.");
      setShowPopup(true);
      return;
    }

    if (errors.org_name) {
      setPopup({
        message: "Please fix validation errors before submitting.",
        type: "error",
      });
      return;
    }

    const userId = localStorage.getItem("userId");
    const payload = {
      org_name: client.org_name,
      is_active: client.is_active === "Active" || client.is_active === true,
      updated_by: userId,
      logo_url: client.logo_url,
      contact_person_name: client.contact_person_name,
      contact_person_mobile: client.contact_person_mobile,
      contact_person_email: client.contact_person_email,
      org_website: client.org_website,
      ho_address: client.ho_address,
      client_type: client.client_type,
      country_id: client.country_id,
    };
    console.log("Payload sent for update:", payload);
    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_BASE_URL}/client/${clientId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      // if (!res.ok) {
      //   const errData = await res.json();
      //   throw new Error(errData.message || "Update failed");
      // }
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
      setPopupMessage("Client updated successfully!");
      setShowPopup(true);
      setTimeout(() => {
        navigate("/client");
      }, 2000); // Navigate after popup shows
    } catch (err) {
      console.error("Update failed:", err);
      setPopup({ message: err.message, type: "error" });
    }
  };

  return (
    <div className="flex flex-col items-start justify-start pt-4 pl-1 2xl:gap-2 2xl:pt-6">
      <div className="font-bold text-2xl pb-2 pl-5 2xl:text-3xl select-none">
        <h1>Edit Client</h1>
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
              htmlFor="client-logo"
            >
              Client Logo
            </label>
            <input
              type="file"
              id="client-logo"
              accept="image/*"
              name="logo_url"
              className="hidden"
              // value={client.logo_url}
              onChange={handleFileInputChange}
            />
            {/* <button
              type="button"
              onClick={handleFileInputClick}
              className="h-[150px] w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline bg-transparent border rounded shadow flex flex-col items-center justify-center"
            >
              <FontAwesomeIcon icon={faUpload} size="2x" />
              <span className="mt-2">Upload Logo</span>
            </button> */}
            <div
              className="relative w-full h-[180px] border border-gray-400 rounded flex items-center justify-center cursor-pointer group overflow-hidden"
              onClick={handleFileInputClick}
              title="Upload Logo"
            >
              {logoPreview || client.logo_url ? (
                <img
                  src={logoPreview || client.logo_url}
                  alt="Client Logo"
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
          {/* <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="client-id">
              Client ID
            </label>
            <input
              type="text"
              id="client-id"
              name="clientId"
              value={client.clientId}
              onChange={handleInputChange}
              className="bg-transparent shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            />
          </div> */}
          <div className="mb-4">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="client-name"
            >
              Client Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="client-name"
              name="org_name"
              value={client.org_name}
              onChange={handleInputChange}
              readOnly
              className="bg-transparent shadow appearance-none border rounded w-full py-2 px-3 text-white-700 leading-tight focus:outline-none focus:shadow-outline"
            />
            <p className="text-gray-500 text-xs mt-1">Client Name cannot be edited.</p>
            {errors.org_name && (
              <p className="text-red-500 text-sm mt-1">{errors.org_name}</p>
            )}
          </div>
          <div className="mb-4">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="client-type"
            >
              Client Type <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <select
                id="client-type"
                name="client_type"
                value={client.client_type}
                onChange={handleInputChange}
                className="bg-transparent shadow appearance-none border rounded w-full py-2 px-3 text-white-700 leading-tight focus:outline-none focus:shadow-outline"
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
          <div className="mb-4">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="client-status"
            >
              Status
            </label>
            <div className="relative">
              <select
                id="client-status"
                name="is_active"
                value={client.is_active}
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
          <div className="mb-4">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="registration-number"
            >
              Registration Number
            </label>
            <input
              type="text"
              id="registration-number"
              name="reg_number"
              value={client.reg_number}
              readOnly
              className="bg-transparent cursor-default shadow appearance-none border rounded w-full py-2 px-3 text-white-700 leading-tight focus:outline-none focus:shadow-outline"
            />
            <p className="text-gray-500 text-xs mt-1">Registration number cannot be edited.</p>
          </div>
          <div className="mb-4">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="contact-name"
            >
              Contact Person Name
            </label>
            <input
              type="text"
              id="contact-name"
              name="contact_person_name"
              value={client.contact_person_name || ""}
              onChange={handleInputChange}
              className="bg-transparent shadow appearance-none border rounded w-full py-2 px-3 text-white-700 leading-tight focus:outline-none focus:shadow-outline"
            />
          </div>
          <div className="mb-4">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="contact-email"
            >
              Contact Person Email
            </label>
            <input
              type="email"
              id="contact-email"
              name="contact_person_email"
              value={client.contact_person_email || ""}
              onChange={handleInputChange}
              className="bg-transparent shadow appearance-none border rounded w-full py-2 px-3 text-white-700 leading-tight focus:outline-none focus:shadow-outline"
            />
          </div>
          <div className="mb-4">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="contact-number"
            >
              Contact Person Number
            </label>
            <input
              type="text"
              id="contact-number"
              name="contact_person_mobile"
              value={client.contact_person_mobile || ""}
              onChange={handleInputChange}
              className="bg-transparent shadow appearance-none border rounded w-full py-2 px-3 text-white-700 leading-tight focus:outline-none focus:shadow-outline"
            />
          </div>

          {/* Line 3 */}
          <div className="mb-4">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="client-domain"
            >
              Client Domain
            </label>
            <input
              type="text"
              id="client-domain"
              name="org_website"
              value={client.org_website}
              className="bg-transparent shadow appearance-none border rounded w-full py-2 px-3 text-white-700 leading-tight focus:outline-none focus:shadow-outline"
            />
          </div>
          <div className="mb-4 col-span-2">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="ho-address"
            >
              HO Address
            </label>
            <input
              type="text"
              id="ho-address"
              name="ho_address"
              value={client.ho_address || ""}
              className="bg-transparent shadow appearance-none border rounded w-full py-2 px-3 text-white-700 leading-tight focus:outline-none focus:shadow-outline"
            />
          </div>
          <div className="mb-4">
            <label
              className="block text-gray-700 text-sm font-bold mb-2"
              htmlFor="country"
            >
              Country
            </label>
            {/* <input
              type="text"
              id="country"
              name="country_id"
              value={client.country_id || ""}
              className="bg-transparent shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
            /> */}
            <div className="relative">
              <select
                id="country"
                name="country_id"
                value={client.country_id || ""} // *** controlled select input with fallback to ""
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
          </div>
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
              {popupMessage === "Client updated successfully!"
                ? "Redirecting to client list..."
                : ""}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditClient;
