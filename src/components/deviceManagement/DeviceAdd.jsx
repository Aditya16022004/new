import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUpload, faChevronDown } from "@fortawesome/free-solid-svg-icons";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

const DeviceAdd = () => {
  const navigate = useNavigate();

  // Form state
  const [deviceName, setDeviceName] = useState("");
  const [deviceNameError, setDeviceNameError] = useState("");

  const [deviceId, setDeviceId] = useState("");
  const [deviceIdError, setDeviceIdError] = useState("");

  const [serialNo, setSerialNo] = useState("");
  const [serialNoError, setSerialNoError] = useState("");

  const [simNo, setSimNo] = useState("");
  const [simNoError, setSimNoError] = useState("");

  const [noOfBatteries, setNoOfBatteries] = useState("");
  const [noOfBatteriesError, setNoOfBatteriesError] = useState("");

  const [totalBatteryVoltage, setTotalBatteryVoltage] = useState("");
  const [totalBatteryVoltageError, setTotalBatteryVoltageError] = useState("");

  const [status, setStatus] = useState("true"); // default active
  // State to store locations
  const [locations, setLocations] = useState([]);


  // Popup
  const [showPopup, setShowPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState("");
  const [popupType, setPopupType] = useState("success");

  const [locationId, setLocationId] = useState("");
  const [locationIdError, setLocationIdError] = useState("");

  const [existingDeviceIds, setExistingDeviceIds] = useState([]);

  // Validation helpers
  const isNonEmpty = (val) => {
    if (val === null || val === undefined) return false;
    return String(val).trim().length > 0;
  };


  const validateForm = () => {
    let valid = true;

    if (!isNonEmpty(deviceName)) {
      setDeviceNameError("Device Name is required");
      valid = false;
    } else setDeviceNameError("");

    if (!isNonEmpty(deviceId)) {
      setDeviceIdError("Device ID is required");
      valid = false;
    } else setDeviceIdError("");

    // if (!isNonEmpty(serialNo)) {
    //   setSerialNoError("Serial No is required");
    //   valid = false;
    // } else setSerialNoError("");

    // if (!isNonEmpty(simNo)) {
    //   setSimNoError("Sim No is required");
    //   valid = false;
    // } else setSimNoError("");

    if (!isNonEmpty(noOfBatteries)) {
      setNoOfBatteriesError("No. of Batteries is required");
      valid = false;
    } else setNoOfBatteriesError("");

    if (!isNonEmpty(totalBatteryVoltage)) {
      setTotalBatteryVoltageError("Total Battery Voltage is required");
      valid = false;
    } else setTotalBatteryVoltageError("");

    if (!isNonEmpty(locationId)) {
      setLocationIdError("Location Id is required");
      valid = false;
    } else setLocationIdError("");

    return valid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // run your existing validations
    if (!validateForm()) return;

    // ✅ extra validation for duplicate ID
    if (existingDeviceIds.includes(deviceId.trim())) {
      setDeviceIdError("Device ID already exists");
      return; // stop submit
    }

    const deviceData = {
      device_name: deviceName,
      device_id: deviceId,
      serial_no: serialNo,
      sim_no: simNo,
      no_of_batteries: noOfBatteries,
      total_battery_vol: totalBatteryVoltage,
      is_active: status === "true",
      loc_id: locationId,
    };

    try {
      const apiURL = import.meta.env.VITE_API_BASE_URL;
      const response = await axios.post(
        `${apiURL}/createDeviceManagement`,
        deviceData,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization:
              localStorage.getItem("token") || sessionStorage.getItem("token"),
          },
        }
      );

      if (response.status === 200 || response.status === 201) {
        setShowPopup(true);
        setPopupType("success");
        setPopupMessage(response.data.message || "Device created successfully!");
        setTimeout(() => {
          navigate("/device-list", { state: { deviceCreated: true } });
        }, 2000);
      }
    } catch (err) {
      console.error("Error creating device:", err);
      setShowPopup(true);
      setPopupType("error");
      setPopupMessage("Failed to create device.");
    }
  };

  // Fetch locations from your API
  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const apiURL = import.meta.env.VITE_API_BASE_URL;

        const response = await axios.get(`${apiURL}/device-location`, {
          headers: {
            "Content-Type": "application/json",
            Authorization:
              localStorage.getItem("token") || sessionStorage.getItem("token"),
          },
        });
        console.log("API response locations:", response.data);
        setLocations(response.data); // response should be an array of { loc_id, loc_name }
      } catch (error) {
        console.error("Error fetching locations:", error);
      }
    };

    fetchLocations();
  }, []);

  useEffect(() => {
    const fetchDeviceIds = async () => {
      try {
        const apiURL = import.meta.env.VITE_API_BASE_URL;
        const response = await axios.get(`${apiURL}/deviceManagement`, {
          headers: {
            "Content-Type": "application/json",
            Authorization:
              localStorage.getItem("token") || sessionStorage.getItem("token"),
          },
        });

        // assuming response.data is an array of devices
        const ids = response.data.map(device => device.device_id);
        setExistingDeviceIds(ids);
        console.log("Fetched device IDs:", ids);
      } catch (err) {
        console.error("Error fetching device IDs:", err);
      }
    };

    fetchDeviceIds();
  }, []);


  return (
    <div className="flex flex-col items-start justify-start pt-4 pl-1">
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
            <div
              className={`w-14 h-14 mx-auto rounded-full flex items-center justify-center text-white text-2xl mb-6 ${popupType === "success" ? "bg-green-500" : "bg-red-500"
                }`}
            >
              {popupType === "success" ? "✓" : "!"}
            </div>
            <h2 className="text-2xl font-semibold mb-2">{popupMessage}</h2>
          </div>
        </div>
      )}

      <div className="font-bold text-2xl pb-2 pl-5">
        <h1>Create Device</h1>
      </div>

      <form className="w-full p-5" onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Device Name */}
          <div className="mb-4">
            <label className="block text-sm font-bold mb-2">Device Name
              <span className="text-red-500"> *</span>
            </label>

            <input
              type="text"
              className="bg-transparent border rounded w-full py-2 px-3"
              value={deviceName}
              onChange={(e) => {
                setDeviceName(e.target.value);
                if (e.target.value.trim() !== "") setDeviceNameError(""); // clear error as soon as valid
              }}
            />

            {deviceNameError && (
              <p className="text-red-500 text-xs">{deviceNameError}</p>
            )}
          </div>

          {/* Device ID */}
          <div className="mb-4">
            <label className="block text-sm font-bold mb-2">
              Device ID <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              className="bg-transparent border rounded w-full py-2 px-3"
              value={deviceId}
              onChange={(e) => {
                const value = e.target.value.trim();
                setDeviceId(value);

                // clear previous error
                setDeviceIdError("");

                if (existingDeviceIds.some(id => id.toLowerCase() === value.toLowerCase())) {
                  setDeviceIdError("Device ID already exists");
                }
              }}
            />

            {deviceIdError && (
              <p className="text-red-500 text-xs">{deviceIdError}</p>
            )}
          </div>


          {/* Serial No */}
          <div className="mb-4">
            <label className="block text-sm font-bold mb-2">Serial No.</label>
            <input
              type="text"
              className="bg-transparent border rounded w-full py-2 px-3"
              value={serialNo}
              onChange={(e) => setSerialNo(e.target.value)}
            />
          </div>

          {/* Sim No */}
          <div className="mb-4">
            <label className="block text-sm font-bold mb-2">Sim No.</label>
            <input
              type="text"
              className="bg-transparent border rounded w-full py-2 px-3"
              value={simNo}
              onChange={(e) => setSimNo(e.target.value)}
            />
          </div>


          {/* No. of Batteries */}
          <div className="mb-4">
            <label className="block text-sm font-bold mb-2">
              No. of Batteries
              <span className="text-red-500"> *</span>
            </label>
            <input
              type="number"
              className="bg-transparent border rounded w-full py-2 px-3"
              value={noOfBatteries}
              onChange={(e) => {
                const value = Number(e.target.value);
                if (value >= 0) {
                  setNoOfBatteries(value);
                  setNoOfBatteriesError(""); // clear error if valid
                } else {
                  setNoOfBatteriesError("Value cannot be negative");
                }
              }}
            />
            {noOfBatteriesError && (
              <p className="text-red-500 text-xs">{noOfBatteriesError}</p>
            )}
          </div>

          {/* Total Battery Voltage */}
          <div className="mb-4">
            <label className="block text-sm font-bold mb-2">
              Total Battery Voltage
              <span className="text-red-500"> *</span>
            </label>
            <input
              type="number"
              className="bg-transparent border rounded w-full py-2 px-3"
              value={totalBatteryVoltage}
              onChange={(e) => {
                const value = Number(e.target.value);
                if (value >= 0) {
                  setTotalBatteryVoltage(value);
                  setTotalBatteryVoltageError("");
                } else {
                  setTotalBatteryVoltageError("Value cannot be negative");
                }
              }}
            />
            {totalBatteryVoltageError && (
              <p className="text-red-500 text-xs">{totalBatteryVoltageError}</p>
            )}
          </div>

          {/* Status */}
          {/* <div className="mb-4">
            <label className="block text-sm font-bold mb-2">Status
              <span className="text-red-500"> *</span>
            </label>
            <select

              className="bg-transparent border rounded w-full py-2 px-3"
              style={{
                backgroundColor: "#0f172b", // your theme background
              }}
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div> */}

          {/* Location Id */}
          <div className="mb-4">
            <label className="block text-sm font-bold mb-2 text-white">
              Location <span className="text-red-500"> *</span>
            </label>
            <select
              className="w-full py-2 px-3 rounded-lg border text-white"
              style={{
                backgroundColor: "#0f172b", // your theme background
              }}
              value={locationId}
              onChange={(e) => {
                setLocationId(e.target.value);
                if (e.target.value.trim() !== "") setLocationIdError("");
              }}
            >
              <option value="" className="text-gray-300 bg-[#0f172b]">
                Select a location
              </option>
              {locations.map((loc) => (
                <option
                  key={loc.loc_id}
                  value={loc.loc_id}
                  className="text-white bg-[#0f172b] hover:bg-[#1a253f]"
                >
                  {loc.loc_name}
                </option>
              ))}
            </select>
            {locationIdError && (
              <p className="text-red-500 text-xs mt-1">{locationIdError}</p>
            )}
          </div>


        </div>

        <div className="flex items-center justify-end">
          <div className="p-3">
            <button
              type="button"
              className="font-bold px-4 py-2 text-black rounded-lg hover:opacity-90"
              style={{ backgroundColor: "#D2DE07" }}
              onClick={() => navigate("/device-list")}
            >
              Cancel
            </button>
          </div>
          <div>
            <button
              type="submit"
              className="font-bold px-4 py-2 text-black rounded-lg hover:opacity-90"
              style={{ backgroundColor: "#D2DE07" }}
            >
              Submit
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default DeviceAdd;
