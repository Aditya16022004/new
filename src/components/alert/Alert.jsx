import React, { useState, useRef, useEffect } from "react";
import {
  IoIosArrowForward,
  IoIosArrowBack,
} from "react-icons/io";
import { IoSearchOutline } from "react-icons/io5";
import { RiArrowDropDownLine } from "react-icons/ri";
import {
  TfiControlSkipForward,
  TfiControlSkipBackward,
} from "react-icons/tfi";
 
// NEW: React Icons for device cards
import { MdDevices } from "react-icons/md";
import { SiReact } from "react-icons/si";           // BIGIO
import { FaMoneyBill, FaBook, FaBookOpen, FaLightbulb ,FaMoneyCheckAlt} from "react-icons/fa"; // IATM, LIB, LIB3P, NEON
import { MdDevicesOther } from "react-icons/md";     // Unknown
import { LuLightbulb } from "react-icons/lu";
import { FaRegLightbulb } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
 
import useClickAway from "../hooks/useClickAway";
import "./alert.css";
import "../../assets/styles/common.css";
import { faMoneyCheckAlt } from "@fortawesome/free-solid-svg-icons";
 
const Alert = () => {
  /* ------------------------------------------------------------------ *
   *  STATE
   * ------------------------------------------------------------------ */
  const [alerts, setAlerts] = useState([]);
  const [filteredAlerts, setFilteredAlerts] = useState([]);
  const [deviceCards, setDeviceCards] = useState([]);
  const navigate = useNavigate();
 
  const [loading, setLoading] = useState(false);
 
  // Checkboxes
  const [checkedState, setCheckedState] = useState([]);
  const [isHeaderChecked, setIsHeaderChecked] = useState(false);
 
  // Pagination
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);
 
  // Filters & search
  const [selectedAlertType, setSelectedAlertType] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDeviceType, setSelectedDeviceType] = useState("");
 
  // Dropdown state
  const [isAlertTypeDropdownOpen, setIsAlertTypeDropdownOpen] = useState(false);
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
 const [fromDate, setFromDate] = useState("");
const [toDate, setToDate] = useState("");

  // NEW: Client and Location State
  const [clients, setClients] = useState([]);
  const [locations, setLocations] = useState([]);
  const [selectedClient, setSelectedClient] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");
  const [isClientDropdownOpen, setIsClientDropdownOpen] = useState(false);
  const [isLocationDropdownOpen, setIsLocationDropdownOpen] = useState(false);
  const [locationsLoading, setLocationsLoading] = useState(false);
 
  // Refs
  const alertTypeRef = useRef(null);
  const statusRef = useRef(null);
  const clientRef = useRef(null);
  const locationRef = useRef(null);
 
  // Priority filter
const [selectedPriority, setSelectedPriority] = useState("");
 
// Sorting for Alert ID
const [alertIdSortOrder, setAlertIdSortOrder] = useState(""); // "asc" | "desc"
 
