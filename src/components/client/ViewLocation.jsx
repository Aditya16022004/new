import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import { Tab, Tabs, TabList, TabPanel } from "react-tabs";
import "react-tabs/style/react-tabs.css";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { ChevronDown, Snowflake, Zap, Monitor, Shield, Plus, Lightbulb, RadioReceiver } from 'lucide-react';
import moment from "moment";
import "./client.css";
import { icon } from "@fortawesome/fontawesome-svg-core";
import GaugeChart from "./gauge.jsx";
import LiveGauge from "./reactGauge.jsx";
import { useLocation, useNavigate } from "react-router-dom";


const ViewLocation = () => {
    const { state } = useLocation();
    const [shrinkHeader, setShrinkHeader] = useState(false);
    const locationId = state?.locationId;
    // const { locationId } = useParams();
    const [locationData, setLocationData] = useState(null);
    const [tabIndex, setTabIndex] = useState(0); // Default to AI IoT tab
    const [devices, setDevices] = useState([]);
    const [devicesNeon, setDevicesNeon] = useState([]);
    const [deviceData, setDeviceData] = useState([]);
    const navigate = useNavigate();

    // At the top inside your component
const [libiDevices, setLibiDevices] = useState([
  { id: 1, isAuto: true, isManual: false },
  { id: 2, isAuto: false, isManual: true },
  { id: 3, isAuto: true, isManual: false },
]);

const toggleLibi = (id, type) => {
  setLibiDevices((prev) =>
    prev.map((d) =>
      d.id === id
        ? { ...d, [type]: !d[type] }
        : d
    )
  );
};

    // Sample data for charts
    const powerConsumptionData = [
        { month: 'Jan', value: 45 },
        { month: 'Feb', value: 52 },
        { month: 'Mar', value: 48 },
        { month: 'Apr', value: 61 },
        { month: 'May', value: 55 },
        { month: 'Jun', value: 67 },
        { month: 'Jul', value: 43 },
        { month: 'Aug', value: 56 },
        { month: 'Sep', value: 47 },
        { month: 'Oct', value: 64 },
        { month: 'Nov', value: 69 },
        { month: 'Dec', value: 52 }
    ];

    const energySavedData = [
        { month: 'Jan', value: 30 },
        { month: 'Feb', value: 25 },
        { month: 'Mar', value: 45 },
        { month: 'Apr', value: 50 },
        { month: 'May', value: 35 },
        { month: 'Jun', value: 40 },
        { month: 'Jul', value: 38 }
    ];

    const carbonFootprintData = [
        { time: '00:00', value: 220 },
        { time: '04:00', value: 180 },
        { time: '08:00', value: 160 },
        { time: '12:00', value: 140 },
        { time: '16:00', value: 120 },
        { time: '20:00', value: 100 },
        { time: '24:00', value: 180 }
    ];

    const hourlyUsageData = [
        { hour: '6AM', ac: 30, lights: 20, water: 15, others: 10 },
        { hour: '12PM', ac: 45, lights: 25, water: 20, others: 15 },
        { hour: '6PM', ac: 60, lights: 35, water: 25, others: 20 },
        { hour: '12AM', ac: 25, lights: 15, water: 10, others: 8 }
    ];

    const toggleDevice = (deviceId) => {
        // setDevices(devices.map(device =>
        //     device.id === deviceId
        //         ? { ...device, status: device.status === 'ON' ? 'OFF' : 'ON' }
        //         : device
        // ));

    };

   const goToNeonPage = (neon) => {
    if (!neon || !neon.device_type) return;

    switch (neon.device_type.toUpperCase()) {
        case 'IR':
            navigate(`/neonir/${encodeURIComponent(neon.did)}`);
            break;
        case 'MODBUS':
            navigate(`/neonmodbus/${encodeURIComponent(neon.did)}`);
            break;
        case 'RELAY':
            navigate(`/neonrelay/${encodeURIComponent(neon.did)}`);
            break;
        default:
            navigate(`/neon/${encodeURIComponent(neon.did)}`); // fallback
            break;
    }
};

    useEffect(() => {
        const fetchLocationDetails = async () => {
            try {
                const apiURL = import.meta.env.VITE_API_BASE_URL;

                // 1️⃣ Fetch location details
                const response = await axios.get(
                    `${apiURL}/location-details/${locationId}`,
                    {
                        headers: {
                            "Content-Type": "application/json",
                            Authorization:
                                localStorage.getItem("token") || sessionStorage.getItem("token"),
                        },
                    }
                );
                setLocationData(response.data);

                // 2️⃣ Fetch IoT device data
                const deviceResponse = await axios.get(
                    `${apiURL}/device-location/iot/${locationId}`,
                    {
                        headers: {
                            "Content-Type": "application/json",
                            Authorization:
                                localStorage.getItem("token") || sessionStorage.getItem("token"),
                        },
                    }
                );

                setDeviceData(deviceResponse.data);

                const data = deviceResponse.data;
                if (data && data["iATM"] && data["iATM"].length > 0) {
                    const item = data["iATM"][0]; // Use the first element only
                    const mappedDevices = [
                        {
                            id: 1,
                            name: `${item.device_name} AC 1`,
                            toggleStatus: item.r1_status_db,
                            status: item.r1_working_status_db,
                            compressor: item.r1_comp_status_db,
                            cooling: item.r1_cooling_status_db,
                            current: item.curr_r1,
                            power: `${item.kwh_r1_today || 0} kWh`,
                            icon: Snowflake,
                            color: 'bg-blue-500',
                            type: 'ac',
                        },
                        {
                            id: 2,
                            name: `${item.device_name} AC 2`,
                            toggleStatus: item.r2_status_db,
                            status: item.r2_working_status_db,
                            compressor: item.r2_comp_status_db,
                            cooling: item.r2_cooling_status_db,
                            current: item.curr_r2,
                            power: `${item.kwh_r2_today || 0} kWh`,
                            icon: Snowflake,
                            color: 'bg-blue-500',
                            type: 'ac',
                        },
                        {
                            id: 3,
                            name: `${item.device_name} Lights`,
                            toggleStatus: item.r3_status_db,
                            current: item.curr_r3,
                            status: item.r3_working_status_db,
                            power: `${item.kwh_r3_today || 0} kWh`,
                            icon: Lightbulb,
                            color: 'bg-yellow-500',
                        },
                        {
                            id: 4,
                            name: `${item.device_name} Signage`,
                            toggleStatus: item.r4_status_db,
                            current: item.curr_r4,
                            status: item.r4_working_status_db,
                            power: `${item.kwh_r4_today || 0} kWh`,
                            icon: Monitor,
                            color: 'bg-green-500',
                        },
                        {
                            id: 5,
                            name: `${item.device_name} UPS`,
                            current: item.curr_r8,
                            status: item.curr_r8 > 0 ? 'Working' : 'Not Working',
                            power: `${item.kwh_r8_today || 0} kWh`,
                            icon: RadioReceiver,
                            color: 'bg-gray-500',
                        }
                    ];
                    setDevices(mappedDevices);

                }

            } catch (err) {
                console.error("Error fetching location details:", err);
            }
        };

        if (locationId) fetchLocationDetails();

        const interval = setInterval(fetchLocationDetails, 60000);

        // 🔹 Cleanup on unmount
        return () => clearInterval(interval);

    }, [locationId]);

    useEffect(() => {
        const navbar = document.getElementById("main-navbar");
        if (navbar) {
            const updateHeight = () => {
                document.documentElement.style.setProperty(
                    "--navbar-height",
                    `${navbar.offsetHeight}px`
                );
            };

            // Set initially
            updateHeight();

            // Update on resize (responsive case)
            window.addEventListener("resize", updateHeight);

            return () => window.removeEventListener("resize", updateHeight);
        }
    }, []);

    if (!locationData) {
        return (
            <div className="p-6 text-white">
                <h2>Loading location details...</h2>
            </div>
        );
    }

    return (
        <div className="component-body p-6 text-white w-full">

            {/* Tabs */}
            <div className="w-full">
                <Tabs selectedIndex={tabIndex} onSelect={(index) => setTabIndex(index)}>
                    <div className="sticky-header">
                        {/* Location Details Card */}
                        <div className="bg-[#0F172B] rounded-lg p-4 align-center gap-6 w-full">
                            {/* Location Info Grid */}
                            <div className="flex-1 grid grid-cols-2 md:grid-cols-8 gap-8 text-sm items-center justify-between align-center">
                                <div>
                                    <p className="text-gray-400">Location Name</p>
                                    <p className="font-semibold">{locationData.loc_name}</p>
                                </div>
                                <div>
                                    <p className="text-gray-400">Branch Code</p>
                                    <p className="font-semibold">{locationData.branch_code}</p>
                                </div>
                                <div>
                                    <p className="text-gray-400">Country</p>
                                    <p className="font-semibold">{locationData.country_name}</p>
                                </div>
                                <div>
                                    <p className="text-gray-400">Region</p>
                                    <p className="font-semibold">{locationData.region_name}</p>
                                </div>
                                <div>
                                    <p className="text-gray-400">State</p>
                                    <p className="font-semibold">{locationData.state_name}</p>
                                </div>
                                <div>
                                    <p className="text-gray-400">City</p>
                                    <p className="font-semibold">{locationData.city_name}</p>
                                </div>
                                <div>
                                    <p className="text-gray-400">Last Data Received</p>
                                    <p className="font-semibold"> {deviceData?.iATM?.length > 0
                                        ? moment(deviceData.iATM[0].evt_dt).format("DD-MM-YYYY HH:mm:ss")
                                        : "No Event Date"}</p>
                                </div>
                            </div>
                        </div>

                        <div className="mt-2 flex items-center justify-between border-b border-gray-700">
                            {/* Tab List */}
                            <TabList className="flex space-x-1">
                                <Tab className="px-4 py-2 text-sm font-medium cursor-pointer border-b-2 border-transparent hover:text-white hover:border-gray-600 focus:outline-none data-[selected=true]:text-blue-400 data-[selected=true]:border-blue-400">
                                    Dashboard
                                </Tab>
                                <Tab className="px-4 py-2 text-sm font-medium cursor-pointer border-b-2 border-transparent hover:text-white hover:border-gray-600 focus:outline-none data-[selected=true]:text-blue-400 data-[selected=true]:border-blue-400">
                                    AI IoT
                                </Tab>
                            </TabList>

                            {/* Live Indicator */}
                            <p className="flex items-center gap-3 animate-pulse text-green-400 font-semibold text-lg mr-3">
                                <span className="w-2.5 h-2.5 rounded-full bg-green-400 animate-ping"></span>
                                Live
                            </p>
                        </div>
                    </div>
                    <div className="scrollable-content">
                        {/* Dashboard Tab */}
                        <TabPanel>
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                {/* Power Consumption Chart */}
                                <div className="bg-[#0F172B] rounded-lg p-6 lg:col-span-3 col-span-1">
                                    <div className="flex items-center justify-between mb-6">
                                        <h3 className="text-lg font-semibold">Power Consumption</h3>
                                        <div className="flex items-center gap-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                                                <span className="text-sm text-gray-300">High Electricity Consumed</span>
                                            </div>
                                            <select className="bg-[#1e293b] text-white px-3 py-1 rounded text-sm border border-gray-600">
                                                <option>Monthly</option>
                                                <option>Weekly</option>
                                                <option>Daily</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="h-[250px]">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={powerConsumptionData}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                                                <XAxis dataKey="month" stroke="#9CA3AF" />
                                                <YAxis stroke="#9CA3AF" />
                                                <Bar dataKey="value" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                    <div className="mt-4 flex items-center gap-2 text-sm text-blue-400">
                                        <div className="w-4 h-4 bg-blue-500 rounded"></div>
                                        <span>Electricity Consumed: 67.15kw</span>
                                    </div>
                                </div>

                                {/* Device Alerts */}
                                {/* <div className="bg-[#121f3d] rounded-lg p-6">
                                <h3 className="text-lg font-semibold mb-6">Device Alerts</h3>
                                <div className="space-y-4">
                                    <div className="flex items-center gap-3 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                                        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                                        <div className="flex-1">
                                            <p className="text-sm text-red-400">Critical Alerts</p>
                                            <p className="text-lg font-bold text-red-400">03</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                                        <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                                        <div className="flex-1">
                                            <p className="text-sm text-yellow-400">Moderate Alerts</p>
                                            <p className="text-lg font-bold text-yellow-400">07</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                        <div className="flex-1">
                                            <p className="text-sm text-green-400">Normal Status</p>
                                            <p className="text-lg font-bold text-green-400">12</p>
                                        </div>
                                    </div>
                                </div>
                            </div> */}

                                {/* Energy Saved */}
                                <div className="bg-[#0F172B] rounded-lg p-6">
                                    <h3 className="text-lg font-semibold mb-6">Energy Saved</h3>
                                    <div className="h-64">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={energySavedData}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                                                <XAxis dataKey="month" stroke="#9CA3AF" />
                                                <YAxis stroke="#9CA3AF" />
                                                <Bar dataKey="value" fill="#EAB308" radius={[4, 4, 0, 0]} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                    <div className="mt-4 grid grid-cols-3 gap-2">
                                        <div className="flex items-center gap-1">
                                            <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                                            <span className="text-xs text-gray-400">Total</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                            <span className="text-xs text-gray-400">Current</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                            <span className="text-xs text-gray-400">Saved</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Hourly Usage */}
                                <div className="bg-[#0F172B] rounded-lg p-6">
                                    <h3 className="text-lg font-semibold mb-6">Hourly Usage</h3>
                                    <div className="space-y-4">
                                        {hourlyUsageData.map((item, index) => (
                                            <div key={index} className="flex items-center gap-4">
                                                <span className="text-sm font-medium w-12">{item.hour}</span>
                                                <div className="flex-1 flex items-center gap-1 h-6 bg-gray-700 rounded-sm overflow-hidden">
                                                    <div className="bg-orange-500 h-full" style={{ width: `${item.ac}%` }}></div>
                                                    <div className="bg-yellow-500 h-full" style={{ width: `${item.lights}%` }}></div>
                                                    <div className="bg-blue-500 h-full" style={{ width: `${item.water}%` }}></div>
                                                    <div className="bg-gray-500 h-full" style={{ width: `${item.others}%` }}></div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="mt-6 grid grid-cols-2 gap-4 text-xs">
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 bg-orange-500 rounded-sm"></div>
                                            <span className="text-gray-300">AC</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 bg-yellow-500 rounded-sm"></div>
                                            <span className="text-gray-300">Lights</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 bg-blue-500 rounded-sm"></div>
                                            <span className="text-gray-300">Water</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 bg-gray-500 rounded-sm"></div>
                                            <span className="text-gray-300">Others</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Carbon Footprint */}
                                <div className="bg-[#0F172B] rounded-lg p-6">
                                    <div className="flex items-center justify-between mb-6">
                                        <h3 className="text-lg font-semibold">Carbon Footprint</h3>
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm text-orange-400">July</span>
                                            <span className="text-sm text-gray-400">August</span>
                                        </div>
                                    </div>
                                    <div className="h-48">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <LineChart data={carbonFootprintData}>
                                                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                                                <XAxis dataKey="time" stroke="#9CA3AF" />
                                                <YAxis domain={[80, 240]} stroke="#9CA3AF" />
                                                <Line
                                                    type="monotone"
                                                    dataKey="value"
                                                    stroke="#EAB308"
                                                    strokeWidth={3}
                                                    dot={{ fill: '#EAB308', strokeWidth: 2, r: 4 }}
                                                />
                                            </LineChart>
                                        </ResponsiveContainer>
                                    </div>
                                    <div className="mt-4 text-center">
                                        <div className="flex items-center justify-center gap-2">
                                            <span className="text-2xl font-bold text-yellow-500">67.9%</span>
                                            <span className="text-sm text-gray-400">Current Month</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </TabPanel>

                        {/* AI IoT Tab */}
                        <TabPanel>
                            {deviceData?.iATM && deviceData?.iATM.length > 0 && (
                                <div>
                                    <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-3 xl:grid-cols-2 gap-9">
                                        <div className="bg-[#121f3d] rounded-lg p-6 flex flex-col items-center">
                                            <h3 className="text-lg font-semibold mb-4">{deviceData?.iATM?.[0]?.device_name} Row Power</h3>
                                            <LiveGauge vPhaseEarth={Number(deviceData?.iATM?.[0]?.ve) || 0}
                                                vPhaseNeutral={Number(deviceData?.iATM?.[0]?.vn) || 0} />
                                        </div>

                                        <div className="bg-[#121f3d] rounded-lg p-6 flex flex-col items-center">
                                            <h3 className="text-lg font-semibold mb-4">{deviceData?.iATM?.[0]?.device_name} UPS Power</h3>
                                            <LiveGauge vPhaseEarth={Number(deviceData?.iATM?.[0]?.ue) || 0}
                                                vPhaseNeutral={Number(deviceData?.iATM?.[0]?.un) || 0} />
                                        </div>

                                        {/* <div className="bg-[#121f3d] rounded-lg p-6 flex flex-col items-center">
                                                        <h3 className="text-lg font-semibold mb-4">Baatery Status</h3>
                                                        <GaugeChart value={Number(deviceData?.[0]?.vb)} max={Number(deviceData?.[0]?.vb > deviceData?.[0]?.total_battery_vol ? deviceData?.[0]?.vb : deviceData?.[0]?.total_battery_vol)} />
                                                    </div> */}
                                    </div>
                                    <br />
                                    <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 gap-9">
                                        {devices.map((device) => {
                                            const IconComponent = device.icon;
                                            return (
                                                <div key={device.id} className="bg-[#121f3d] rounded-xl p-8 relative min-h-[230px]">
                                                    {/* Status Toggle */}
                                                    <div className="absolute top-4 right-4">
                                                        {device.toggleStatus && (
                                                            <div className="flex items-center gap-2">
                                                                <span className={`text-xs font-medium ${device.toggleStatus === 'On' ? 'text-green-400' : 'text-grey-400'}`}>
                                                                    {device.toggleStatus}
                                                                </span>
                                                                <button
                                                                    onClick={() => toggleDevice(device.id)}
                                                                    className={`relative w-10 h-5 rounded-full transition-colors duration-200 cursor-not-allowed ${device.toggleStatus === 'On' ? 'bg-green-500' : 'bg-gray-600'
                                                                        }`}
                                                                >
                                                                    <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform duration-200 cursor-not-allowed ${device.toggleStatus === 'On' ? 'translate-x-6' : 'translate-x-0.5'
                                                                        }`} />
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="flex gap-4 h-full">
                                                        {/* Device Icon - Left Side */}
                                                        <div className="flex-shrink-0">
                                                            <div className={`w-10 h-10 ${device.color} rounded-full flex items-center justify-center`}>
                                                                <IconComponent className="w-5 h-5 text-white" />
                                                            </div>
                                                        </div>

                                                        {/* Device Info - Right Side */}
                                                        <div className="flex-1 space-y-3">

                                                            <div>
                                                                <h3 className="text-lg font-semibold mb-1">{device.name}</h3>

                                                            </div>
                                                            <div className="space-y-2 text-sm">

                                                                <div className="flex justify-between">
                                                                    <span className="text-gray-400">Current Status:</span>
                                                                    <span className={`font-medium ${device.status === 'Working' ? 'text-green-400' : 'text-red-400'}`}>
                                                                        {device.status}
                                                                    </span>
                                                                </div>

                                                                {device.compressor && (
                                                                    <div className="flex justify-between">
                                                                        <span className="text-gray-400">Compressor:</span>
                                                                        <span className={`font-medium ${device.compressor === 'On' ? 'text-green-400' : (device.compressor === 'Not Working' ? 'text-red-400' : 'text-grey-400')}`}>{device.compressor}</span>
                                                                    </div>
                                                                )}

                                                                {device.cooling && (
                                                                    <div className="flex justify-between">
                                                                        <span className="text-gray-400">Cooling:</span>
                                                                        <span className={`font-medium ${device.cooling === 'Cooling' ? 'text-green-400' : 'text-red-400'}`}>{device.cooling}</span>
                                                                    </div>
                                                                )}

                                                                {device.current !== null && device.current !== undefined && (
                                                                    <div className="flex justify-between">
                                                                        <span className="text-gray-400">Current:</span>
                                                                        <span className="text-blue-400 font-medium">{device.current} A</span>
                                                                    </div>
                                                                )}

                                                                <div className="flex justify-between">
                                                                    <span className="text-gray-400">Power:</span>
                                                                    <span className="text-yellow-400 font-medium">{device.power}</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}

                                        {/* Add Device Card */}
                                        {/* <div className="bg-[#121f3d] rounded-xl p-6 flex flex-col items-center justify-center min-h-[180px] border-2 border-dashed border-gray-600 hover:border-gray-500 transition-colors cursor-pointer">
                                <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center mb-4">
                                    <Plus className="w-8 h-8 text-gray-400" />
                                </div>
                                <p className="text-gray-400 font-medium">Add Device</p>
                            </div> */}
                                    </div>
                                </div>
                            )}

                            {/* Neon Devices */}
                            <br />
<<<<<<< HEAD
{deviceData?.Neon?.length > 0 && (
  <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-6">
    {deviceData.Neon.map((neon, idx) => (
      <div
        key={idx}
          onClick={() => goToNeonPage(neon)}
        className="bg-[#121f3d] rounded-xl p-6 min-h-[160px] cursor-pointer hover:bg-[#1e293b] transition-colors flex flex-col justify-start"
      >
        {/* Icon + Device Name */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
            <Snowflake className="w-5 h-5 text-white" />
          </div>
          <h3 className="text-lg font-semibold">{neon.device_name}</h3>
        </div>

        {/* Device Details */}
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-400">Current Temp:</span>
            <span className="text-blue-400 font-medium">{neon.tempip ?? '-' }°C</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Set Temp:</span>
            <span className="text-yellow-400 font-medium">{neon.mantemp ?? '-' }°C</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">AC Make:</span>
            <span className="text-green-400 font-medium">{neon.remote_make ?? '-'}</span>
          </div>
        </div>
      </div>
    ))}
  </div>
)}


=======
                            {deviceData?.Neon?.length > 0 && (
                                <div className="grid grid-cols-1 md:grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 gap-9">
                                    {deviceData.Neon.map((neon, idx) => (
                                        <div
                                            key={idx}
                                            onClick={() => goToNeonPage(neon.did)}
                                            className="bg-[#121f3d] rounded-xl p-6 min-h-[160px] max-w-sm w-full mx-auto flex flex-col justify-start cursor-pointer"
                                        >
                                            {/* Icon + Device Name */}
                                            <div className="flex items-center gap-3 mb-4">
                                                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                                                    <Snowflake className="w-5 h-5 text-white" />
                                                </div>
                                                <h3 className="text-lg font-semibold">{neon.device_name}</h3>
                                            </div>

                                            {/* Details */}
                                            <div className="space-y-2 text-sm">
                                                <div className="flex justify-between">
                                                    <span className="text-gray-400">Current Temp:</span>
                                                    <span className="text-blue-400 font-medium">{neon.tempip ?? '-'}°C</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-gray-400">Set Temp:</span>
                                                    <span className="text-yellow-400 font-medium">{neon.mantemp ?? '-'}°C</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-gray-400">AC Make:</span>
                                                    <span className="text-green-400 font-medium">{neon.remote_make ?? '-'}</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
>>>>>>> 2f8cbd800585126a182a5562cea324440da946df
                        </TabPanel>
                    </div>
                </Tabs>
            </div>
        </div>
    );
};

export default ViewLocation;