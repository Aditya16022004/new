import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import {
  FaEllipsisV,
  FaTrash,
  FaPencilAlt,
} from "react-icons/fa";
import {
  IoIosArrowForward,
  IoIosArrowBack,
} from "react-icons/io";
import {
  TfiControlSkipForward,
  TfiControlSkipBackward,
} from "react-icons/tfi";
import { IoFilter } from "react-icons/io5";

const TableComponent = ({ users }) => {
  const navigate = useNavigate();

  const [dropdownOpen, setDropdownOpen] = useState(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState("");

  const options = [
    { value: "", label: "All" },
    { value: "Active", label: "Active" },
    { value: "Inactive", label: "Inactive" },
  ];

  const filteredUsers = users.filter((user) =>
    (
      selectedFilter === "" ||
      (selectedFilter === "Active" && user.is_active) ||
      (selectedFilter === "Inactive" && !user.is_active)
    ) &&
    (
      `${user.fname} ${user.lname}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.contact_no?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.role_name?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleCreateUser = () => navigate("/create-user");

  const toggleDropdown = (index, e) => {
    e.stopPropagation();
    setDropdownOpen(dropdownOpen === index ? null : index);
  };

  const handleEdit = (userId, e) => {
    e.stopPropagation();
    navigate(`/edit-user/${userId}`);
  };

  const handleDelete = (userId, e) => {
    e.stopPropagation();
    setSelectedUser(userId);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    try {
      const apiURL = import.meta.env.VITE_API_BASE_URL;
      const response = await fetch(`${apiURL}/users/${selectedUser}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      if (!response.ok) throw new Error("Failed to delete user");
      window.location.reload(); // Reload to refresh user list
    } catch (error) {
      console.error("Delete failed:", error.message);
    } finally {
      setDeleteModalOpen(false);
      setSelectedUser(null);
    }
  };

  const handleSelect = (option) => {
    setSelectedFilter(option.value);
    setIsOpen(false);
    setCurrentPage(1);
  };

  return (
    <>
      <div className="flex-1 overflow-y-auto pt-4 w-full px-4">
        {/* Search and Filter */}
        <div className="flex justify-end gap-3 mb-4">
          <input
            type="text"
            placeholder="Search user..."
            className="px-4 py-2 pr-10 rounded-md border border-gray-600 bg-[#0a101f] text-white placeholder-gray-400"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          <div className="relative">
            <div
              className="flex items-center gap-2 px-4 py-2 border border-gray-600 rounded-md bg-[#0a101f] text-white cursor-pointer"
              onClick={() => setIsOpen(!isOpen)}
            >
              {selectedFilter
                ? options.find((opt) => opt.value === selectedFilter).label
                : "Filter By"}
              <IoFilter />
            </div>

            {isOpen && (
              <div className="absolute right-0 mt-2 w-40 bg-[#0f172b] rounded-md shadow-lg z-10">
                {options.map((option) => (
                  <div
                    key={option.value}
                    className="py-2 px-4 hover:bg-[#1a253f] cursor-pointer"
                    onClick={() => handleSelect(option)}
                  >
                    {option.label}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-full table-auto text-white">
            <thead className="bg-[#0f172b]">
              <tr>
                <th className="px-4 py-2 text-left">Username</th>
                <th className="px-4 py-2 text-left">First Name</th>
                <th className="px-4 py-2 text-left">Last Name</th>
                <th className="px-4 py-2 text-left">Email</th>
                <th className="px-4 py-2 text-left">Country</th>
                <th className="px-4 py-2 text-left">Contact No</th>
                <th className="px-4 py-2 text-left">Designation</th>
                <th className="px-4 py-2 text-left">Role</th>
                <th className="px-4 py-2 text-left">Client</th>
                <th className="px-4 py-2 text-left">Status</th>
                <th className="px-4 py-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedUsers.map((user, index) => (
                <tr key={index} className="border-b border-gray-700">
                  <td className="px-4 py-2">{user.username}</td>
                  <td className="px-4 py-2">{user.fname}</td>
                  <td className="px-4 py-2">{user.lname}</td>
                  <td className="px-4 py-2">{user.email}</td>
                  <td className="px-4 py-2">{user.country_name}</td>
                  <td className="px-4 py-2">{user.contact_no}</td>
                  <td className="px-4 py-2">{user.designation}</td>
                  <td className="px-4 py-2">{user.role_name}</td>
                  <td className="px-4 py-2">{user.org_name}</td>
                  <td className="px-4 py-2">
                    {user.is_active ? "Active" : "Inactive"}
                  </td>
                  <td className="px-4 py-2 relative flex items-center">
                    <FaEllipsisV
                      className="ml-2 cursor-pointer"
                      onClick={(e) => toggleDropdown(index, e)}
                    />
                    {dropdownOpen === index && (
                      <div
                        className="absolute right-0 mt-2 w-32 bg-[#0f172b] rounded-md shadow-lg z-10"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div
                          className="flex items-center justify-between py-2 px-4 hover:bg-[#1a253f] cursor-pointer rounded-md"
                          onClick={(e) => handleEdit(user.userid, e)}
                        >
                          Edit <FaPencilAlt className="ml-2" />
                        </div>
                        <div
                          className="flex items-center justify-between py-2 px-4 hover:bg-[#1a253f] cursor-pointer rounded-md"
                          onClick={(e) => handleDelete(user.userid, e)}
                        >
                          Delete <FaTrash className="ml-2" />
                        </div>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>

            <tfoot>
              <tr>
                <td colSpan="10" className="p-4">
                  <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-2 text-white">
                      <label htmlFor="itemsPerPage">Items/page:</label>
                      <select
                        id="itemsPerPage"
                        className="bg-[#0f172b] border border-gray-600 rounded px-2 py-1"
                        value={itemsPerPage}
                        onChange={(e) => setItemsPerPage(Number(e.target.value))}
                      >
                        {[5, 10, 25, 50].map((num) => (
                          <option key={num} value={num}>
                            {num}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="text-white">
                      Page {currentPage} of{" "}
                      {Math.ceil(filteredUsers.length / itemsPerPage)}
                    </div>

                    <div className="flex items-center gap-2 text-white">
                      <button onClick={() => setCurrentPage(1)} disabled={currentPage === 1}>
                        <TfiControlSkipBackward />
                      </button>
                      <button onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))} disabled={currentPage === 1}>
                        <IoIosArrowBack />
                      </button>
                      <button onClick={() => setCurrentPage((p) => Math.min(p + 1, Math.ceil(filteredUsers.length / itemsPerPage)))} disabled={currentPage === Math.ceil(filteredUsers.length / itemsPerPage)}>
                        <IoIosArrowForward />
                      </button>
                      <button onClick={() => setCurrentPage(Math.ceil(filteredUsers.length / itemsPerPage))} disabled={currentPage === Math.ceil(filteredUsers.length / itemsPerPage)}>
                        <TfiControlSkipForward />
                      </button>
                    </div>
                  </div>
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Floating Button */}
        <div className="w-full flex justify-end mt-6">
  <button
    onClick={handleCreateUser}
    className="bg-[#D2DE07] text-black font-bold py-2 px-4 rounded-md shadow-md hover:brightness-110 transition"
  >
    + Create User
  </button>
</div>


        {/* Delete Modal */}
        {deleteModalOpen && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-[#0f172b] p-6 rounded-lg text-white">
              <h2 className="text-lg font-bold mb-4">Confirm Delete</h2>
              <p className="mb-4">Are you sure you want to delete this user?</p>
              <div className="flex justify-end gap-2">
                <button
                  className="bg-gray-600 px-4 py-2 rounded"
                  onClick={() => setDeleteModalOpen(false)}
                >
                  Cancel
                </button>
                <button
                  className="bg-red-600 px-4 py-2 rounded"
                  onClick={confirmDelete}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

TableComponent.propTypes = {
  users: PropTypes.arrayOf(
    PropTypes.shape({
      userid: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      username: PropTypes.string,
      fname: PropTypes.string,
      lname: PropTypes.string,
      email: PropTypes.string,
      contact_no: PropTypes.string,
      designation: PropTypes.string,
      country_name: PropTypes.string,
      entity_name: PropTypes.string,
      role_name: PropTypes.string,
      org_name: PropTypes.string,
      is_active: PropTypes.bool,
    })
  ).isRequired,
};

export default TableComponent;

