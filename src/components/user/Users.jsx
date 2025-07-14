
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import TableComponent from "./TableComponent";
import "./users.css";

const User = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const apiURL = import.meta.env.VITE_API_BASE_URL;
        const response = await fetch(`${apiURL}/users`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `${localStorage.getItem("token") || sessionStorage.getItem("token")}`,
          },
        });
        if (!response.ok) {
          throw new Error("Failed to fetch users");
        }
        const data = await response.json();
        setUsers(data);
      } catch (err) {
        setError(err.message);
      }
    };

    fetchUsers();
  }, []);

  return (
    <div className="component-body">
      {/* <h1 className="page-header select-none">User Management</h1> */}
      <div className="w-full mt-0">
        {error ? (
          <p className="text-red-600">{error}</p>
        ) : (
          <TableComponent users={users} />
        )}
      </div>
    </div>
  );
};

export default User;

// Move this inside the component if you want to use navigate()
export const handleCreateUser = () => {
  const navigate = useNavigate();
  navigate("/create-user");
};
