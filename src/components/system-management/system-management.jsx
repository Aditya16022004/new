import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { FaEllipsisV, FaPencilAlt, FaTrash } from "react-icons/fa";
import { IoFilter } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import "../../assets/styles/common.css";
import useClickAway from "../hooks/useClickAway";
import "./system-management.css";
import SuccessPopup from "./successPopUP";
import { TfiControlSkipBackward, TfiControlSkipForward } from "react-icons/tfi";
import { IoIosArrowBack, IoIosArrowForward } from "react-icons/io";

const SI = () => {
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [selectedSI, setSelectedSI] = useState(null);
//   const [selectedClient, setSelectedClient] = useState(null);
  const [selectedOption, setSelectedOption] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const modalRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState(""); //search query state
const [si,setSI] = useState([]); // state for SI data   
//   const [clients, setClients] = useState([]);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);
  const [showDeleteSuccessPopup, setShowDeleteSuccessPopup] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);

  // Compute filtered + paginated data
 


    const filteredsi = Array.isArray(si)
    ? si.filter((si) => {
      const query = searchQuery.toLowerCase();
      const matchesSearch =
        si.siName?.toLowerCase().includes(query) ||
        si.siId?.toString().toLowerCase().includes(query);
      const matchesStatus =
        selectedOption === "" ||
        (selectedOption === "active" && si.status === true) ||
  (selectedOption === "inactive" && si.status === false);
      return matchesSearch && matchesStatus;
    })
    : [];

  const totalPages = Math.ceil(filteredsi.length / itemsPerPage);
  const paginatedsi = filteredsi.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  const handleItemsPerPageChange = (e) => {
    setItemsPerPage(parseInt(e.target.value));
    setCurrentPage(1); // reset to first page
  };


  const options = [
    { value: "", label: "All" },
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
  ];

  // Check if coming from create client page with success
  useEffect(() => {
    if (location.state?.siCreated) {
      setShowSuccessPopup(true);
      // Clear the state to prevent showing popup on refresh
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  useEffect(() => {
    const fetchSi = async () => {
      const apiURL = import.meta.env.VITE_API_BASE_URL;
      console.log("API URL:", apiURL);
      try {
        const res = await axios.get(`${apiURL}/si`);
       
      
// Try accessing the right layer:
const siList = Array.isArray(res.data) ? res.data :
               Array.isArray(res.data.data) ? res.data.data :
               [];
setSI(siList);


        // Ensure the data is an array
        if (Array.isArray(res.data)) {
          setSI(res.data);
        } else {
          setSI([]); // fallback
          console.error("Expected an array but got:", typeof res.data);
        }
      } catch (err) {
        console.error("Error fetching si:", err);
        setSI([]);
      }
    };

    fetchSi();
  }, []);

  const handleSelect = (option) => {
    setSelectedOption(option.value);
    setIsOpen(false);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownOpen !== null) {
        setDropdownOpen(null);
      }
    };

    document.addEventListener("click", handleClickOutside);

    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, [dropdownOpen]);
  const handleRowClick = (siId) => {
    console.log("Row clicked with siId:", siId);
    navigate(`/si-details/${siId}`);
  };

  const toggleDropdown = (index, event) => {
    event.stopPropagation();
    setDropdownOpen(dropdownOpen === index ? null : index);
  };

  const handleEdit = (siId, event) => {
    event.stopPropagation();
    navigate(`/edit-si/${siId}`);
  };

  const handleDelete = (si, event) => {
    event.stopPropagation();
    setSelectedSI(si);
    setDeleteModalOpen(true);
  };

  // const confirmDelete = () => {
  //   console.log("Deleted client:", selectedClient);
  //   setDeleteModalOpen(false);
  //   setSelectedClient(null);
  // };

  const confirmDelete = async () => {
    if (!selectedSI) return;

    const apiURL = import.meta.env.VITE_API_BASE_URL;
    const userId = localStorage.getItem("userId");

    try {
      // const response = await axios.post(`${apiURL}/client/${selectedClient}`, {
      //   headers: {
      //     "x-user-id": userId,
      //     "Content-Type": "application/json",
      //   },
      //   data: {
      //     deleted_by: userId, // <-- This is required by backend
      //   },
      // });
      const response = await axios.post(
        `${apiURL}/si/${selectedSI.siId}`,
        { deleted_by: userId }, // payload/body
        {
          headers: {
             Authorization: localStorage.getItem("token") || sessionStorage.getItem("token"),
    "Content-Type": "application/json",
          },
        }
      );

      if (response.status === 200) {
        console.log("si deleted successfully:", response.data);

        // Optionally show a toast or popup
        setDeleteModalOpen(false);
        setSelectedSI(null);

        // Refetch clients or filter out the deleted one
        setSI((prevSI) =>
          prevSI.filter((si) => si.siId !== selectedSI.siId)
        );
        // Show delete success popup
        setShowDeleteSuccessPopup(true);
      }
    } catch (error) {
      console.error("Error deleting si:", error);
      alert("Failed to delete si. Please try again.");
    }
  };

  const handleCloseSuccessPopup = () => {
    setShowSuccessPopup(false);
  };

  useClickAway(modalRef, () => setDeleteModalOpen(false));

 
  // Helper function to get status color
  const getStatusColor = (status) => {
    if (status === true) return "#10B981";   // green
    if (status === false) return "#EF4444";  // red
    return "#6B7280";// Default gray color
  };

  return (
    <div className="component-body">
      <div className="si-body">
        <div>
          <h1 className="page-header select-none">System Management</h1>
          <h4 className="text-xs md:text-sm pt-1">SI List /</h4>
        </div>
        <div className="si-utility flex flex-col md:flex-row md:items-center md:justify-between gap-4 mt-4">
  {/* Search Bar */}
  <div className="flex items-center gap-4 w-full md:w-auto">
  {/* Search */}
  <div className="relative">
    <input
      type="text"
      placeholder="Search SI..."
      className="border border-white text-white bg-transparent rounded-md px-4 pr-10 py-2 h-10 focus:outline-none"
      value={searchQuery}
      onChange={(e) => setSearchQuery(e.target.value)}
    />
    <lord-icon
      src="https://cdn.lordicon.com/pagmnkiz.json"
      trigger="hover"
      colors="primary:#ffffff,secondary:#9ce5f4"
      style={{ width: "20px", height: "20px" }}
      class="absolute right-3 top-1/2 transform -translate-y-1/2"
    ></lord-icon>
  </div>
 
  {/* Filter Dropdown */}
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
              selectedOption === option.value ? "bg-gray-700 font-medium" : ""
            }`}
            onClick={() => handleSelect(option)}
          >
            {option.label}
          </div>
        ))}
      </div>
    )}
  </div>
 
  {/* Refresh Icon */}
  <div
    className="flex items-center justify-center h-10 w-10 border border-white rounded-md cursor-pointer hover:bg-gray-700"
    onClick={() => {
      setSelectedOption("");
      setSearchQuery("");
      setIsOpen(false);
    }}
  >
    <lord-icon
      src="https://cdn.lordicon.com/rsbokaso.json"
      trigger="hover"
      colors="primary:#ffffff"
      style={{ width: "20px", height: "20px" }}
    ></lord-icon>
  </div>
 
  {/* Create si Button */}
  <button
    className="h-10 px-4 font-bold text-black rounded-md hover:opacity-90 transition duration-300"
    style={{ backgroundColor: "#D2DE07" }}
    onClick={() => navigate("/create-si")}
  >
    + Add SI
  </button>
</div>
 
 
</div>
 

      </div>


      <div className="si-table-container">
        <div className="overflow-x-auto">
          <table className="si-table-body">
            <thead className="border-separate border-spacing-x-5 border-spacing-y-2 bg-[#0f172b] select-none">
              <tr>
                <th className="si-table-header">SI Name</th>
                {/* <th className="client-table-header">Client ID</th> */}
                {/* <th className="client-table-header">No. of Locations</th> */}
                {/* <th className="client-table-header">Registration Number</th> */}
                {/* <th className="client-table-header">Contact Number</th>
                <th className="client-table-header">E-mail ID</th> */}
                <th className="si-table-header">Status</th>
                <th className="si-table-header">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedsi.map((si, index) => (
                
                <tr key={index} className="si-table-row text" onClick={() => handleRowClick(si.siId)}>
                  
                  <td
                    className="si-table-cell flex items-center"
                    // onClick={() => handleRowClick(client.clientId)}
                    style={{ paddingLeft: "2rem" }}
                  >
                    <div className="flex items-center">
                      <img
                        src={si.logoUrl || "https://via.placeholder.com/30"}
                        alt={`${si.siName} logo`}
                        className="w-10 h-10 rounded-md object-contain bg-white p-1 shadow-sm border border-gray-300 mr-3"
                      />
                      {si.siName}
                    </div>
                  </td>
                  {/* <td className="client-table-cell">{client.clientId}</td> */}
                  {/* <td className="client-table-cell">{si.locations}</td>
                  <td className="client-table-cell">{si.regNumber}</td> */}

                  {/* <td className="client-table-cell">{client.contact}</td>
                  <td className="client-table-cell">{client.email}</td> */}
                  <td className="client-table-cell">
                    <span
                      style={{
                        color: getStatusColor(si.status),
                        fontWeight: "500",
                      }}
                    >
                      {si.status ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="client-table-cell relative">
                    <FaEllipsisV
                      className="ml-2 cursor-pointer"
                      onClick={(e) => { e.stopPropagation(); toggleDropdown(index, e); }}
                    />
                    {dropdownOpen === index && (
                      <div
                        className="action-dropdown-container shadow-lg z-10"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div
                          className="action-dropdown-element"
                          onClick={(e) => { e.stopPropagation(); handleEdit(si.siId, e); }}
                        >
                          Edit{" "}
                          <FaPencilAlt
                            className="ml-2 cursor-pointer"
                            onClick={(e) => { e.stopPropagation(); handleEdit(si.siId, e); }}
                          />
                        </div>
                        <div
                          className="action-dropdown-element"
                          onClick={(e) => handleDelete(si, e)}
                        >
                          Delete <FaTrash className="ml-2" />
                        </div>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="si-table-footer border-spacing-x-5 border-spacing-y-2 select-none">
              <tr>
                <td colSpan="5" className="p-2">
                  <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-3 px-2 w-full">
                    <div className="flex items-center gap-2">
                      <label htmlFor="itemsPerPage" className="text-white">Items per page</label>
                      <select
                        id="itemsPerPage"
                        value={itemsPerPage}
                        onChange={handleItemsPerPageChange}
                        className="bg-[#0f172b] text-white px-2 py-1 rounded-md border border-gray-600 rounded px-2 py-1"
                      >
                        {[5, 10, 15, 20, 25].map((num) => (
                          <option key={num} value={num}>
                            {num}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="text-white">
                      Page {currentPage} of {totalPages}
                    </div>

                    <div className="flex items-center gap-2 text-white">
                      <button onClick={() => handlePageChange(1)} disabled={currentPage === 1}><TfiControlSkipBackward /></button>
                      <button onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1}><IoIosArrowBack /></button>
                      <button onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages}><IoIosArrowForward /></button>
                      <button onClick={() => handlePageChange(totalPages)} disabled={currentPage === totalPages}> <TfiControlSkipForward /></button>
                    </div>
                  </div>


                  {/* <div className="flex justify-end">
                    <button
                      className="font-bold px-4 py-2 text-black rounded-lg hover:opacity-90 transition duration-300"
                      style={{ backgroundColor: "#D2DE07" }}
                      onClick={() => navigate("/client-management")}
                    >
                      Cancel
                    </button>
                  </div> */}

                  {/* <div className="fixed bottom-6 right-6 z-50">
                    <button
                      onClick={() => navigate("/create-client")}
                      className="bg-[#D2DE07] text-black font-bold py-2 px-4 rounded-md shadow-md hover:brightness-110 transition"
                    >
                      + Add Client
                    </button>
                  </div> */}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Delete Modal */}
      {deleteModalOpen && (
        <div className="si-delete-modal-container">
          <div className="si-delete-modal-body" ref={modalRef}>
            <h2 className="si-delete-modal-header">Confirm Delete</h2>
            <p className="mb-4">
              Are you sure you want to delete si  <strong>{selectedSI?.siName}</strong>?
            </p>
            <div className="flex justify-end">
              <button
                className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded mr-2"
                onClick={() => setDeleteModalOpen(false)}
              >
                Cancel
              </button>
              <button
                className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded"
                onClick={confirmDelete}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Popup */}
      <SuccessPopup
        isOpen={showSuccessPopup}
        onClose={handleCloseSuccessPopup}
        message="SI Created Successfully"
      />
      {/* Delete Success Popup */}
      <SuccessPopup
        isOpen={showDeleteSuccessPopup}
        onClose={() => setShowDeleteSuccessPopup(false)}
        message="SI Deleted Successfully"
      />
    </div>
  );
};

export default SI;
