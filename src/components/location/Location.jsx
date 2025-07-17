
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { IoFilter } from "react-icons/io5";
import { FaEllipsisV, FaTrash, FaPencilAlt } from "react-icons/fa";
import { TfiControlSkipForward, TfiControlSkipBackward } from "react-icons/tfi";
import { IoIosArrowForward, IoIosArrowBack } from "react-icons/io";
import Dropdown from "../Dropdown/Dropdown";

const Location = () => {
  const navigate = useNavigate();
  const [locations, setLocations] = useState([]);
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showRegionFilter, setShowRegionFilter] = useState(false);
  const [showStateFilter, setShowStateFilter] = useState(false);
  const [showCityFilter, setShowCityFilter] = useState(false);
  const [selectedRegion, setSelectedRegion] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [successPopup, setSuccessPopup] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("");

  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const apiURL = import.meta.env.VITE_API_BASE_URL;
        const response = await fetch(`${apiURL}/locations`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `${localStorage.getItem("token") || sessionStorage.getItem("token")}`,
          },
        });

        if (!response.ok) {
          throw new Error("Failed to fetch locations");
        }

        const data = await response.json();
        setLocations(data);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchLocations();
  }, []);

  const handleRowClick = (id) => {
    navigate(`/location-details/${id}`);
  };

  const handleEdit = (id, e) => {
    e.stopPropagation();
    navigate(`/edit-location/${id}`);
  };



  const handleDelete = (id, e) => {
    e.stopPropagation();
    console.log("Delete clicked:", id);
    setSelectedLocation(id);
    setDeleteModalOpen(true);
  };


  const confirmDelete = async () => {
    try {
      const apiUrl = import.meta.env.VITE_API_BASE_URL;
      const res = await fetch(`${apiUrl}/locations/${selectedLocation}`, {
        method: "DELETE",
        headers: {
          Authorization: ` ${localStorage.getItem("token") || sessionStorage.getItem("token")}`,
        },
      });
console.log("Delete response:", res);

      if (!res.ok) throw new Error("Failed to delete location");

      setDeleteModalOpen(false);
      setSuccessPopup(true);

      setLocations((prev) => prev.filter((loc) => loc.loc_id !== selectedLocation));

      setTimeout(() => setSuccessPopup(false), 2000);
    } catch (err) {
      console.error("Delete error:", err);
      alert("Error deleting location. Please try again.");
    }
  };



  const toggleDropdown = (index, e) => {
    e.stopPropagation();
    setDropdownOpen(dropdownOpen === index ? null : index);
  };

  const filteredLocations = locations
    .filter((location) =>
      location.loc_name?.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .filter((loc) => (selectedRegion ? loc.region_name === selectedRegion : true))
    .filter((loc) => (selectedState ? loc.state_name === selectedState : true))
    .filter((loc) => (selectedCity ? loc.city_name === selectedCity : true))
    .filter((loc) =>
      selectedStatus === ""
        ? true
        : selectedStatus === "Active"
          ? loc.is_active
          : !loc.is_active
    );

  const paginatedLocations = filteredLocations.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(filteredLocations.length / itemsPerPage);

  return (
    <div className="flex flex-col items-start justify-start p-3 pt-4 pl-1 2xl:gap-2 2xl:pt-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between w-full pb-4 pr-3 space-y-4 md:space-y-0">
        <div>
          <h1 className="font-bold text-xl md:text-2xl 2xl:text-3xl pl-3">Location Master</h1>
          <h4 className="text-xs md:text-sm pl-3">Location list /</h4>
        </div>

        {/* Search / Filter / Add */}
        <div className="flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-2 w-full md:w-auto px-3">
          <div className="relative w-full md:w-auto flex items-center">
            <input
              type="text"
              placeholder="Search Location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-3 py-2 pr-12 border border-gray-300 bg-transparent rounded-md focus:outline-none focus:ring-1"
              style={{ paddingRight: "3rem" }}
            />
            <lord-icon
              src="https://cdn.lordicon.com/pagmnkiz.json"
              trigger="hover"
              colors="primary:#ffffff,secondary:#9ce5f4"
              style={{
                width: "30px",
                height: "30px",
                position: "absolute",
                right: "0",
                margin: "10px",
                cursor: "pointer",
              }}
            ></lord-icon>
          </div>

          {/* <select
            className="appearance-none px-3 py-2 pr-10 border bg-[#0a101f] text-white border-gray-300 rounded-md focus:outline-none focus:ring-1"
          >
            <option value="">Filter By</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
          <IoFilter className="absolute right-3 top-[50%] transform -translate-y-1/2 text-white" /> */}
          <div className="relative w-full md:w-auto flex items-center">
            <select
              className="appearance-none px-3 py-2 pr-10 border bg-[#0a101f] text-white border-gray-300 rounded-md focus:outline-none focus:ring-1"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="">All</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
            <IoFilter className="absolute right-3 top-[50%] transform -translate-y-1/2 text-white pointer-events-none" />
          </div>

          <button
            className="bg-[#D2DE07] text-black font-bold py-2 px-4 rounded-md shadow-md hover:brightness-110 transition"
            onClick={() => navigate("/create-location")}
          >
            + Add Location
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-visible p-3 w-full">
        <div className="overflow-visible relative">
          {loading ? (
            <div className="flex items-center justify-center h-[50vh] w-full">Loading...</div>
          ) : error ? (
            <div className="text-red-500 text-center">{error}</div>
          ) : (
            <table className="table-auto w-full min-w-full">
              <thead className="border-separate border-spacing-x-5 border-spacing-y-4 bg-[#0f172b] select-none">
                <tr>
                  <th className="px-4 py-2 text-left">Location Name</th>
                  <th className="px-4 py-2 text-left">Branch Code</th>
                  <th className="px-4 py-2 text-left">Country</th>

                  {/* Region Header with Filter Icon */}
                  <th className="px-4 py-2 text-left relative">
                    Region
                    <IoFilter
                      className="inline ml-2 text-gray-400 cursor-pointer"
                      onClick={() => setShowRegionFilter(!showRegionFilter)}
                    />
                    {showRegionFilter && (
                      <div className="absolute top-full mt-1 left-0 bg-white text-black rounded shadow-md z-20">
                        <div className="max-h-40 overflow-y-auto p-2">
                          {[...new Set(locations.map(loc => loc.region_name))].map((region, i) => (
                            <div
                              key={i}
                              onClick={() => {
                                setSelectedRegion(region);
                                setShowRegionFilter(false);
                              }}
                              className="cursor-pointer hover:bg-gray-200 px-2 py-1"
                            >
                              {region}
                            </div>
                          ))}
                          <div
                            className="text-red-500 text-sm mt-1 cursor-pointer"
                            onClick={() => {
                              setSelectedRegion("");
                              setShowRegionFilter(false);
                            }}
                          >
                            Clear
                          </div>
                        </div>
                      </div>
                    )}
                  </th>

                  {/* State Header with Filter Icon */}
                  <th className="px-4 py-2 text-left relative">
                    State
                    <IoFilter
                      className="inline ml-2 text-gray-400 cursor-pointer"
                      onClick={() => setShowStateFilter(!showStateFilter)}
                    />
                    {showStateFilter && (
                      <div className="absolute top-full mt-1 left-0 bg-white text-black rounded shadow-md z-20">
                        <div className="max-h-40 overflow-y-auto p-2">
                          {[...new Set(locations.map(loc => loc.state_name))].map((state, i) => (
                            <div
                              key={i}
                              onClick={() => {
                                setSelectedState(state);
                                setShowStateFilter(false);
                              }}
                              className="cursor-pointer hover:bg-gray-200 px-2 py-1"
                            >
                              {state}
                            </div>
                          ))}
                          <div
                            className="text-red-500 text-sm mt-1 cursor-pointer"
                            onClick={() => {
                              setSelectedState("");
                              setShowStateFilter(false);
                            }}
                          >
                            Clear
                          </div>
                        </div>
                      </div>
                    )}
                  </th>

                  {/* City Header with Filter Icon */}
                  <th className="px-4 py-2 text-left relative">
                    City
                    <IoFilter
                      className="inline ml-2 text-gray-400 cursor-pointer"
                      onClick={() => setShowCityFilter(!showCityFilter)}
                    />
                    {showCityFilter && (
                      <div className="absolute top-full mt-1 left-0 bg-white text-black rounded shadow-md z-20">
                        <div className="max-h-40 overflow-y-auto p-2">
                          {[...new Set(locations.map(loc => loc.city_name))].map((city, i) => (
                            <div
                              key={i}
                              onClick={() => {
                                setSelectedCity(city);
                                setShowCityFilter(false);
                              }}
                              className="cursor-pointer hover:bg-gray-200 px-2 py-1"
                            >
                              {city}
                            </div>
                          ))}
                          <div
                            className="text-red-500 text-sm mt-1 cursor-pointer"
                            onClick={() => {
                              setSelectedCity("");
                              setShowCityFilter(false);
                            }}
                          >
                            Clear
                          </div>
                        </div>
                      </div>
                    )}
                  </th>

                  <th className="px-4 py-2 text-left">Status</th>
                  <th className="px-4 py-2 text-left">Actions</th>
                </tr>
              </thead>

              <tbody>
                {paginatedLocations.map((location, index) => (
                  <tr
                    key={location.loc_id}
                    className="text-sm border-b border-gray-600 cursor-default hover:bg-[#1a253f]"
                  >
                    <td className="px-4 py-2">{location.loc_name || "—"}</td>
                    <td className="px-4 py-2">{location.branch_code || "—"}</td>
                    <td className="px-4 py-2">{location.country_name || "—"}</td>
                    <td className="px-4 py-2">{location.region_name || "—"}</td>
                    <td className="px-4 py-2">{location.state_name || "—"}</td>
                    <td className="px-4 py-2">{location.city_name || "—"}</td>
                    <td className="px-4 py-2">{location.is_active ? "Active" : "Inactive"}</td>
                    <td className="px-4 py-2 relative">
                      <FaEllipsisV onClick={(e) => toggleDropdown(index, e)} className="cursor-pointer" />
                      {dropdownOpen === index && (
                        <div
                          className="absolute right-0 mt-2 w-32 bg-[#0f172b] rounded-md shadow-lg z-10"
                          onClick={(e) => e.stopPropagation()} // 🛑 Add this line
                        >
                          <div
                            className="py-2 px-4 hover:bg-[#1a253f] cursor-pointer flex justify-between"
                            onClick={(e) => handleEdit(location.loc_id, e)}
                          >
                            Edit <FaPencilAlt />
                          </div>
                          <div
                            className="py-2 px-4 hover:bg-[#1a253f] cursor-pointer flex justify-between"
                            onClick={(e) => handleDelete(location.loc_id, e)} // ✅ Corrected
                          >
                            Delete <FaTrash />
                          </div>

                        </div>
                      )}

                    </td>
                  </tr>
                ))}
              </tbody>

              <tfoot>
                <tr>
                  <td colSpan="6" className="p-3">
                    <div className="flex gap-4 items-center">
                      Items per page:
                      <Dropdown
                        header={`${itemsPerPage}`}
                        values={[5, 10, 25, 50]}
                        containerWidth="90px"
                        bgColor="#0f172b"
                        onChange={(val) => {
                          setItemsPerPage(val);
                          setCurrentPage(1);
                        }}
                      />
                    </div>
                  </td>
                  <td colSpan="3" className="p-3 text-right">
                    <div className="flex justify-end gap-2 items-center">
                      <button disabled={currentPage === 1} onClick={() => setCurrentPage(1)}>
                        <TfiControlSkipBackward />
                      </button>
                      <button disabled={currentPage === 1} onClick={() => setCurrentPage((p) => p - 1)}>
                        <IoIosArrowBack />
                      </button>
                      <span>
                        Page {currentPage} of {totalPages}
                      </span>
                      <button
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage((p) => p + 1)}
                      >
                        <IoIosArrowForward />
                      </button>
                      <button
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage(totalPages)}
                      >
                        <TfiControlSkipForward />
                      </button>
                    </div>
                  </td>
                </tr>
              </tfoot>
            </table>

          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-20">
          <div className="bg-[#0a101f] text-white rounded-lg p-4 w-1/3">
            <h2 className="text-lg font-bold mb-4">Confirm Delete</h2>
            <p className="mb-4">Are you sure you want to delete this location?</p>
            <div className="flex justify-end">
              <button className="px-4 py-2 bg-black-300 rounded mr-2" onClick={() => setDeleteModalOpen(false)}>
                Cancel
              </button>
              <button className="px-4 py-2 bg-red-500 text-white rounded" onClick={confirmDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ✅ Success Popup */}
      {successPopup && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-30">
          <div className="bg-[#0c1220] text-white px-10 py-10 rounded-2xl shadow-2xl w-[500px] text-center relative">
            <div className="bg-green-500 w-14 h-14 mx-auto rounded-full flex items-center justify-center text-white text-2xl mb-6">
              ✅
            </div>
            <h2 className="text-2xl font-semibold mb-2">Location Deleted Successfully</h2>
            <p className="text-base text-slate-400">Refreshing list...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Location;