const [isAlertIdDropdownOpen, setIsAlertIdDropdownOpen] = useState(false);
const alertIdRef = useRef(null);
useClickAway(alertIdRef, () => setIsAlertIdDropdownOpen(false));
 
  const apiURL = import.meta.env.VITE_API_BASE_URL;
 
 
  const totalPages = Math.max(1, Math.ceil(filteredAlerts.length / itemsPerPage));
  const getGlobalIndex = (pageIdx) => (currentPage - 1) * itemsPerPage + pageIdx;

  // NEW: Fetch user's assigned clients
  const fetchClients = async () => {
    try {
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");
      const res = await fetch(`${apiURL}/user-clients`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: token,
        },
      });
      const json = await res.json();
      if (Array.isArray(json)) {
        setClients(json);
      }
    } catch (e) {
      console.error("Error fetching clients:", e);
    }
  };

  // NEW: Fetch locations for selected client
  const fetchLocations = async (clientId) => {
    try {
      setLocationsLoading(true);
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");
      const res = await fetch(`${apiURL}/${clientId}/locations`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: token,
        },
      });
      const json = await res.json();
      if (Array.isArray(json)) {
        setLocations(json);
      }
    } catch (e) {
      console.error("Error fetching locations:", e);
      setLocations([]);
    } finally {
      setLocationsLoading(false);
    }
  };
 
 
  const fetchAlerts = async (status = "", type = "") => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (status) params.append("status", status);
      if (type) params.append("alert_type", type);
      if (selectedClient) params.append("orgId", selectedClient);
      if (selectedLocation) params.append("locId", selectedLocation);
      params.append("limit", "1000000"); // Fetch all alerts
 
      const url = `${apiURL}/device-alerts${params.toString() ? `?${params}` : ""}`;
      const token = localStorage.getItem("token") || sessionStorage.getItem("token");
 
      const res = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: token,
        },
      });
      const json = await res.json();
      // Handle response structure: json.alerts is the array
      const rawAlerts = Array.isArray(json.alerts) ? json.alerts : [];
 
      // ---------- Map alerts ----------
      const mapped = rawAlerts.map((a) => ({
        alertId: a.alert_id,
        alertTitle: a.alert_title,
        alertDescription: a.alert_description || "—",
        alertType: a.alert_type || "—",
        alertCategory: a.alert_category || "—",
        priority: a.priority || "—",
        deviceType: a.device_type || "—",
        did: a.did || "—",
        location: a.loc_name || "—",
        status: a.status || "—",
        raisedOn: a.raised_on ? new Date(a.raised_on).toLocaleString() : "—",
        closedOn: a.closed_on ? new Date(a.closed_on).toLocaleString() : "—",
        dueDays: a.due_days ?? "—",
        assignTo: a.assigned_to || "—",
      }));
 
      setAlerts(mapped);
      setFilteredAlerts(mapped);
      setCheckedState(new Array(mapped.length).fill(false));
      setIsHeaderChecked(false);
      setCurrentPage(1);
 
      // ---------- Build device cards with React Icons - Count by device type ----------
      const deviceTypeCounts = {};
      mapped.forEach(alert => {
        const type = alert.deviceType.toLowerCase();
        deviceTypeCounts[type] = (deviceTypeCounts[type] || 0) + 1;
      });

      const iconMap = {
  bigio: { Icon: MdDevices, label: "BIGIO", bg: "bg-gradient-to-tl from-blue-600 via-blue-500 to-blue-400" },
  iatm:  { Icon: FaMoneyCheckAlt, label: "IATM", bg: "bg-gradient-to-tl from-red-600 via-red-500 to-red-400" },
  lib:   { Icon: FaRegLightbulb, label: "LIB", bg: "bg-gradient-to-tl from-green-600 via-green-500 to-green-400" },
  lib3p: { Icon: LuLightbulb, label: "LIB3P", bg: "bg-gradient-to-tl from-purple-600 via-purple-500 to-purple-400" },
  neon:  { Icon: MdDevices, label: "NEON", bg: "bg-gradient-to-tl from-yellow-600 via-yellow-500 to-yellow-400" },
  unknown: { Icon: MdDevicesOther, label: "Unknown", bg: "bg-gradient-to-tl from-gray-600 via-gray-500 to-gray-400" },
};
      const cards = Object.entries(deviceTypeCounts).map(([type, count]) => {
        const config = iconMap[type] || iconMap.unknown;
        return {
          label: config.label,
          data: count,
          Icon: config.Icon,
          bg: config.bg,
        };
      });
 
      setDeviceCards(cards);
    } catch (e) {
      console.error("fetchAlerts error:", e);
    } finally {
      setLoading(false);
    }
  };
 
  /* ------------------------------------------------------------------ *
   *  EFFECTS
   * ------------------------------------------------------------------ */
  useEffect(() => {
    fetchClients();
    // Don't fetch alerts on mount - require client and location selection first
  }, []);

  // When client changes, fetch its locations and reset location
  useEffect(() => {
    if (selectedClient) {
      fetchLocations(selectedClient);
      setSelectedLocation(""); // Reset location when client changes
    } else {
      setLocations([]);
      setSelectedLocation("");
    }
  }, [selectedClient]);
 
  useEffect(() => {
    // Only fetch alerts when both client AND location are selected
    if (selectedClient && selectedLocation) {
      fetchAlerts(selectedStatus, selectedAlertType);
    }
  }, [selectedStatus, selectedAlertType, selectedClient, selectedLocation]);
 
  useEffect(() => {
  let data = [...alerts];

  // --- SEARCH FILTER ---
  if (searchTerm.trim()) {
    const term = searchTerm.toLowerCase();
    data = data.filter(
      (a) =>
        a.did.toLowerCase().includes(term) ||
        a.alertDescription.toLowerCase().includes(term) ||
        a.deviceType.toLowerCase().includes(term) ||
        a.location.toLowerCase().includes(term)
    );
  }

  // --- DEVICE TYPE FILTER ---
  if (selectedDeviceType) {
    data = data.filter((a) => a.deviceType.toLowerCase() === selectedDeviceType.toLowerCase());
  }

  // --- PRIORITY FILTER ---
  if (selectedPriority) {
    data = data.filter((a) => a.priority === selectedPriority);
  }

  // --- DATE RANGE FILTER (Raised On) ---
  if (fromDate || toDate) {
    data = data.filter((alert) => {
      const alertDate = new Date(alert.raisedOn.split(",")[0]); // Extract date part
      const from = fromDate ? new Date(fromDate) : null;
      const to = toDate ? new Date(toDate) : null;

      if (from && to) {
        return alertDate >= from && alertDate <= to;
      }
      if (from) return alertDate >= from;
      if (to) return alertDate <= to;
      return true;
    });
  }

  // --- SORT ALERT ID ---
  if (alertIdSortOrder === "asc") {
    data.sort((a, b) => a.alertId - b.alertId);
  }
  if (alertIdSortOrder === "desc") {
    data.sort((a, b) => b.alertId - a.alertId);
  }

  setFilteredAlerts(data);
}, [alerts, searchTerm, selectedDeviceType, selectedPriority, fromDate, toDate, alertIdSortOrder]);
 
  useEffect(() => {
    const newTotal = Math.max(1, Math.ceil(filteredAlerts.length / itemsPerPage));
    setCurrentPage((p) => Math.min(p, newTotal));
 
    setCheckedState((prev) => {
      const needed = filteredAlerts.length;
      if (prev.length === needed) return prev;
      const next = new Array(needed).fill(false);
      for (let i = 0; i < Math.min(prev.length, needed); i++) next[i] = prev[i];
      return next;
    });
  }, [filteredAlerts.length, itemsPerPage]);
 
  useEffect(() => setCurrentPage(1), [searchTerm, selectedAlertType, selectedStatus, selectedDeviceType]);
 
  /* ------------------------------------------------------------------ *
   *  CHECKBOX LOGIC
   * ------------------------------------------------------------------ */
  const toggleHeader = () => {
    const newVal = !isHeaderChecked;
    setCheckedState(new Array(filteredAlerts.length).fill(newVal));
    setIsHeaderChecked(newVal);
  };
 
  const toggleRow = (globalIdx) => {
    setCheckedState((prev) => {
      const next = [...prev];
      next[globalIdx] = !next[globalIdx];
      setIsHeaderChecked(next.length > 0 && next.every(Boolean));
      return next;
    });
  };

  /* ------------------------------------------------------------------ *
   *  EXPORT / DOWNLOAD
   *  Exports selected alerts (if any) otherwise all filtered alerts as CSV
   * ------------------------------------------------------------------ */
  const exportAlerts = () => {
    // Use selected rows if any checkbox is checked, otherwise export all filtered alerts
    const selectedIndices = checkedState
      .map((v, i) => (v ? i : -1))
      .filter((i) => i >= 0);

    const rows = selectedIndices.length
      ? selectedIndices.map((i) => filteredAlerts[i]).filter(Boolean)
      : filteredAlerts;

    if (!rows || rows.length === 0) {
      // friendly feedback
      alert("No alerts to export.");
      return;
    }

    const headers = [
      "Alert ID",
      "Device Type",
      "DID",
      "Location",
      "Description",
      "Assign To",
      "Priority",
      "Raised On",
      "Closed On",
      "Due Days",
      "Status",
    ];

    const csvRows = [headers.join(",")];

    rows.forEach((r) => {
      const values = [
        r.alertId,
        r.deviceType,
        r.did,
        r.location,
        r.alertDescription,
        r.assignTo,
        r.priority,
        r.raisedOn,
        r.closedOn,
        r.dueDays,
        r.status,
      ];

      const escaped = values
        .map((v) => {
          const s = v == null ? "" : String(v);
          return '"' + s.replace(/"/g, '""') + '"';
        })
        .join(",");

      csvRows.push(escaped);
    });

    const csvString = csvRows.join("\r\n");
    const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const ts = new Date().toISOString().slice(0, 19).replace(/:/g, "-");
    a.download = `alerts_${ts}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
 
  /* ------------------------------------------------------------------ *
   *  PAGINATION HELPERS
   * ------------------------------------------------------------------ */
  const changeItemsPerPage = (v) => {
    const n = Number(v) || 5;
    setItemsPerPage(n);
    setCurrentPage(1);
  };
  const goFirst = () => setCurrentPage(1);
  const goPrev  = () => setCurrentPage((p) => Math.max(1, p - 1));
  const goNext  = () => setCurrentPage((p) => Math.min(totalPages, p + 1));
  const goLast  = () => setCurrentPage(totalPages);
 
  const paginated = filteredAlerts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
 
  useClickAway(alertTypeRef, () => setIsAlertTypeDropdownOpen(false));
  useClickAway(statusRef, () => setIsStatusDropdownOpen(false));
  useClickAway(clientRef, () => setIsClientDropdownOpen(false));
  useClickAway(locationRef, () => setIsLocationDropdownOpen(false));
 
  const [isPriorityDropdownOpen, setIsPriorityDropdownOpen] = useState(false);
const priorityRef = useRef(null);
useClickAway(priorityRef, () => setIsPriorityDropdownOpen(false));
 
  return (
    <div className="component-body">
      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-gray-800 p-8 rounded-2xl shadow-2xl flex flex-col items-center gap-4">
            <div className="relative w-20 h-20">
              <div className="absolute inset-0 border-4 border-blue-500/30 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-transparent border-t-blue-500 rounded-full animate-spin"></div>
              <div className="absolute inset-2 border-4 border-transparent border-t-purple-500 rounded-full animate-spin" style={{animationDirection: 'reverse', animationDuration: '1s'}}></div>
            </div>
            <div className="text-white text-lg font-medium">Loading Alerts...</div>
            <div className="text-gray-400 text-sm">Please wait while we fetch the data</div>
          </div>
        </div>
      )}

  {/* TOP HEADER: Alerts Title + Alerts Logs Button (Top-Right Corner) */}
  <div className="flex justify-between items-start w-full mb-6">
    <h1 className="page-header select-none">Alerts</h1>

    {/* Alerts Logs Button - Perfect Top-Right Position */}
    <button
      onClick={() => navigate("/alerts-log")}
      className="flex items-center gap-2.5 px-5 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-medium text-sm rounded-full shadow-lg hover:shadow-xl transition-all duration-300 border border-purple-500/40"
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      Alerts Logs
    </button>
  </div>
 
      {/* ==== DEVICE CARDS (React Icons) ==== */}
      <div className="grid w-full card-container">
        {deviceCards.length > 0 ? (
          deviceCards.map((c, i) => {
            const isSelected = selectedDeviceType && selectedDeviceType.toLowerCase() === c.label.toLowerCase();
            return (
              <div 
                key={i} 
                className={`alert-card select-none cursor-pointer transition-all hover:scale-105 ${
                  isSelected ? 'ring-4 ring-blue-400 shadow-lg shadow-blue-500/50' : ''
                }`}
                onClick={() => {
                  if (selectedDeviceType === c.label) {
                    setSelectedDeviceType("");
                  } else {
                    setSelectedDeviceType(c.label);
                  }
                }}
                title={`Click to filter by ${c.label}`}
              >
                <div className="pl-3">
                  <div
                    className={`circle-dimension ${c.bg}`}
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      borderRadius: "50%",
                    }}
                  >
                    <c.Icon className="w-6 h-6 text-white" />
                  </div>
                </div>
                <div className="pl-4">
                  <div className="alert-card-label">{c.label}</div>
                  <div className="font-bold alert-card-data">{c.data}</div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="col-span-full text-center text-gray-400 py-6">
            No device alerts data available.
          </div>
        )}
      </div>
 
      {/* ==== TABLE HEADER ==== */}
      <div className="w-full">
        <div className="flex justify-between items-center select-none">
          <div className="page-header">
            Alert List ({filteredAlerts.length})
          </div>
          <button
            type="button"
            className="download-alert-button flex items-center gap-2"
            onClick={exportAlerts}
            title="Download selected alerts or all alerts as CSV"
          >
            <img src="src/assets/img/alerts/excel.svg" alt="excel" />
            Download Alert
          </button>
        </div>
      </div>
 
      {/* ==== FILTERS ==== */}
      {/* ==== FILTERS (Client → Location → Other Filters) ==== */}
<div className="selection-filter">
  
  {/* Client Dropdown */}
  <div className="relative" ref={clientRef}>
    <div
      className="selection-item flex justify-between items-center cursor-pointer"
      onClick={() => setIsClientDropdownOpen((v) => !v)}
    >
      {selectedClient
        ? clients.find(c => c.clientId === parseInt(selectedClient))?.clientName || "Select Client"
        : "Select Client"}
      <RiArrowDropDownLine className="w-5 h-5" />
    </div>
    {isClientDropdownOpen && (
      <div className="selection-dropdown shadow-lg">
        <div
          className="selection-dropdown-item"
          onClick={() => {
            setSelectedClient("");
            setIsClientDropdownOpen(false);
          }}
        >
          All Clients
        </div>
        {clients.map((c) => (
          <div
            key={c.clientId}
            className="selection-dropdown-item"
            onClick={() => {
              setSelectedClient(c.clientId);
              setIsClientDropdownOpen(false);
            }}
          >
            {c.clientName}
          </div>
        ))}
      </div>
    )}
  </div>

  {/* Location Dropdown (dependent on client) */}
  <div className="relative" ref={locationRef}>
    <div
      className={`selection-item flex justify-between items-center ${selectedClient ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'}`}
      onClick={() => selectedClient && !locationsLoading && setIsLocationDropdownOpen((v) => !v)}
    >
      {locationsLoading ? (
        <span className="flex items-center gap-2">
          <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Loading...
        </span>
      ) : selectedLocation
        ? locations.find(l => l.loc_id === parseInt(selectedLocation))?.loc_name || "Select Location"
        : "Select Location"}
      <RiArrowDropDownLine className="w-5 h-5" />
    </div>
    {isLocationDropdownOpen && selectedClient && (
      <div className="selection-dropdown shadow-lg">
        <div
          className="selection-dropdown-item"
          onClick={() => {
            setSelectedLocation("");
            setIsLocationDropdownOpen(false);
          }}
        >
          All Locations
        </div>
        {locations.map((l) => (
          <div
            key={l.loc_id}
            className="selection-dropdown-item"
            onClick={() => {
              setSelectedLocation(l.loc_id);
              setIsLocationDropdownOpen(false);
            }}
          >
            {l.loc_name}
          </div>
        ))}
      </div>
    )}
  </div>

  <div className="flex items-center relative">
    <input
      type="text"
      placeholder="Search DID, Location or Description"
      value={searchTerm}
      onChange={(e) => setSearchTerm(e.target.value)}
      className="selection-item pr-10"
    />
    <IoSearchOutline className="absolute w-6 h-6 right-3 text-white opacity-50 cursor-pointer" />
  </div>

  {/* Alert Type Dropdown - Proper Capitalization */}
  <div className="relative" ref={alertTypeRef}>
    <div
      className="selection-item flex justify-between items-center cursor-pointer"
      onClick={() => setIsAlertTypeDropdownOpen((v) => !v)}
    >
      {selectedAlertType
        ? selectedAlertType.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())
        : "Alert Type"}
      <RiArrowDropDownLine className="w-5 h-5" />
    </div>
    {isAlertTypeDropdownOpen && (
      <div className="selection-dropdown shadow-lg">
        {["", "manual_override", "device_offline", "energy_spike"].map((t) => (
          <div
            key={t}
            className="selection-dropdown-item"
            onClick={() => {
              setSelectedAlertType(t);
              setIsAlertTypeDropdownOpen(false);
            }}
          >
            {t === "" ? "All" : t.replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())}
          </div>
        ))}
      </div>
    )}
  </div>

  {/* Status Dropdown - Proper Capitalization */}
  <div className="relative" ref={statusRef}>
    <div
      className="selection-item flex justify-between items-center cursor-pointer"
      onClick={() => setIsStatusDropdownOpen((v) => !v)}
    >
      {selectedStatus ? selectedStatus.charAt(0).toUpperCase() + selectedStatus.slice(1) : "Status"}
      <RiArrowDropDownLine className="w-5 h-5" />
    </div>
    {isStatusDropdownOpen && (
      <div className="selection-dropdown shadow-lg">
        {["", "open", "acknowledged", "in_progress", "resolved", "closed"].map((s) => (
          <div
            key={s}
            className="selection-dropdown-item"
            onClick={() => {
              setSelectedStatus(s);
              setIsStatusDropdownOpen(false);
            }}
          >
            {s === "" ? "All" : s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, " ")}
          </div>
        ))}
      </div>
    )}
  </div>

  {/* From Date */}
