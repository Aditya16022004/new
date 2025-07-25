import axios from "axios";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import "react-tabs/style/react-tabs.css";
import "../../assets/styles/common.css";
import Dashboard from "../dashboard/Dashboard";
import "./client.css";
import LocationTableComponent from "./LocationTableComponent";

const ClientDetails = () => {
  const { clientId } = useParams();
  const [tabIndex, setTabIndex] = useState(0);
  const [clientData, setClient] = useState(null);
  const [locations, setLocations] = useState([]);

  
  // ✅ Fetch client details
  useEffect(() => {
    const fetchClientDetails = async () => {
      try {
        const apiURL = import.meta.env.VITE_API_BASE_URL;
        // ✅ Correct endpoint for client details
        const response = await axios.get(`${apiURL}/client/${clientId}`, {
          headers: {
            "Content-Type": "application/json",
            "Authorization":
              localStorage.getItem("token") || sessionStorage.getItem("token"),
          },
        });

        console.log("Client details fetched:", response.data);
        setClient(response.data);
      } catch (error) {
        console.error("Error fetching client details:", error);
      }
    };

    if (clientId) fetchClientDetails();
  }, [clientId]);

  // ✅ Fetch client locations
  useEffect(() => {
    const fetchClientLocations = async () => {
      try {
        const apiURL = import.meta.env.VITE_API_BASE_URL;
        const response = await axios.get(`${apiURL}/${clientId}/locations`, {
          headers: {
            "Content-Type": "application/json",
            "Authorization":
              localStorage.getItem("token") || sessionStorage.getItem("token"),
          },
        });

        console.log("Locations fetched:", response.data);
        setLocations(response.data);
      } catch (error) {
        console.error("Error fetching client locations:", error);
      }
    };

    if (clientId) fetchClientLocations();
  }, [clientId]);

  if (!clientData) {
    return <div className="component-body">Loading client details...</div>;
  }

  return (
    <div className="component-body">
      <div className="page-header select-none">
        <h1>Client Details</h1>
      </div>

      {/* ✅ Client Card */}
      <div className="client-card">
        <div className="item-container">
          <div className="card-item">
            <img
              src={clientData.logo_url || "https://via.placeholder.com/100"}
              alt="Logo"
              className="client-image"
            />
            <div className="divider-line"></div>
          </div>
          <div className="card-item">
            <span>Client Name</span>
            <span className="font-bold pt-2">{clientData.org_name}</span>
            <div className="divider-line"></div>
          </div>
          <div className="card-item hidden-1">
            <span>Contact Person</span>
            <span className="font-bold pt-2">
              {clientData.contact_person_name || "N/A"}
            </span>
            <div className="divider-line"></div>
          </div>
          <div className="card-item hidden-1">
            <span>Contact Number</span>
            <span className="font-bold pt-2">
              {clientData.contact_person_mobile || "N/A"}
            </span>
            <div className="divider-line"></div>
          </div>
          <div className="card-item hidden">
            <span>Created Date</span>
            <span className="font-bold pt-2">
              {new Date(clientData.created_at).toLocaleDateString()}
            </span>
            <div className="divider-line"></div>
          </div>
          <div className="card-item">
            <span>Status</span>
            <span className="font-bold pt-2">
              {clientData.is_active ? "Active" : "Inactive"}
            </span>
          </div>
        </div>
      </div>

      {/* ✅ Tabs Section */}
      <div className="w-full mt-4">
        <Tabs selectedIndex={tabIndex} onSelect={(index) => setTabIndex(index)}>
          <TabList>
            <Tab>Dashboard</Tab>
            <Tab>Location</Tab>
            <Tab>User</Tab>
          </TabList>

          <TabPanel>
            <Dashboard />
          </TabPanel>

          <TabPanel>
            {/* ✅ Pass the locations state here */}
            <LocationTableComponent locations={locations} />
          </TabPanel>

          <TabPanel>
            <h2>User Content</h2>
            <p>Details about the client's users go here.</p>
          </TabPanel>
        </Tabs>
      </div>
    </div>
  );
};

export default ClientDetails;
