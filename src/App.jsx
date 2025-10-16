import { Navbar } from "./components/navbar/Navbar";
import Login from "./components/login/Login";
import Dashboard from "./components/dashboard/Dashboard";
import Client from "./components/client/Client";
import ClientDetails from "./components/client/ClientDetails";
import ClientForm from "./components/client/ClientForm";
import Neonir from "./components/client/neon/neonir";
import Neonmodbus from "./components/client/neon/neonmodbus";
import Neonrelay from "./components/client/neon/neonrelay";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
// import CreateClient from "./components/client/CreateClient";
// import EditClient from "./components/client/EditClient";
import Alert from "./components/alert/Alert";
// import Devicelist from "./components/device/Devicelist";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Location from "./components/location/Location";
import LocationDetails from "./components/location/LocationDetails";
import CreateLocation from "./components/location/CreateLocation";
import AddDevice from "./components/device/AddDevice";
import Users from "./components/user/Users";
import DeviceList from "./components/deviceManagement/DeviceList";

import Register from "./components/login/Register"; // Import SignUp component
import OtpVerification from "./components/login/OtpVerification"; // Import OtpVerification component
import ResetPassword from "./components/login/ResetPassword"; // Import ResetPassword component
import ForgotPassword from "./components/login/ForgotPassword";
// Import DeviceEdit component
import CreateUser from "./components/user/CreateUser";

import EditUser from "./components/user/EditUser";
import SI from "./components/system-management/system-management";
import SI_Details from "./components/system-management/SI_Details";
import CreateSI from "./components/system-management/CreateSI";
import EditSI from "./components/system-management/EditSI";
import ViewLocation from "./components/client/ViewLocation";
import LocationForm from "./components/location/CreateLocation";
import Country from "./components/system-management/Country";
import City from "./components/system-management/City";
import Region from "./components/system-management/Region";
import State from "./components/system-management/State";
// import CreateCountry from "./components/masterManagement/createEditCountry";
import CountryForm from "./components/system-management/createEditCountry";
import RegionForm from "./components/system-management/createEditRegion";
import StateForm from "./components/system-management/createEditState";
import CityForm from "./components/system-management/createEditCity";

import BigIODeviceAddForm from "./components/deviceManagement/DeviceAddbigIo"

// import LibiDeviceCard from "./components/client/Libi";
import DeviceIATMForm from "./components/deviceManagement/CreateEditIATM";
import BigIODeviceForm from "./components/deviceManagement/CreateEditBigIo";
import NeonDeviceForm from "./components/deviceManagement/CreateEditNeon";
export default function App() {
  const bgColor = "#0F172B";
  const textColor = "#ffffff";

  return (
    <Router>
      <Routes>

        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgotPassword" element={<ForgotPassword />} />
        <Route path="/otpVerification" element={<OtpVerification />} />
        <Route path="/resetPassword" element={<ResetPassword />} />
        <Route
          element={<Navbar bgColor={bgColor} textColor={textColor} />}
        >

          <Route path="dashboard" element={<Dashboard title="Dashboard" />} />
          <Route path="client" element={<Client />} />
          <Route path="client-details/:clientId" element={<ClientDetails />} />
          {/* <Route path="create-client" element={<CreateClient />} />
          <Route path="edit-client/:clientId" element={<EditClient />} /> */}
          <Route path="/client/create" element={<ClientForm />} />
          <Route path="/client/edit/:clientId" element={<ClientForm />} />
          <Route path="user" element={<Users />} />
          <Route path="edit-user/:id" element={<EditUser />} />
          <Route path="create-user" element={<CreateUser />} />
          <Route path="alert" element={<Alert />} />
          {/* <Route path="device-list" element={<Devicelist />} /> */}
          <Route path="device-list" element={<DeviceList />} />
<<<<<<< HEAD
          <Route path="/device-add" element={<DeviceIATMForm />} />
          <Route path="/device-edit/:dev_id" element={<DeviceIATMForm />} />
          <Route path="/bigio-device-edit/:dev_id" element={<BigIODeviceForm />} />
          <Route path="/neon-device-edit/:dev_id" element={<NeonDeviceForm />} />
          <Route path="/bigio-device-add" element={<BigIODeviceForm />} />
          <Route path="/neon-device-add" element={<NeonDeviceForm />} />
          <Route path="location" element={<ViewLocation />} />
          <Route path="location-list" element={<Location />} />
     
=======
          <Route path="/device-add" element={<DeviceAdd />} />
          <Route path="/device-edit/:dev_id" element={<DeviceEdit />} />
          <Route path="/bigio-device-add" element={<BigIODeviceAddForm />} />

          <Route path="location" element={<ViewLocation />} />
          <Route path="location-list" element={<Location />} />

>>>>>>> 2f8cbd800585126a182a5562cea324440da946df
          <Route
            path="Location-details/:locationId"
            element={<LocationDetails />}
          />
          {/* <Route path="create-location" element={<CreateLocation />} /> */}
          <Route path="add-device" element={<AddDevice />} />

          <Route path="system-management" element={<SI />} />
          <Route path="si-details/:siId" element={<SI_Details />} />
          <Route path="create-si" element={<CreateSI />} />
          <Route path="edit-si/:siId" element={<EditSI />} />

          <Route path="create-location" element={<LocationForm />} />
          <Route path="edit-location/:id" element={<LocationForm />} />
          {/* <Route path="/location/:locationId" element={<ViewLocation />} /> */}

          <Route path="/master/country" element={<Country />} />
          <Route path="/create-country" element={<CountryForm />} />
          <Route path="/edit-country/:id" element={<CountryForm />} />


          <Route path="/master/region" element={<Region />} />
          <Route path="/create-region" element={<RegionForm />} />
          <Route path="/edit-region/:id" element={<RegionForm />} />

          <Route path="/master/state" element={<State />} />
          <Route path="/create-state" element={<StateForm />} />
          <Route path="/edit-state/:id" element={<StateForm />} />

          <Route path="/master/city" element={<City />} />
          <Route path="/create-city" element={<CityForm />} />
          <Route path="/edit-city/:id" element={<CityForm />} />

          <Route path="create-location" element={<LocationForm />} />
          <Route path="edit-location/:id" element={<LocationForm />} />

          <Route path="Neonir/:did" element={<Neonir />} />
          <Route path="neonmodbus/:did" element={<Neonmodbus />} />
          <Route path="neonrelay/:did" element={<Neonrelay />} />
          

        </Route>
      </Routes>
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
    </Router>
  );
}
