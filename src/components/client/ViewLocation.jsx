import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import { Tab, Tabs, TabList, TabPanel } from "react-tabs";
import "react-tabs/style/react-tabs.css";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { ChevronDown } from 'lucide-react';
import useAuthFetch from '../hooks/useAuthFetch';


const ViewLocation = () => {
    const { locationId } = useParams();
    const [locationData, setLocationData] = useState(null);
    const [tabIndex, setTabIndex] = useState(0);
    const authFetch = useAuthFetch();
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

    useEffect(() => {
        const fetchLocationDetails = async () => {


            try {
                const apiURL = import.meta.env.VITE_API_BASE_URL;
                // ✅ new API path that matches backend route
                const response = await authFetch({
                    url: `{apiURL}/location-details/${locationId}`,
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization:
                            localStorage.getItem("token") || sessionStorage.getItem("token"),
                    },
                },
                );
                setLocationData(response.data);
            } catch (err) {
                console.error("Error fetching location details:", err);
            }
        };

        if (locationId) fetchLocationDetails();
    }, [locationId]);

    if (!locationData) {
        return (
            <div className="p-6 text-white">
                <h2>Loading location details...</h2>
            </div>
        );
    }

    return (
        <div className="p-6 text-white bg-[#0f172b] min-h-screen">
            {/* Header Breadcrumb */}
            <div className="text-sm text-gray-400 mb-4">
                Location List / Location Details / {locationData.loc_name}
            </div>

            {/* Location Details Card */}
            <div className="bg-[#121f3d] rounded-lg p-4 flex flex-wrap items-center gap-6">
                {/* <div className="flex items-center gap-4">
                    <img
                        src={locationData.logo_url || "https://via.placeholder.com/80"}
                        alt="Location"
                        className="w-16 h-16 rounded-md object-cover"
                    />
                    <div>
                        <h2 className="text-xl font-bold">{locationData.loc_name}</h2>
                        <p className="text-gray-400 text-sm">Location Details</p>
                    </div>
                </div> */}

                {/* Location Info Grid */}
                <div className="flex-1 grid grid-cols-2 md:grid-cols-8 gap-8 text-sm justify-between align-center">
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
                        <p className="text-gray-400">Status</p>
                        <p
                            className={`font-semibold ${locationData.is_active ? "text-green-400" : "text-red-400"
                                }`}
                        >
                            {locationData.is_active ? "Active" : "Inactive"}
                        </p>
                    </div>
                    <div>
                        <p className="text-gray-400">Created At</p>
                        <p className="font-semibold">{locationData.created_at}</p>
                    </div>
                </div>

            </div>

            {/* Tabs */}
            <div className="mt-6">
                <Tabs selectedIndex={tabIndex} onSelect={(index) => setTabIndex(index)}>
                    <TabList className="flex space-x-1 border-b border-gray-700 mb-6">
                        <Tab className="px-4 py-2 text-sm font-medium cursor-pointer border-b-2 border-transparent hover:text-white hover:border-gray-600 focus:outline-none data-[selected=true]:text-blue-400 data-[selected=true]:border-blue-400">
                            Dashboard
                        </Tab>
                        <Tab className="px-4 py-2 text-sm font-medium cursor-pointer border-b-2 border-transparent hover:text-white hover:border-gray-600 focus:outline-none data-[selected=true]:text-blue-400 data-[selected=true]:border-blue-400">
                            AI IoT
                        </Tab>
                        {/* <Tab className="px-4 py-2 text-sm font-medium cursor-pointer border-b-2 border-transparent hover:text-white hover:border-gray-600 focus:outline-none data-[selected=true]:text-blue-400 data-[selected=true]:border-blue-400">
                            AI Surveillance
                        </Tab>
                        <Tab className="px-4 py-2 text-sm font-medium cursor-pointer border-b-2 border-transparent hover:text-white hover:border-gray-600 focus:outline-none data-[selected=true]:text-blue-400 data-[selected=true]:border-blue-400">
                            Water Management
                        </Tab>
                        <Tab className="px-4 py-2 text-sm font-medium cursor-pointer border-b-2 border-transparent hover:text-white hover:border-gray-600 focus:outline-none data-[selected=true]:text-blue-400 data-[selected=true]:border-blue-400">
                            Smart DG Monitoring
                        </Tab>
                        <Tab className="px-4 py-2 text-sm font-medium cursor-pointer border-b-2 border-transparent hover:text-white hover:border-gray-600 focus:outline-none data-[selected=true]:text-blue-400 data-[selected=true]:border-blue-400">
                            Site Survey
                        </Tab> */}
                    </TabList>

                    {/* Dashboard Tab */}
                    <TabPanel>
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            {/* Power Consumption Chart */}
                            <div className="lg:col-span-2 bg-[#121f3d] rounded-lg p-6">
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
                                <div className="h-80">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={powerConsumptionData}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                                            <XAxis dataKey="month" stroke="#9CA3AF" />
                                            <YAxis stroke="#9CA3AF" />
                                            <Bar dataKey="value" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="mt-4 flex items-center gap-2 text-sm text-blue-400">
                                    <div className="w-4 h-4 bg-blue-500 rounded"></div>
                                    <span>Electricity Consumed: 67.15kw</span>
                                </div>
                            </div>

                            {/* Device Alerts */}
                            <div className="bg-[#121f3d] rounded-lg p-6">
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
                            </div>

                            {/* Energy Saved */}
                            <div className="bg-[#121f3d] rounded-lg p-6">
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
                            <div className="bg-[#121f3d] rounded-lg p-6">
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
                            <div className="bg-[#121f3d] rounded-lg p-6">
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

                    {/* Other Tabs */}
                    <TabPanel>
                        <div className="p-6 bg-[#121f3d] rounded-lg mt-6">
                            <h3 className="text-lg font-semibold">AI IoT</h3>
                            <p className="text-gray-400 mt-2">Details about AI IoT...</p>
                        </div>
                    </TabPanel>

                    <TabPanel>
                        <div className="p-6 bg-[#121f3d] rounded-lg mt-6">
                            <h3 className="text-lg font-semibold">AI Surveillance</h3>
                            <p className="text-gray-400 mt-2">
                                Details about AI Surveillance...
                            </p>
                        </div>
                    </TabPanel>

                    <TabPanel>
                        <div className="p-6 bg-[#121f3d] rounded-lg mt-6">
                            <h3 className="text-lg font-semibold">Water Management</h3>
                            <p className="text-gray-400 mt-2">Details about Water Management...</p>
                        </div>
                    </TabPanel>

                    <TabPanel>
                        <div className="p-6 bg-[#121f3d] rounded-lg mt-6">
                            <h3 className="text-lg font-semibold">Smart DG Monitoring</h3>
                            <p className="text-gray-400 mt-2">
                                Details about Smart DG Monitoring...
                            </p>
                        </div>
                    </TabPanel>

                    <TabPanel>
                        <div className="p-6 bg-[#121f3d] rounded-lg mt-6">
                            <h3 className="text-lg font-semibold">Site Survey</h3>
                            <p className="text-gray-400 mt-2">Details about Site Survey...</p>
                        </div>
                    </TabPanel>
                </Tabs>
            </div>
        </div>
    );
};

export default ViewLocation;