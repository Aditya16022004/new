import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import TableComponent from "./TableComponent";
import "./users.css";

const User = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const apiURL = import.meta.env.VITE_API_BASE_URL;
        const response = await fetch(`${apiURL}/users`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
        if (!response.ok) {
          throw new Error("Failed to fetch users");
        }
        const data = await response.json();
        setUsers(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  return (
    <div className="component-body">
      <h1 className="page-header select-none">User Management</h1>
      <div className="w-full mt-4">
        {loading ? (
          <p className="text-white">Loading users...</p>
        ) : error ? (
          <p className="text-red-600">Error: {error}</p>
        ) : (
          <TableComponent users={users} />
        )}
      </div>
    </div>
  );
};

export default User;
export const handleCreateUser = () => {
  navigate("/create-user");
};