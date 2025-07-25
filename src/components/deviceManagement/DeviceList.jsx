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
  const navigate = useNavigate();

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOption, setSelectedOption] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  // Delete modal & popup
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [showDeleteSuccessPopup, setShowDeleteSuccessPopup] = useState(false);

  // Tabs
  const [activeTab, setActiveTab] = useState("iatm");

  // filter dropdown options
  const options = [
    { value: "", label: "All" },
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
  ];

  // Dropdown ref
  const dropdownRef = useRef(null);

  // Fetch devices from API based on tab
  // Fetch devices for each tab from its own endpoint
  // fetchDevices will handle iATM from API and Piazza/Izion as static
  const fetchDevices = async (tab = "iatm") => {
    try {
      if (tab === "iatm") {
        const apiURL = import.meta.env.VITE_API_BASE_URL;
        const res = await axios.get(`${apiURL}/deviceManagement`, {
          headers: {
            "Content-Type": "application/json",
            Authorization:
              localStorage.getItem("token") || sessionStorage.getItem("token"),
          },
        });
        setDevices(res.data);
      } else if (tab === "bigio") {
        // Static data for Piazza
        setDevices([
          {
            device_name: "bigio Device 1",
            device_id: "PZ001",
            loc_id: 101,
            serial_no: "PZ-SN-01",
            sim_no: "PZ-SIM-01",
            no_of_batteries: 2,
            total_battery_vol: 12,
            is_active: true,
          },
          {
            device_name: "bigio Device 2",
            device_id: "PZ002",
            loc_id: 102,
            serial_no: "PZ-SN-02",
            sim_no: "PZ-SIM-02",
            no_of_batteries: 4,
            total_battery_vol: 24,
            is_active: false,
          },
        ]);
      } else if (tab === "izion") {
        // Static data for Izion
        setDevices([
          {
            device_name: "Izion Device A",
            device_id: "IZ100",
            loc_id: 201,
            serial_no: "IZ-SN-A",
            sim_no: "IZ-SIM-A",
            no_of_batteries: 3,
            total_battery_vol: 18,
            is_active: true,
          },
          {
            device_name: "Izion Device B",
            device_id: "IZ200",
            loc_id: 202,
            serial_no: "IZ-SN-B",
            sim_no: "IZ-SIM-B",
            no_of_batteries: 6,
            total_battery_vol: 36,
            is_active: true,
          },
        ]);
      }
    } catch (err) {
      console.error("Error fetching devices:", err);
    }
  };

  // On initial load, fetch iATM
  useEffect(() => {
    fetchDevices("iatm");
  }, []);

  const toggleDropdown = (rowKey, e) => {
    e.stopPropagation();
    setDropdownOpen(dropdownOpen === rowKey ? null : rowKey);
  };

  const handleEdit = (dev_id, e) => {
    e.stopPropagation();
    navigate(`/device-edit/${dev_id}`);
  };

  const handleDeleteClick = (dev_id, e) => {
    e.stopPropagation();
    setSelectedDevice(dev_id);
    setDeleteModalOpen(true);
  };

  const confirmDeleteDevice = async () => {
    try {
      const apiURL = import.meta.env.VITE_API_BASE_URL;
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
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.error || "Failed to delete device");

      setShowDeleteSuccessPopup(true);
      setDevices((prev) => prev.filter((d) => d.dev_id !== selectedDevice));
    } catch (err) {
      console.error("Delete failed:", err.message);
      alert("An error occurred: " + err.message);
    } finally {
      setDeleteModalOpen(false);
      setSelectedDevice(null);
    }
  };

  // filter handling
  const handleSelect = (option) => {
    setSelectedOption(option.value);
    setIsOpen(false);
    setCurrentPage(1);
  };

  const resetFilters = () => {
    setSelectedOption("");
    setSearchQuery("");
    setIsOpen(false);
    setCurrentPage(1);
  };

  // search & filter
  const filteredDevices = devices.filter((device) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      device.device_name?.toLowerCase().includes(query) ||
      device.device_id?.toLowerCase().includes(query);
    const status = device.is_active ? "active" : "inactive";
    const matchesStatus = selectedOption === "" || status === selectedOption;
    return matchesSearch && matchesStatus;
  });

  // pagination
  const totalPages = Math.ceil(filteredDevices.length / itemsPerPage);
  const paginatedDevices = filteredDevices.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // reset page when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  // click outside dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getStatusColor = (isActive) => {
    return isActive ? "#10B981" : "#EF4444";
  };

  return (
    <div className="flex-1 overflow-visible p-3 w-full">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">Device Management</h1>
        <h4 className="text-xs md:text-sm pt-1 text-gray-400">Device List /</h4>
      </div>

      {/* Tabs */}
      <div className="flex gap-6 border-b border-gray-700 mb-4">
        {["iatm", "bigio", "izion"].map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              setCurrentPage(1);
              fetchDevices(tab); // 👈 this will now handle static data for piazza/izion
            }}
            className={`relative pb-2 text-sm font-medium transition-colors duration-200 ${activeTab === tab
              ? "text-[rgb(210,222,7)]"
              : "text-gray-300 hover:text-gray-100"
              }`}

            style={{ background: "transparent" }}
          >
            {tab.toUpperCase()}
            {activeTab === tab && (
              <span
                className="absolute left-0 bottom-0 w-full h-[2px] rounded"
                style={{ backgroundColor: "rgb(210, 222, 7)" }}
              ></span>
            )}

          </button>
        ))}
      </div>


      {/* Search and Filter */}
      <div className="flex flex-wrap justify-end items-center gap-4 mb-4">
        <div className="flex items-center gap-4 w-full md:w-auto">
          {/* search */}
          <div className="relative w-full md:w-[250px] ml-auto ">
            <input
              type="text"
              placeholder="Search Device"
              className="pl-4 pr-10 py-2 h-10 rounded-md border border-white text-white bg-transparent focus:outline-none w-full"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          {/* filter */}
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
                    className={`px-4 py-2 cursor-pointer hover:bg-gray-700 text-white ${selectedOption === option.value ? "bg-gray-700 font-medium" : ""
                      }`}
                    onClick={() => handleSelect(option)}
                  >
                    {option.label}
                  </div>
                ))}
              </div>
            )}
          </div>
          {/* reset */}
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
        {/* add */}
        <button
          onClick={() => navigate("/device-add")}
          className="px-4 py-2 font-bold text-black rounded-md cursor-pointer hover:opacity-90"
          style={{ backgroundColor: "#D2DE07" }}
        >
          + Add Device
        </button>
      </div>

      {/* Table */}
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

        {/* Pagination */}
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

      {/* Delete modal */}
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

      {/* Delete success popup */}
      <SuccessPopup
        isOpen={showDeleteSuccessPopup}
        onClose={() => setShowDeleteSuccessPopup(false)}
        message="Device Deleted Successfully"
      />
    </div>
  );
};

export default DeviceList;
