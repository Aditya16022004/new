import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { FaEllipsisV, FaPencilAlt, FaTrash } from "react-icons/fa";
import { IoFilter } from "react-icons/io5";
import { useNavigate } from "react-router-dom";
import "../../assets/styles/common.css";
import useClickAway from "../hooks/useClickAway";
import "./client.css";
import SuccessPopup from "./successPopUP";
const Client = () => {
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);
  const [selectedOption, setSelectedOption] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const modalRef = useRef(null);
  const [searchQuery, setSearchQuery] = useState(""); //search query state
  const [clients, setClients] = useState([]);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);

  const options = [
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
  ];

  // Check if coming from create client page with success
  useEffect(() => {
    if (location.state?.clientCreated) {
      setShowSuccessPopup(true);
      // Clear the state to prevent showing popup on refresh
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  useEffect(() => {
    const fetchClients = async () => {
      const apiURL = import.meta.env.VITE_API_BASE_URL;
      console.log("API URL:", apiURL);
      try {
        const res = await axios.get(`${apiURL}/client`);
        console.log("Fetched clients from backend:", res.data);
        //setClients(res.data);

        // Ensure the data is an array
        if (Array.isArray(res.data)) {
          setClients(res.data);
        } else {
          setClients([]); // fallback
          console.error("Expected an array but got:", typeof res.data);
        }
      } catch (err) {
        console.error("Error fetching clients:", err);
        setClients([]);
      }
    };

    fetchClients();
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

  // const clients = [
  //   {
  //     clientName: "ICICI Bank",
  //     clientId: "SB26621F62",
  //     locations: "066",
  //     contact: "9092347820",
  //     email: "arunram12@gmail.com",
  //     status: "Active",
  //   },
  //   {
  //     clientName: "UNION Bank",
  //     clientId: "SB26621F63",
  //     locations: "066",
  //     contact: "9092347820",
  //     email: "arunram12@gmail.com",
  //     status: "Active",
  //   },
  //   {
  //     clientName: "HDFC Bank",
  //     clientId: "SB26621F64",
  //     locations: "066",
  //     contact: "9092347820",
  //     email: "arunram12@gmail.com",
  //     status: "Active",
  //   },
  //   {
  //     clientName: "SBI Bank",
  //     clientId: "SB26621F65",
  //     locations: "066",
  //     contact: "9092347820",
  //     email: "arunram12@gmail.com",
  //     status: "Active",
  //   },
  //   {
  //     clientName: "Hitachi Payment Services",
  //     clientId: "SB26621F66",
  //     locations: "066",
  //     contact: "9092347820",
  //     email: "arunram12@gmail.com",
  //     status: "Active",
  //   },
  // ];

  const handleRowClick = (clientId) => {
    navigate(`/client-details/${clientId}`);
  };

  const toggleDropdown = (index, event) => {
    event.stopPropagation();
    setDropdownOpen(dropdownOpen === index ? null : index);
  };

  const handleEdit = (clientId, event) => {
    event.stopPropagation();
    navigate(`/edit-client/${clientId}`);
  };

  const handleDelete = (clientId, event) => {
    event.stopPropagation();
    setSelectedClient(clientId);
    setDeleteModalOpen(true);
  };

  const confirmDelete = () => {
    console.log("Deleted client:", selectedClient);
    setDeleteModalOpen(false);
    setSelectedClient(null);
  };

  const handleCloseSuccessPopup = () => {
    setShowSuccessPopup(false);
  };

  useClickAway(modalRef, () => setDeleteModalOpen(false));

  // Filter clients based on search query
  const filteredClients = Array.isArray(clients)
    ? clients.filter((client) => {
        const query = searchQuery.toLowerCase();

        const matchesSearch =
          client.clientName?.toLowerCase().includes(query) ||
          client.clientId?.toString().toLowerCase().includes(query);

        const matchesStatus =
          selectedOption === "" ||
          client.status?.toLowerCase() === selectedOption;
        // return (
        //   client.clientName.toLowerCase().includes(query) ||
        //   client.clientId.toLowerCase().includes(query)
        // );

        return matchesSearch && matchesStatus;
      })
    : [];

  // Helper function to get status color
  const getStatusColor = (status) => {
    if (status?.toLowerCase() === "active") {
      return "#10B981"; // Green color
    } else if (status?.toLowerCase() === "inactive") {
      return "#EF4444"; // Red color
    }
    return "#6B7280"; // Default gray color
  };

  return (
    <div className="component-body">
      <div className="client-body">
        <div>
          <h1 className="page-header select-none">Client Management</h1>
          <h4 className="text-xs md:text-sm pt-1">Client List /</h4>
        </div>
        <div className="client-utility">
          <div className="searchbar">
            <input
              type="text"
              placeholder="Search Client..."
              className="searchbar-text"
              style={{ paddingRight: "3rem" }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <lord-icon
              src="https://cdn.lordicon.com/pagmnkiz.json"
              trigger="hover"
              colors="primary:#ffffff, secondary:#9ce5f4"
              class="searchbar-icon"
            ></lord-icon>
          </div>
          <div className="flex w-full gap-2">
            <div className="relative w-full custom-select-container">
              <div
                className={`custom-select ${isOpen ? "open" : ""}`}
                onClick={() => setIsOpen(!isOpen)}
              >
                {selectedOption
                  ? options.find((opt) => opt.value === selectedOption).label
                  : "Filter By"}
                <IoFilter />
              </div>
              {isOpen && (
                <div className="custom-options">
                  {options.map((option) => (
                    <div
                      key={option.value}
                      className="custom-option"
                      style={{ backgroundColor: option.backgroundColor }}
                      onClick={() => handleSelect(option)}
                    >
                      {option.label}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div
              className="custom-reset"
              onClick={() => {
                setSelectedOption(""); // clear status filter
                setSearchQuery(""); // clear search box
                setIsOpen(false); // close dropdown if open
              }}
            >
              <lord-icon
                src="https://cdn.lordicon.com/rsbokaso.json"
                trigger="hover"
                colors="primary:#ffffff"
                style={{ width: "24px", height: "24px" }}
              ></lord-icon>
            </div>
          </div>
        </div>
      </div>
      <div className="client-table-container">
        <div className="overflow-x-auto">
          <table className="client-table-body">
            <thead className="border-separate border-spacing-x-5 border-spacing-y-2 bg-[#0f172b] select-none">
              <tr>
                <th className="client-table-header">Client Name</th>
                <th className="client-table-header">Client ID</th>
                <th className="client-table-header">No. of Locations</th>
                <th className="client-table-header">Registration Number</th>
                {/* <th className="client-table-header">Contact Number</th>
                <th className="client-table-header">E-mail ID</th> */}
                <th className="client-table-header">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredClients.map((client, index) => (
                <tr key={index} className="client-table-row text">
                  <td
                    className="client-table-cell flex items-center"
                    onClick={() => handleRowClick(client.clientId)}
                    style={{ paddingLeft: "2rem" }}
                  >
                    <div className="flex items-center">
                      <img
                        src={client.logoUrl || "https://via.placeholder.com/30"}
                        alt={`${client.clientName} logo`}
                        className="w-8 h-8 rounded-full mr-2"
                      />
                      {client.clientName}
                    </div>
                  </td>
                  <td className="client-table-cell">{client.clientId}</td>
                  <td className="client-table-cell">{client.locations}</td>
                  <td className="client-table-cell">{client.regNumber}</td>

                  {/* <td className="client-table-cell">{client.contact}</td>
                  <td className="client-table-cell">{client.email}</td> */}
                  <td className="client-table-cell relative flex items-center">
                    <span
                      style={{
                        color: getStatusColor(client.status),
                        fontWeight: "500",
                      }}
                    >
                      {client.status}
                    </span>

                    <FaEllipsisV
                      className="ml-2 cursor-pointer"
                      onClick={(e) => toggleDropdown(index, e)}
                    />
                    {dropdownOpen === index && (
                      <div
                        className="action-dropdown-container shadow-lg z-10"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div
                          className="action-dropdown-element"
                          onClick={(e) => handleEdit(client.clientId, e)}
                        >
                          Edit{" "}
                          <FaPencilAlt
                            className="ml-2 cursor-pointer"
                            onClick={(e) => handleEdit(client.clientId, e)}
                          />
                        </div>
                        <div
                          className="action-dropdown-element"
                          onClick={(e) => handleDelete(client.clientId, e)}
                        >
                          Delete <FaTrash className="ml-2" />
                        </div>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot className="client-table-footer border-spacing-x-5 border-spacing-y-2 select-none">
              <tr>
                <td colSpan="6" className="p-2">
                  <div className="flex justify-end">
                    <button
                      className="font-bold px-4 py-2 text-black rounded-lg hover:opacity-90 transition duration-300"
                      style={{ backgroundColor: "#D2DE07" }}
                      onClick={() => navigate("/create-client")}
                    >
                      + Create Client
                    </button>
                  </div>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Delete Modal */}
      {deleteModalOpen && (
        <div className="client-delete-modal-container">
          <div className="client-delete-modal-body" ref={modalRef}>
            <h2 className="client-delete-modal-header">Confirm Delete</h2>
            <p className="mb-4">
              Are you sure you want to delete client {selectedClient}?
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
        message="Client Created Successfully"
      />
    </div>
  );
};

export default Client;
