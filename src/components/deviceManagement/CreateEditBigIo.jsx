import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUpload, faChevronDown } from "@fortawesome/free-solid-svg-icons";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import { useState, useEffect } from "react";

const BigIODeviceForm = () => {
  const { dev_id } = useParams();
  const isEdit = !!dev_id;
  const navigate = useNavigate();

  const apiURL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");

  // Form state
  const [deviceName, setDeviceName] = useState("");
  const [deviceId, setDeviceId] = useState(""); // editable only in add
  const [serialNo, setSerialNo] = useState("");
  const [simNo, setSimNo] = useState("");
  const [status, setStatus] = useState("true");
  const [locations, setLocations] = useState([]);
  const [locationId, setLocationId] = useState("");

  const [phaseType, setPhaseType] = useState({ ch1: "", ch2: "", ch3: "", ch4: "" });
  const [phaseNames, setPhaseNames] = useState({
    ch1: { r: "", y: "", b: "" },
    ch2: { r: "", y: "", b: "" },
    ch3: { r: "", y: "", b: "" },
    ch4: { r: "", y: "", b: "" },
  });

  const [existingDeviceIds, setExistingDeviceIds] = useState([]);

  // Popup
  const [showPopup, setShowPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");
  const [popupType, setPopupType] = useState("success");

  // Validation errors
  const [deviceNameError, setDeviceNameError] = useState("");
  const [deviceIdError, setDeviceIdError] = useState("");
  const [locationIdError, setLocationIdError] = useState("");

  // ------------------- Fetch Data -------------------
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const res = await axios.get(`${apiURL}/device-location`, {
          headers: { Authorization: token },
        });
        setLocations(res.data);
      } catch (err) {
        console.error("Error fetching locations:", err);
      }
    };
    fetchLocations();
  }, []);

  useEffect(() => {
    if (!isEdit) {
      const fetchDeviceIds = async () => {
        try {
          const res = await axios.get(`${apiURL}/deviceManagement`, {
            headers: { Authorization: token },
          });
          setExistingDeviceIds(res.data.map(d => d.device_id));
        } catch (err) {
          console.error("Error fetching device IDs:", err);
        }
      };
      fetchDeviceIds();
      return;
    }

    const fetchDevice = async () => {
      try {
        const res = await axios.get(`${apiURL}/getBigIODeviceById/${dev_id}`, {
          headers: { Authorization: token },
        });

        // Adjust based on your API response
        const device = res.data.bigio_devices?.find(d => String(d.dev_id) === String(dev_id)) || res.data;
        if (!device) throw new Error("Device not found");

        setDeviceName(device.device_name || "");
        setDeviceId(device.device_id || "");
        setSerialNo(device.serial_no || "");
        setSimNo(device.sim_no || "");
        setStatus(device.is_active ? "true" : "false");
        setLocationId(device.loc_id || "");

        if (device.channels) {
          const newPhaseType = {};
          const newPhaseNames = {};
          Object.keys(device.channels).forEach(ch => {
            newPhaseType[ch] = device.channels[ch].phaseType?.toString() || "";
            const { r = "", y = "", b = "" } = device.channels[ch];
            newPhaseNames[ch] = { r, y, b };
          });
          setPhaseType(newPhaseType);
          setPhaseNames(newPhaseNames);
        }
      } catch (err) {
        console.error("Error fetching device:", err);
        setShowPopup(true);
        setPopupType("error");
        setPopupMessage("Failed to fetch device data");
      }
    };
    fetchDevice();
  }, [dev_id]);

  // ------------------- Validation -------------------
  const validateForm = () => {
    let valid = true;
    if (!deviceName.trim()) { setDeviceNameError("Device Name is required"); valid = false; } else setDeviceNameError("");
    if (!isEdit && !deviceId.trim()) { setDeviceIdError("Device ID is required"); valid = false; } else setDeviceIdError("");
    if (!locationId) { setLocationIdError("Location is required"); valid = false; } else setLocationIdError("");
    return valid;
  };

  // ------------------- Submit -------------------
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (!isEdit && existingDeviceIds.includes(deviceId.trim())) {
      setDeviceIdError("Device ID already exists");
      return;
    }

    const mergedChannels = {};
    [1, 2, 3, 4].forEach(ch => {
      mergedChannels[`ch${ch}`] = { phaseType: Number(phaseType[`ch${ch}`]), ...phaseNames[`ch${ch}`] };
    });

    const payload = {
      device:"bigio",
      device_name: deviceName,
      serial_no: serialNo,
      sim_no: simNo,
      is_active: status === "true",
      loc_id: locationId,
      channels: mergedChannels,
      ...(isEdit ? {} : { device_id: deviceId }), // only send device_id on add
    };

    try {
      const url = isEdit ? `${apiURL}/updateBigIODevice/${dev_id}` : `${apiURL}/createDeviceManagement`;
      const method = isEdit ? axios.put : axios.post;
      const res = await method(url, payload, { headers: { "Content-Type": "application/json", Authorization: token } });

      setShowPopup(true);
      setPopupType("success");
      setPopupMessage(res.data.message || (isEdit ? "Device updated successfully!" : "Device created successfully!"));
      setTimeout(() => navigate("/device-list"), 2000);
    } catch (err) {
      console.error("Error submitting device:", err);
      setShowPopup(true);
      setPopupType("error");
      setPopupMessage("Failed to submit device.");
    }
  };

  // ------------------- Render Channels -------------------
  const renderChannel = (ch) => (
    <div key={ch} className="grid grid-cols-1 md:grid-cols-5 gap-4">
      <div className="mb-4 flex items-center justify-center">
        <div className="w-full flex items-center justify-center py-2 px-3 text-center font-bold text-white">Channel {ch}</div>
      </div>

      <div className="mb-4">
        <label className="block text-sm font-bold mb-2">Phase Type</label>
        <select value={phaseType[`ch${ch}`]} className="w-full py-2 px-3 rounded-lg border text-white" style={{ backgroundColor: "#0f172b" }}
          onChange={e => setPhaseType(prev => ({ ...prev, [`ch${ch}`]: e.target.value }))}>
          <option value="">Select Phase</option>
          <option value="1">Single Phase</option>
          <option value="3">Three Phase</option>
        </select>
      </div>

      <div className={`mb-4 ${phaseType[`ch${ch}`] === "3" ? "md:col-span-2" : ""}`}>
        <label className="block text-sm font-bold mb-2">{phaseType[`ch${ch}`] === "3" ? "Load Name" : "R Phase Name"}</label>
        <input type="text" className="bg-transparent border rounded w-full py-2 px-3"
          value={phaseNames[`ch${ch}`].r} onChange={e => setPhaseNames(prev => ({ ...prev, [`ch${ch}`]: { ...prev[`ch${ch}`], r: e.target.value } }))} />
      </div>

      {phaseType[`ch${ch}`] !== "3" && (
        <>
          <div className="mb-4">
            <label className="block text-sm font-bold mb-2">Y Phase Name</label>
            <input type="text" className="bg-transparent border rounded w-full py-2 px-3"
              value={phaseNames[`ch${ch}`].y} onChange={e => setPhaseNames(prev => ({ ...prev, [`ch${ch}`]: { ...prev[`ch${ch}`], y: e.target.value } }))} />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-bold mb-2">B Phase Name</label>
            <input type="text" className="bg-transparent border rounded w-full py-2 px-3"
              value={phaseNames[`ch${ch}`].b} onChange={e => setPhaseNames(prev => ({ ...prev, [`ch${ch}`]: { ...prev[`ch${ch}`], b: e.target.value } }))} />
          </div>
        </>
      )}
    </div>
  );

  // ------------------- Render -------------------
  return (
    <div className="flex flex-col items-start justify-start pt-4 pl-1">
      {showPopup && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
          <div className="bg-[#0c1220] text-white px-10 py-10 rounded-2xl shadow-2xl w-[500px] relative text-center">
            <span className="absolute top-4 right-6 text-gray-400 text-2xl cursor-pointer" onClick={() => setShowPopup(false)}>×</span>
            <div className={`w-14 h-14 mx-auto rounded-full flex items-center justify-center text-white text-2xl mb-6 ${popupType === "success" ? "bg-green-500" : "bg-red-500"}`}>{popupType === "success" ? "✓" : "!"}</div>
            <h2 className="text-2xl font-semibold mb-2">{popupMessage}</h2>
          </div>
        </div>
      )}

      <div className="font-bold text-2xl pb-2 pl-5"><h1>{isEdit ? "Edit BigIO Device" : "Create BigIO Device"}</h1></div>

      <form className="w-full p-5" onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {/* Device Name */}
          <div className="mb-4">
            <label className="block text-sm font-bold mb-2">Device Name *</label>
            <input type="text" className="bg-transparent border rounded w-full py-2 px-3" value={deviceName} onChange={e => { setDeviceName(e.target.value); if (e.target.value.trim()) setDeviceNameError(""); }} />
            {deviceNameError && <p className="text-red-500 text-xs">{deviceNameError}</p>}
          </div>

          {/* Device ID */}
          <div className="mb-4">
            <label className="block text-sm font-bold mb-2">Device ID *</label>
            <input type="text"
              className={`bg-transparent border rounded w-full py-2 px-3 ${isEdit ? "bg-gray-700 cursor-not-allowed" : ""}`}
              value={deviceId} readOnly={isEdit}
              onChange={e => setDeviceId(e.target.value)} />
            {deviceIdError && <p className="text-red-500 text-xs">{deviceIdError}</p>}
          </div>

          {/* Serial & Sim */}
          <div className="mb-4">
            <label className="block text-sm font-bold mb-2">Serial No.</label>
            <input type="text" className="bg-transparent border rounded w-full py-2 px-3" value={serialNo} onChange={e => setSerialNo(e.target.value)} />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-bold mb-2">Sim No.</label>
            <input type="text" className="bg-transparent border rounded w-full py-2 px-3" value={simNo} onChange={e => setSimNo(e.target.value)} />
          </div>

          {/* Location */}
          <div className="mb-4">
            <label className="block text-sm font-bold mb-2 text-white">Location *</label>
            <select className="w-full py-2 px-3 rounded-lg border text-white" style={{ backgroundColor: "#0f172b" }} value={locationId} onChange={e => { setLocationId(e.target.value); if (e.target.value) setLocationIdError(""); }}>
              <option value="">Select a location</option>
              {locations.map(loc => <option key={loc.loc_id} value={loc.loc_id}>{loc.loc_name}</option>)}
            </select>
            {locationIdError && <p className="text-red-500 text-xs">{locationIdError}</p>}
          </div>
          {/* Status (Edit mode only) */}
{isEdit && (
  <div className="mb-4">
    <label className="block text-sm font-bold mb-2">Status</label>
    <select
      className="w-full py-2 px-3 rounded-lg border text-white"
      style={{ backgroundColor: "#0f172b" }}
      value={status}
      onChange={(e) => setStatus(e.target.value)}
    >
      <option value="true">Active</option>
      <option value="false">Inactive</option>
    </select>
  </div>
)}

        </div>

        {[1, 2, 3, 4].map(ch => renderChannel(ch))}

        <div className="flex items-center justify-end mt-4 gap-4">
          <button type="button" className="font-bold px-4 py-2 text-black rounded-lg" style={{ backgroundColor: "#D2DE07" }} onClick={() => navigate("/device-list")}>Cancel</button>
          <button type="submit" className="font-bold px-4 py-2 text-black rounded-lg" style={{ backgroundColor: "#D2DE07" }}>{isEdit ? "Update" : "Submit"}</button>
        </div>
      </form>
    </div>
  );
};

export default BigIODeviceForm;
