import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { FaEllipsisV, FaPencilAlt, FaTrash } from "react-icons/fa";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";
import { IoFilter } from "react-icons/io5";
import { TfiControlSkipBackward, TfiControlSkipForward } from "react-icons/tfi";
import { useNavigate } from "react-router-dom";
import SuccessPopup from "../system-management/successPopUP";
import "./device.css";

const DeviceList = () => {
  const [devices, setDevices] = useState([]);
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const [activeTab, setActiveTab] = useState("iatm");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOption, setSelectedOption] = useState("");
  const [filterDropdownOpen, setFilterDropdownOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [showDeleteSuccessPopup, setShowDeleteSuccessPopup] = useState(false);

  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  const options = [
    { value: "", label: "All" },
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
  ];

  const apiURL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token") || sessionStorage.getItem("token");

  // --- Fetch devices per tab ---
  const fetchDevices = async (tab = activeTab) => {
    try {
      const res = await axios.get(`${apiURL}/deviceManagement`, {
        headers: { Authorization: token },
      });

      // Log response for debugging
      console.log("Devices fetched:", res.data);

      switch (tab) {
        case "iatm":
          setDevices(res.data.iatm_devices || []);
          break;
        case "bigio":
          setDevices(res.data.bigio_devices || []);
          break;
        case "neon":
          setDevices(res.data.neon_devices || []);
          break;
      }
    } catch (err) {
      console.error("Error fetching devices:", err);
      setDevices([]);
    }
  };

  useEffect(() => {
    fetchDevices(activeTab);
  }, [activeTab]);

  // --- Filter & Search ---
  const filteredDevices = devices.filter((device) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      device.device_name?.toLowerCase().includes(query) ||
      device.device_id?.toLowerCase().includes(query) ||
      device.did?.toLowerCase().includes(query);

    const status = device.is_active ? "active" : "inactive";
    const matchesStatus = selectedOption === "" || status === selectedOption;

    return matchesSearch && matchesStatus;
  });

  // --- Pagination ---
  const totalPages = Math.ceil(filteredDevices.length / itemsPerPage);
  const paginatedDevices = filteredDevices.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // --- Handlers ---
  const handleAddDevice = () => {
    if (activeTab === "iatm") navigate("/device-add");
    else if (activeTab === "bigio") navigate("/bigio-device-add");
    else if (activeTab === "neon") navigate("/neon-device-add");
  };

  const handleEdit = (device) => {
    if (activeTab === "iatm") navigate(`/device-edit/${device.dev_id}`);
    else if (activeTab === "bigio") navigate(`/bigio-device-edit/${device.dev_id}`);
    else if (activeTab === "neon") navigate(`/neon-device-edit/${device.dev_id}`);
  };

  const handleDeleteClick = (device) => {
  let deviceForDelete = { ...device };

  // Ensure dev_id exists
  if (activeTab === "bigio") {
    deviceForDelete.dev_id = device.dev_id || device.dev_id; // fallback
  } else if (activeTab === "neon") {
    deviceForDelete.dev_id = device.dev_id || device.dev_id; // fallback
  } // iatm already has dev_id

  setSelectedDevice(deviceForDelete);
  setDeleteModalOpen(true);
};


  const confirmDeleteDevice = async () => {
  if (!selectedDevice) return;

  try {
    // Determine the correct device ID and endpoint based on activeTab
    let id;
    let endpoint;

    switch (activeTab) {
      case "iatm":
        id = selectedDevice.dev_id; // Ensure this matches your DB column
        endpoint = `${apiURL}/deviceManagement/${id}`;
        break;
      case "bigio":
        id = selectedDevice.dev_id; // Ensure this matches your DB column
        endpoint = `${apiURL}/deleteBigIODevice/${id}`;
        break;
      case "neon":
        id = selectedDevice.dev_id; // or did if your DB uses that
        endpoint = `${apiURL}/deleteNeonDevice/${id}`;
        break;
      default: // iatm or others
        id = selectedDevice.dev_id;
        endpoint = `${apiURL}/deviceManagement2/${id}`;
    }

    console.log(`[Delete] Device Type: ${activeTab}, ID: ${id}, Endpoint: ${endpoint}`);

    // Call backend delete API
    const response = await axios.delete(endpoint, { headers: { Authorization: token } });

    console.log("Delete successful:", response.data);
    setShowDeleteSuccessPopup(true);

    // Remove deleted device from local state
    setDevices((prev) =>
      prev.filter((d) =>
        activeTab === "neon"
          ? d.dev_id !== selectedDevice.dev_id // use dev_id or did consistently
          : d.dev_id !== selectedDevice.dev_id
      )
    );
  } catch (err) {
    console.error("Delete failed:", err.response?.data || err.message);
    alert("Error deleting device: " + (err.response?.data?.message || err.message));
  } finally {
    setDeleteModalOpen(false);
    setSelectedDevice(null);
  }
};

  // --- Columns & Row Values ---