<div className="relative">
  <input
    type="date"
    value={fromDate}
    onChange={(e) => setFromDate(e.target.value)}
    className="selection-item pr-10 bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white caret-white
               focus:outline-none focus:border-blue-500
               [color-scheme:dark]" // Helps Chrome respect white text in date picker
    style={{
      // Only hide text when empty (acts like placeholder)
      color: fromDate ? 'white' : 'transparent',
      '::-webkit-datetime-edit': { color: fromDate ? 'white' : 'transparent' },
      '::-webkit-datetime-edit-fields-wrapper': { color: fromDate ? 'white' : 'transparent' },
      '::-webkit-calendar-picker-indicator': { filter: 'invert(1)' } // Makes calendar icon white
    }}
    onFocus={(e) => e.target.style.color = 'white'}
    // No need for onBlur if we use inline style + state
  />

  {/* Custom Placeholder */}
  <span
    className={`absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none transition-opacity duration-200 ${
      fromDate ? 'opacity-0' : 'opacity-100'
    }`}
  >
    From Date
  </span>
</div>

{/* To Date */}
<div className="relative">
  <input
    type="date"
    value={toDate}
    onChange={(e) => setToDate(e.target.value)}
    min={fromDate}
    className="selection-item pr-10 bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white caret-white
               focus:outline-none focus:border-blue-500
               [color-scheme:dark]"
    style={{
      color: toDate ? 'white' : 'transparent',
      '::-webkit-datetime-edit': { color: toDate ? 'white' : 'transparent' },
      '::-webkit-datetime-edit-fields-wrapper': { color: toDate ? 'white' : 'transparent' },
      '::-webkit-calendar-picker-indicator': { filter: 'invert(1)' }
    }}
    onFocus={(e) => e.target.style.color = 'white'}
  />

  <span
    className={`absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none transition-opacity duration-200 ${
      toDate ? 'opacity-0' : 'opacity-100'
    }`}
  >
    To Date
  </span>
