import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { FaEllipsisV, FaPencilAlt, FaTrash } from "react-icons/fa";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";
import { IoFilter } from "react-icons/io5";
import { TfiControlSkipBackward, TfiControlSkipForward } from "react-icons/tfi";
import { useNavigate } from "react-router-dom";
import SuccessPopup from "../system-management/successPopUP";
import "./device.css";
import DeviceEdit from "./DeviceEdit";
 
const DeviceList = () => {
  const [devices, setDevices] = useState([]);
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const navigate = useNavigate();
 
  // Search and Filter State Management
  const [searchQuery, setSearchQuery] = useState(""); // Search query state for device search
  const [selectedOption, setSelectedOption] = useState(""); // Filter by status state
  const [isOpen, setIsOpen] = useState(false); // Filter dropdown open/close state
 
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
 
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [showDeleteSuccessPopup, setShowDeleteSuccessPopup] = useState(false);
 
  // Filter options for device status
  const options = [
    { value: "", label: "All" },
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
  ];
 
  const handleDeleteClick = (dev_id, e) => {
    e.stopPropagation();
    console.log("Selected Device ID:", dev_id); // Debug
    setSelectedDevice(dev_id);
    setDeleteModalOpen(true);
  };
 
  const confirmDeleteDevice = async () => {
    try {
      const apiURL = import.meta.env.VITE_API_BASE_URL; // e.g. http://localhost:5000
 
      const response = await fetch(
        `${apiURL}/deviceManagement2/${selectedDevice}`,
        {
          method: "DELETE",
          headers: {
            Authorization:
              localStorage.getItem("token") || sessionStorage.getItem("token"),
          },
        }
      );
      console.log("Selected device for deletion:", selectedDevice);
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Failed to delete device");
 
      console.log("Delete response:", result.message);
      setShowDeleteSuccessPopup(true);
 
      // Update devices state without page reload
      const updatedDevices = devices.filter((d) => d.dev_id !== selectedDevice);
      setDevices(updatedDevices);
    } catch (err) {
      console.error("Delete failed:", err.message);
      alert("An error occurred: " + err.message);
    } finally {
      setDeleteModalOpen(false);
      setSelectedDevice(null);
    }
  };
 
  // Ref to detect outside clicks
  const dropdownRef = useRef(null);
 
  useEffect(() => {
    const fetchDevices = async () => {
      try {
        const apiURL = import.meta.env.VITE_API_BASE_URL;
        const res = await axios.get(`${apiURL}/deviceManagement`, {
          headers: {
            "Content-Type": "application/json",
            Authorization:
              localStorage.getItem("token") || sessionStorage.getItem("token"),
          },
        });
        setDevices(res.data);
      } catch (err) {
        console.error("Error fetching devices:", err);
      }
    };
    fetchDevices();
  }, []);
 
  const toggleDropdown = (rowKey, e) => {
    e.stopPropagation();
    setDropdownOpen(dropdownOpen === rowKey ? null : rowKey);
  };
 
const handleEdit = (dev_id, e) => {
  e.stopPropagation(); // prevent row click events
  console.log("Edit clicked for device:", dev_id);
  navigate(`/device-edit/${dev_id}`); // 👈 navigate to edit page
};
 
  const handleDelete = (dev_id, e) => {
    e.stopPropagation();
    console.log("Delete clicked for device:", dev_id);
  };
 
  // Handle filter dropdown selection
  const handleSelect = (option) => {
    setSelectedOption(option.value);
    setIsOpen(false);
    setCurrentPage(1); // Reset to first page when filter changes
  };
 
  // Reset filters function
  const resetFilters = () => {
    setSelectedOption("");
    setSearchQuery("");
    setIsOpen(false);
    setCurrentPage(1); // Reset to first page when filters reset
  };
 
  // Filter devices based on search query and selected status
  const filteredDevices = Array.isArray(devices)
    ? devices.filter((device) => {
        const query = searchQuery.toLowerCase();
        // Search only by device name and device ID
        const matchesSearch =
          device.device_name?.toLowerCase().includes(query) ||
          device.device_id?.toLowerCase().includes(query);
 
        // Filter by status - convert boolean is_active to string for comparison
        const deviceStatus = device.is_active ? "active" : "inactive";
        const matchesStatus =
          selectedOption === "" || deviceStatus === selectedOption;
 
        return matchesSearch && matchesStatus;
      })
    : [];
 
  // Pagination calculations
  const totalPages = Math.ceil(filteredDevices.length / itemsPerPage);
  const paginatedDevices = filteredDevices.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
 
  // Reset to first page when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);
 
  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      // If dropdown is open and clicked target is not inside dropdownRef
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
 
  // Helper function to get status color
  const getStatusColor = (isActive) => {
    return isActive ? "#10B981" : "#EF4444"; // Green for active, red for inactive
  };
 
  return (
    <div className="flex-1 overflow-visible p-3 w-full">
      {/* Header Section */}
      <div>
        <h1 className="text-xl font-bold text-white">Device Management</h1>
        <h4 className="text-xs md:text-sm pt-1 text-gray-400">Device List /</h4>
      </div>
 
      {/* Search and Filter Section */}
      <div className="flex flex-wrap justify-end items-center gap-4 mt-4 mb-4">
        <div className="flex items-center gap-4 w-full md:w-auto">
          {/* Search Device Input */}
          <div className="relative w-full md:w-[250px] ml-auto ">
            <input
              type="text"
              placeholder="Search Device"
              className="pl-4 pr-10 py-2 h-10 rounded-md border border-white text-white bg-transparent focus:outline-none w-full"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 pointer-events-none">
              <lord-icon
                src="https://cdn.lordicon.com/pagmnkiz.json"
                trigger="hover"
                colors="primary:#ffffff,secondary:#9ce5f4"
                style={{ width: "20px", height: "20px" }}
              ></lord-icon>
            </span>
          </div>
 
          {/* Filter by Status Dropdown */}
          <div className="relative">
            <div
              className="flex items-center justify-between gap-2 border border-white rounded-md px-4 py-2 h-10 cursor-pointer min-w-[130px]"
              onClick={() => setIsOpen(!isOpen)}
            >
              <span className="text-white">
                {selectedOption
                  ? options.find((opt) => opt.value === selectedOption)?.label
                  : "Filter By"}
              </span>
              <IoFilter className="text-white" />
            </div>
            {isOpen && (
              <div className="absolute top-full left-0 mt-1 w-full bg-[#0f172b] border border-white rounded-md z-10">
                {options.map((option) => (
                  <div
                    key={option.value}
                    className={`px-4 py-2 cursor-pointer hover:bg-gray-700 text-white ${
                      selectedOption === option.value
                        ? "bg-gray-700 font-medium"
                        : ""
                    }`}
                    onClick={() => handleSelect(option)}
                  >
                    {option.label}
                  </div>
                ))}
              </div>
            )}
          </div>
 
          {/* Reset Filters Button */}
          <div
            className="flex items-center justify-center h-10 w-10 border border-white rounded-md cursor-pointer hover:bg-gray-700"
            onClick={resetFilters}
          >
            <lord-icon
              src="https://cdn.lordicon.com/rsbokaso.json"
              trigger="hover"
              colors="primary:#ffffff"
              style={{ width: "20px", height: "20px" }}
            ></lord-icon>
          </div>
        </div>
 
        {/* Add Device Button */}
        <button
          onClick={() => navigate("/device-add")}
          className="px-4 py-2 font-bold text-black rounded-md cursor-pointer hover:opacity-90"
          style={{ backgroundColor: "#D2DE07" }}
        >
          + Add Device
        </button>
      </div>
 
      {/* Table Section with Filtered and Paginated Data */}
      <div className="overflow-visible relative">
        <table className="table-auto w-full min-w-full">
          <thead className="border-separate border-spacing-x-5 border-spacing-y-2 bg-[#0f172b] text-white">
            <tr>
              <th className="px-4 py-2 text-left">Device Name</th>
              <th className="px-4 py-2 text-left">Device ID</th>
              <th className="px-4 py-2 text-left">Location ID</th>
              <th className="px-4 py-2 text-left">Serial No</th>
              <th className="px-4 py-2 text-left">Sim No</th>
              <th className="px-4 py-2 text-left">Batteries</th>
              <th className="px-4 py-2 text-left">Total Voltage</th>
              <th className="px-4 py-2 text-left">Status</th>
              <th className="px-4 py-2 text-left">Action</th>
            </tr>
          </thead>
          <tbody>
            {paginatedDevices.length > 0 ? (
              paginatedDevices.map((device, index) => {
                const rowKey = `device-${index}`;
                return (
                  <tr
                    key={rowKey}
                    className="text-sm border-b border-gray-600 hover:bg-[#1a253f] text-white"
                  >
                    <td className="px-4 py-2">{device.device_name}</td>
                    <td className="px-4 py-2">{device.device_id}</td>
                    <td className="px-4 py-2">{device.loc_id}</td>
                    <td className="px-4 py-2">{device.serial_no}</td>
                    <td className="px-4 py-2">{device.sim_no}</td>
                    <td className="px-4 py-2">{device.no_of_batteries}</td>
                    <td className="px-4 py-2">{device.total_battery_vol}</td>
                    <td className="px-4 py-2">
                      <span
                        style={{
                          color: getStatusColor(device.is_active),
                          fontWeight: "500",
                        }}
                      >
                        {device.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-2 relative">
                      <FaEllipsisV
                        className="cursor-pointer"
                        onClick={(e) => toggleDropdown(rowKey, e)}
                      />
                      {dropdownOpen === rowKey && (
                        <div
                          className="absolute right-0 mt-2 w-32 bg-[#0f172b] rounded-md shadow-lg z-10"
                          ref={dropdownRef}
                        >
                          <div
                            className="flex items-center justify-between py-2 px-4 hover:bg-[#1a253f] cursor-pointer rounded-md"
                            onClick={(e) => handleEdit(device.dev_id, e)}
                          >
                            Edit <FaPencilAlt className="ml-2" />
                          </div>
                          <div
                            className="flex items-center justify-between py-2 px-4 hover:bg-[#1a253f] cursor-pointer rounded-md"
                            onClick={(e) => handleDeleteClick(device.dev_id, e)}
                          >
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
                <td colSpan="9" className="text-center text-gray-400 p-4">
                  {searchQuery || selectedOption
                    ? "No devices found matching your search criteria"
                    : "No devices found"}
                </td>
              </tr>
            )}
          </tbody>
        </table>
 
        {/* Pagination Controls */}
        <div className="flex justify-between items-center mt-4 text-white">
          <div className="flex items-center gap-4">
            <span>Items per page:</span>
            <select
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-[#0f172b] border border-gray-600 rounded px-2 py-1"
            >
              {[5, 10, 25, 50].map((num) => (
                <option key={num} value={num}>
                  {num}
                </option>
              ))}
            </select>
          </div>
 
          <div className="flex items-center gap-4">
            <span>
              Page {currentPage} of {totalPages || 1}
            </span>
            <button
              onClick={() => setCurrentPage(1)}
              disabled={currentPage === 1}
              className="disabled:opacity-50"
            >
              <TfiControlSkipBackward />
            </button>
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="disabled:opacity-50"
            >
              <IoIosArrowBack />
            </button>
            <button
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="disabled:opacity-50"
            >
              <IoIosArrowForward />
            </button>
            <button
              onClick={() => setCurrentPage(totalPages)}
              disabled={currentPage === totalPages}
              className="disabled:opacity-50"
            >
              <TfiControlSkipForward />
            </button>
          </div>
        </div>
      </div>
 
      {/* Delete Confirmation Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-[#0f172b] p-6 rounded-lg text-white w-[400px]">
            <h2 className="text-lg font-bold mb-4">Confirm Delete</h2>
            <p className="mb-4">Are you sure you want to delete this device?</p>
            <div className="flex justify-end gap-2">
              <button
                className="bg-gray-600 px-4 py-2 rounded hover:bg-gray-700"
                onClick={() => setDeleteModalOpen(false)}
              >
                Cancel
              </button>
              <button
                className="bg-red-600 px-4 py-2 rounded hover:bg-red-700"
                onClick={confirmDeleteDevice}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
 
      {/* Delete Success Popup */}
      <SuccessPopup
        isOpen={showDeleteSuccessPopup}
        onClose={() => setShowDeleteSuccessPopup(false)}
        message="Device Deleted Successfully"
      />
    </div>
  );
};
 
export default DeviceList;
 