// --- Columns & Row Values ---
const getColumns = () => {
  switch (activeTab) {
    case "bigio":
      return ["Device Name", "Device ID", "Location ID", "Serial No", "Sim No", "Status", "Action"];
    case "neon":
      return [
        "DID",
        "Device Name",
        "MAC ID",
        "Device Type",
        "Topic",
        "Response",
        "Location",
        "Status",   // ✅ Added Status column
        "Action",
      ];
    default:
      return [
        "Device Name",
        "Device ID",
        "Location ID",
        "Serial No",
        "Sim No",
        "Batteries",
        "Total Voltage",
        "Status",
        "Action",
      ];
  }
};

const getRowValues = (device) => {
  switch (activeTab) {
    case "bigio":
      return [
        device.device_name,
        device.device_id,
        device.loc_id,
        device.serial_no,
        device.sim_no,
        device.is_active ? "Active" : "Inactive",
      ];
    case "neon":
      return [
        device.did,
        device.device_name,
        device.macid,
        device.device_type,
        device.topic || "-",
        device.response || "-",
        device.loc_name || device.loc_id,
        device.is_active ? "Active" : "Inactive", // ✅ Added status value
      ];
    default:
      return [
        device.device_name,
        device.device_id,
        device.loc_id,
        device.serial_no,
        device.sim_no,
        device.no_of_batteries,
        device.total_battery_vol,
        device.is_active ? "Active" : "Inactive",
      ];
  }
};



  const getStatusColor = (isActive) => (isActive ? "#10B981" : "#EF4444");

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setDropdownOpen(null);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const resetFilters = () => {
    setSelectedOption("");
    setSearchQuery("");
    setFilterDropdownOpen(false);
    setCurrentPage(1);
  };

  return (
    <div className="flex-1 overflow-visible p-3 w-full text-white">
      {/* Tabs */}
      <div className="flex gap-6 border-b border-gray-700 mb-4">
        {["iatm", "bigio", "neon"].map((tab) => (
          <button
            key={tab}
            onClick={() => { setActiveTab(tab); setCurrentPage(1); }}
            className={`relative pb-2 text-sm font-medium transition-colors duration-200 ${
              activeTab === tab ? "text-[rgb(210,222,7)]" : "text-gray-300 hover:text-gray-100"
            }`}
            style={{ background: "transparent" }}
          >
            {tab.toUpperCase()}
            {activeTab === tab && (
              <span
                className="absolute left-0 bottom-0 w-full h-[2px] rounded"
                style={{ backgroundColor: "rgb(210, 222, 7)" }}
              />
            )}
          </button>
        ))}
      </div>

      {/* Search / Filter / Add */}
      <div className="flex flex-wrap justify-end items-center gap-4 mb-4">
        <input
          type="text"
          placeholder="Search Device"
          className="pl-4 pr-10 py-2 h-10 rounded-md border border-white bg-transparent"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        <div className="relative">
          <div
            className="flex items-center justify-between gap-2 border border-white rounded-md px-4 py-2 h-10 cursor-pointer min-w-[130px]"
            onClick={() => setFilterDropdownOpen(!filterDropdownOpen)}
          >
            <span>{selectedOption ? options.find((o) => o.value === selectedOption)?.label : "Filter By"}</span>
            <IoFilter />
          </div>
          {filterDropdownOpen && (
            <div className="absolute top-full left-0 mt-1 w-full bg-[#0f172b] border border-white rounded-md z-10">
              {options.map((opt) => (
                <div
                  key={opt.value}
                  className={`px-4 py-2 cursor-pointer hover:bg-gray-700 ${selectedOption === opt.value ? "bg-gray-700 font-medium" : ""}`}
                  onClick={() => { setSelectedOption(opt.value); setFilterDropdownOpen(false); setCurrentPage(1); }}
                >
                  {opt.label}
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          className="px-4 py-2 font-bold text-black rounded-md bg-[#D2DE07]"
          onClick={handleAddDevice}
        >
          + Add Device
        </button>
      </div>

      {/* Table */}
      <div className="overflow-visible relative">
        <table className="table-auto w-full min-w-full">
          <thead className="border-separate border-spacing-x-5 border-spacing-y-2 bg-[#0f172b] text-white">
            <tr>
              {getColumns().map((col) => (
                <th key={col} className="px-4 py-2 text-left">{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedDevices.length > 0 ? (
              paginatedDevices.map((device, index) => {
                const rowKey = `device-${index}`;
                const rowValues = getRowValues(device);
                return (
                  <tr key={rowKey} className="text-sm border-b border-gray-600 hover:bg-[#1a253f]">
                    {rowValues.map((val, idx) => (
                      <td key={idx} className="px-4 py-2" style={idx === rowValues.length - 2 && val === "Active" ? { color: getStatusColor(true), fontWeight: 500 } : {}}>
                        {val}
                      </td>
                    ))}
                    <td className="px-4 py-2 relative">
                      <FaEllipsisV className="cursor-pointer" onClick={() => setDropdownOpen(dropdownOpen === rowKey ? null : rowKey)} />
                      {dropdownOpen === rowKey && (
                        <div className="absolute right-0 mt-2 w-32 bg-[#0f172b] rounded-md shadow-lg z-10" ref={dropdownRef}>
                          <div className="flex items-center justify-between py-2 px-4 hover:bg-[#1a253f] cursor-pointer rounded-md" onClick={() => handleEdit(device)}>
                            Edit <FaPencilAlt className="ml-2" />
                          </div>
                          <div className="flex items-center justify-between py-2 px-4 hover:bg-[#1a253f] cursor-pointer rounded-md" onClick={() => handleDeleteClick(device)}>
                            Delete <FaTrash className="ml-2" />
                          </div>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={getColumns().length} className="text-center text-gray-400 p-4">
                  {searchQuery || selectedOption ? "No devices found matching your search criteria" : "No devices found"}
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Pagination */}
        <div className="flex justify-between items-center mt-4 text-white">
          <div className="flex items-center gap-4">
            <span>Items per page:</span>
            <select
              value={itemsPerPage}
              onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }}
              className="bg-[#0f172b] border border-gray-600 rounded px-2 py-1"
            >
              {[5, 10, 25, 50].map((num) => <option key={num} value={num}>{num}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-4">
            <span>Page {currentPage} of {totalPages || 1}</span>
            <button onClick={() => setCurrentPage(1)} disabled={currentPage === 1}><TfiControlSkipBackward /></button>
            <button onClick={() => setCurrentPage((p) => Math.max(p-1,1))} disabled={currentPage===1}><IoIosArrowBack /></button>
            <button onClick={() => setCurrentPage((p) => Math.min(p+1,totalPages))} disabled={currentPage===totalPages}><IoIosArrowForward /></button>
            <button onClick={() => setCurrentPage(totalPages)} disabled={currentPage===totalPages}><TfiControlSkipForward /></button>
          </div>
        </div>
      </div>

      {/* Delete modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-[#0f172b] p-6 rounded-lg text-white w-[400px]">
            <h2 className="text-lg font-bold mb-4">Confirm Delete</h2>
            <p className="mb-4">Are you sure you want to delete this device?</p>
            <div className="flex justify-end gap-2">
              <button className="bg-gray-600 px-4 py-2 rounded hover:bg-gray-700" onClick={() => setDeleteModalOpen(false)}>Cancel</button>
              <button className="bg-red-600 px-4 py-2 rounded hover:bg-red-700" onClick={confirmDeleteDevice}>Delete</button>
            </div>
          </div>
        </div>
      )}

      <SuccessPopup
        isOpen={showDeleteSuccessPopup}
        onClose={() => setShowDeleteSuccessPopup(false)}
        message="Device Deleted Successfully"
      />
    </div>
  );
};

export default DeviceList;