</div>
</div>

 
      {/* ==== TABLE ==== */}
      <div className="alert-table-container" style={{ overflowY: "visible", overflowX: "auto" }}>
        {!selectedClient || !selectedLocation ? (
          <div className="text-center p-10 text-gray-400">
            <div className="text-xl mb-2">📍 Please select a Client and Location</div>
            <div className="text-sm">Choose a client and location from the filters above to view alerts</div>
          </div>
        ) : (
          <div className="overflow-x-auto" style={{ overflowY: "visible" }}>
            <table className="alert-table-body rounded-xl">
              <thead className="border-separate border-spacing-x-5 border-spacing-y-2 bg-[#0f172b]">
                <tr>
                  <th className="alert-table-header relative" ref={alertIdRef}>
  <div className="flex items-center gap-1">
    Alert ID
    <RiArrowDropDownLine
      className="w-5 h-5 cursor-pointer"
      onClick={() => setIsAlertIdDropdownOpen((v) => !v)}
    />
  </div>
 
  {/* ALERT ID SORT DROPDOWN */}
  {isAlertIdDropdownOpen && (
    <div className="selection-dropdown absolute left-0 mt-2 bg-[#0f172b] shadow-lg z-50">
      <div
        className="selection-dropdown-item"
        onClick={() => {
          setAlertIdSortOrder("asc");
          setIsAlertIdDropdownOpen(false);
        }}
      >
        ASC ↑
      </div>
 
      <div
        className="selection-dropdown-item"
        onClick={() => {
          setAlertIdSortOrder("desc");
          setIsAlertIdDropdownOpen(false);
        }}
      >
        DESC ↓
      </div>
 
      <div
        className="selection-dropdown-item"
        onClick={() => {
          setAlertIdSortOrder("");
          setIsAlertIdDropdownOpen(false);
        }}
      >
        Clear
      </div>
    </div>
  )}
</th>
 
                  <th className="alert-table-header">Device Type</th>
                  <th className="alert-table-header">DID</th>
                  <th className="alert-table-header">Location</th>
                  <th className="alert-table-header">Description</th>
                  <th className="alert-table-header">Assign To</th>
                  <th className="alert-table-header relative" ref={priorityRef}>
  <div className="flex items-center justify-between">
    Priority
    <RiArrowDropDownLine
      className="w-5 h-5 cursor-pointer"
      onClick={() => setIsPriorityDropdownOpen((v) => !v)}
    />
  </div>
 
  {/* PRIORITY DROPDOWN */}
  {isPriorityDropdownOpen && (
    <div className="selection-dropdown absolute left-0 mt-2 bg-[#0f172b] shadow-lg z-50">
      {["", "critical", "high", "medium", "low"].map((p) => (
        <div
          key={p}
          className="selection-dropdown-item"
          onClick={() => {
            setSelectedPriority(p);
            setIsPriorityDropdownOpen(false);
          }}
        >
          {p || "All"}
        </div>
      ))}
    </div>
  )}
</th>
 
                  <th className="alert-table-header">Raised On</th>
                  <th className="alert-table-header">Closed On</th>
                  <th className="alert-table-header">Due Days</th>
                  <th className="alert-table-header">Status</th>
                </tr>
              </thead>
 
              <tbody>
                {paginated.length ? (
                  paginated.map((a, i) => {
                    const gIdx = getGlobalIndex(i);
                    const checked = !!checkedState[gIdx];
                    return (
                      <tr key={a.alertId} className="alert-table-row">
                        <td className="alert-table-cell">
                          <input
                            type="checkbox"
                            className="m-2"
                            checked={checked}
                            onChange={() => toggleRow(gIdx)}
                            aria-label={`select ${a.alertId}`}
                          />
                          {a.alertId}
                        </td>
                        <td className="alert-table-cell">{a.deviceType}</td>
                        <td className="alert-table-cell">{a.did}</td>
                        <td className="alert-table-cell">{a.location}</td>
                        <td className="alert-table-cell">{a.alertDescription}</td>
                        <td className="alert-table-cell">{a.assignTo}</td>
                        <td className="alert-table-cell">
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                              a.priority === "critical"
                                ? "bg-red-500 text-white"
                                : a.priority === "high"
                                ? "bg-orange-500 text-white"
                                : a.priority === "medium"
                                ? "bg-yellow-500 text-black"
                                : "bg-gray-500 text-white"
                            }`}
                          >
                            {a.priority}
                          </span>
                        </td>
                        <td className="alert-table-cell">{a.raisedOn}</td>
                        <td className="alert-table-cell">{a.closedOn}</td>
                        <td className="alert-table-cell">{a.dueDays}</td>
                        <td className="alert-table-cell">{a.status}</td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="11" className="text-center text-gray-400 py-6">
                      No alerts match the current filters.
                    </td>
                  </tr>
                )}
              </tbody>
 
              {/* ==== PAGINATION ==== */}
              <tfoot className="alert-table-footer border-spacing-x-5 border-spacing-y-2 select-none">
                <tr>
                  <td colSpan="11" className="p-4">
                    <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 w-full">
                      <div className="flex items-center gap-2 text-white">
                        <label htmlFor="itemsPerPage">Items/page:</label>
                        <select
                          id="itemsPerPage"
                          className="bg-[#0f172b] border border-gray-600 rounded px-2 py-1"
                          value={itemsPerPage}
                          onChange={(e) => changeItemsPerPage(e.target.value)}
                          style={{ position: "relative", zIndex: 2000 }}
                        >
                          {[5, 10, 25, 50].map((n) => (
                            <option key={n} value={n}>{n}</option>
                          ))}
                        </select>
                      </div>
 
                      <div className="text-white">
                        Page {currentPage} of {totalPages}
                      </div>
 
                      <div className="flex items-center gap-2 text-white">
                        <button onClick={goFirst} disabled={currentPage === 1} className="pagination-btn" title="First">
                          <TfiControlSkipBackward />
                        </button>
                        <button onClick={goPrev} disabled={currentPage === 1} className="pagination-btn" title="Prev">
                          <IoIosArrowBack />
                        </button>
                        <button onClick={goNext} disabled={currentPage === totalPages} className="pagination-btn" title="Next">
                          <IoIosArrowForward />
                        </button>
                        <button onClick={goLast} disabled={currentPage === totalPages} className="pagination-btn" title="Last">
                          <TfiControlSkipForward />
                        </button>
                      </div>
                    </div>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
 
export default Alert;
 