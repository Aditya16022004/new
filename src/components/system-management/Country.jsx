import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { IoFilter } from "react-icons/io5";
import { FaEllipsisV, FaTrash, FaPencilAlt } from "react-icons/fa";
import { TfiControlSkipForward, TfiControlSkipBackward } from "react-icons/tfi";
import { IoIosArrowForward, IoIosArrowBack } from "react-icons/io";
import Dropdown from "../Dropdown/Dropdown";
import useAuthFetch from "../hooks/useAuthFetch";

const Country = () => {
  const navigate = useNavigate();
  const authFetch = useAuthFetch();
  const [countries, setCountries] = useState([]);
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [successPopup, setSuccessPopup] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCountries = async () => {
  try {
    const apiURL = import.meta.env.VITE_API_BASE_URL;
    const response = await authFetch({ url: `${apiURL}/countries1` });
    setCountries(response.data); // Axios puts your data in .data
    setLoading(false);
  } catch (err) {
    setError("Failed to fetch countries");
    setLoading(false);
  }
};
    fetchCountries();
  }, []);

  useEffect(() => {
  const handleClickOutside = (event) => {
    if (!event.target.closest(".dropdown-menu") && !event.target.closest(".dropdown-toggle")) {
      setDropdownOpen(null);
    }
  };

  document.addEventListener("mousedown", handleClickOutside);
  return () => {
    document.removeEventListener("mousedown", handleClickOutside);
  };
}, []);


  const handleEdit = (id, e) => {
    e.stopPropagation();
    navigate(`/edit-country/${id}`);
  };

  const handleDelete = (id, e) => {
    e.stopPropagation();
    setSelectedCountry(id);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    try {
      const apiURL = import.meta.env.VITE_API_BASE_URL;
const res = await authFetch({
  url: `${apiURL}/master/country/${selectedCountry}`,
  method: "DELETE"
});
if (res.data?.error) throw new Error(res.data.error);



      setDeleteModalOpen(false);
      setSuccessPopup(true);
      setCountries((prev) => prev.filter((c) => c.country_id !== selectedCountry));
      setTimeout(() => setSuccessPopup(false), 2000);
    } catch (err) {
      alert("Error deleting country. Please try again.");
    }
  };

  const toggleDropdown = (index, e) => {
    e.stopPropagation();
    setDropdownOpen(dropdownOpen === index ? null : index);
  };

  const filteredCountries = countries
    .filter((c) => c.country_name?.toLowerCase().includes(searchQuery.toLowerCase()))
    .filter((c) =>
      selectedStatus === ""
        ? true
        : selectedStatus === "Active"
        ? c.is_active
        : !c.is_active
    );

  const paginatedCountries = filteredCountries.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const totalPages = Math.ceil(filteredCountries.length / itemsPerPage);

  return (
    <div className="flex flex-col items-start justify-start p-3 pt-4 pl-1">
      {/* Header */}
      <div className="flex justify-between w-full pb-4 pr-3">
        <div>
          <h1 className="font-bold text-2xl pl-3">Country Master</h1>
          <h4 className="text-sm pl-3">Country list /</h4>
        </div>

        {/* Search / Filter / Add */}
        <div className="flex gap-3 items-center">
          <div className="relative">
            <input
              type="text"
              placeholder="Search Country..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="px-3 py-2 pr-12 border border-gray-300 bg-transparent rounded-md"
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

          <div className="relative">
            <select
              className="px-3 py-2 pr-10 border bg-[#0a101f] text-white border-gray-300 rounded-md"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="">All</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
            
          </div>

          <button
            className="bg-[#D2DE07] text-black font-bold py-2 px-4 rounded-md shadow-md"
            onClick={() => navigate("/create-country")}
          >
            + Add Country
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-visible p-3 w-full">
        {loading ? (
          <div className="text-center">Loading...</div>
        ) : error ? (
          <div className="text-red-500">{error}</div>
        ) : (
          <table className="table-auto w-full">
            <thead className="bg-[#0f172b]">
              <tr>
                <th className="px-4 py-2 text-left">Country Name</th>
                <th className="px-4 py-2 text-left">Country Code</th>
                <th className="px-4 py-2 text-left">Status</th>
                <th className="px-4 py-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedCountries.map((c, index) => (
                <tr
                  key={c.country_id}
                  className="border-b border-gray-600 hover:bg-[#1a253f] cursor-default text-sm"
                >
                  <td className="px-4 py-2">{c.country_name || "—"}</td>
                  <td className="px-4 py-2">{c.country_code || "—"}</td>
                  <td className="px-4 py-2">{c.is_active ? "Active" : "Inactive"}</td>
                  <td className="px-4 py-2 relative">
                  <FaEllipsisV onClick={(e) => toggleDropdown(index, e)} className="cursor-pointer dropdown-toggle" />
                  {dropdownOpen === index && (
                    <div
                        className="absolute top-8 right-3 w-36 bg-[#0f172b] rounded-md shadow-lg z-10 dropdown-menu"
                        style={{
                          minWidth: '120px',
                          maxWidth: '180px',
                          whiteSpace: 'nowrap'
                        }}
                      >
                      <div
                        className="py-2 px-4 hover:bg-[#1a253f] cursor-pointer flex justify-between"
                        onClick={(e) => handleEdit(c.country_id, e)}
                      >
                        Edit <FaPencilAlt />
                      </div>
                      <div
                        className="py-2 px-4 hover:bg-[#1a253f] cursor-pointer flex justify-between"
                        onClick={(e) => handleDelete(c.country_id, e)}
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
                <td colSpan="2" className="p-3">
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
                <td colSpan="2" className="p-3 text-right">
                  <div className="flex justify-end gap-2 items-center">
                    <button disabled={currentPage === 1} onClick={() => setCurrentPage(1)}>
                      <TfiControlSkipBackward />
                    </button>
                    <button disabled={currentPage === 1} onClick={() => setCurrentPage((p) => p - 1)}>
                      <IoIosArrowBack />
                    </button>
                    <span>Page {currentPage} of {totalPages}</span>
                    <button disabled={currentPage === totalPages} onClick={() => setCurrentPage((p) => p + 1)}>
                      <IoIosArrowForward />
                    </button>
                    <button disabled={currentPage === totalPages} onClick={() => setCurrentPage(totalPages)}>
                      <TfiControlSkipForward />
                    </button>
                  </div>
                </td>
              </tr>
            </tfoot>
          </table>
        )}
      </div>

      {/* Modals */}
      {deleteModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-20">
          <div className="bg-[#0a101f] text-white rounded-lg p-4 w-1/3">
            <h2 className="text-lg font-bold mb-4">Confirm Delete</h2>
            <p className="mb-4">Are you sure you want to delete this country?</p>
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

      {successPopup && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-30">
          <div className="bg-[#0c1220] text-white px-10 py-10 rounded-2xl shadow-2xl w-[500px] text-center relative">
            <div className="bg-green-500 w-14 h-14 mx-auto rounded-full flex items-center justify-center text-white text-2xl mb-6">
              ✅
            </div>
            <h2 className="text-2xl font-semibold mb-2">Country Deleted Successfully</h2>
            <p className="text-base text-slate-400">Refreshing list...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Country;
