import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Snowflake, Wind, Flame, Minus, Plus, Square } from "lucide-react";
import { ResponsiveContainer, LineChart, Line, CartesianGrid, XAxis, YAxis, BarChart, Bar, Tooltip } from "recharts";
import useAuthFetch from '../hooks/useAuthFetch';
import moment from "moment";

const Neon = () => {
    const { did } = useParams(); // 🔹 Get DID from route param
    const decodedDid = decodeURIComponent(did);
    const [neonData, setNeonData] = useState(null);
    const [setTemp, setSetTemp] = useState(24); // default until API loads
    const authFetch = useAuthFetch();
    const [loading, setLoading] = useState(true);
    const [isOn, setIsOn] = useState(true); // default On

    // 🔹 Fetch Neon Device Data
    const fetchData = async () => {
        try {
            const apiURL = import.meta.env.VITE_API_BASE_URL;

            const res = await authFetch({ url: `${apiURL}/location/neon-data/${decodedDid}`, method: "GET" });
            const data = res.data;
            setNeonData(data);
            setSetTemp(data.mantemp ?? 24);
            const manir = data.manir === "ON" ? true : false;
            setIsOn(manir);
        } catch (error) {
            console.error("Error fetching Neon Data:", error);
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 60000); // 1 min
        return () => clearInterval(interval); // cleanup
    }, [decodedDid]);

    const sendControlCommand = async (payload) => {
        try {
            payload.topic = `Setting/${neonData.macid}`
            const apiURL = import.meta.env.VITE_API_BASE_URL;
            const response = await authFetch({
                url: `${apiURL}/deviceCommand`,
                method: "POST",
                data: payload,
            });
            console.log("✅ API Request Sent:", payload);

            if (response.status === 200) {
                console.log("✅ Control command sent successfully");
                // Optionally, you can update the state or UI based on the response
            }
        } catch (error) {
            console.error("❌ API Error:", error);
        }
    };

    // Dummy Graph Data
    const workingHours = [
        { time: "10:00", value: 0 },
        { time: "11:00", value: 1.12 },
        { time: "12:00", value: 1.38 },
        { time: "13:00", value: 1.04 },
        { time: "14:00", value: 1.49 }
      ];
    const carbonFootprint = [{}];
    const powerConsumptionData = [
        { time: "00:00", value: 0 },
        { time: "01:00", value: 0 },
        { time: "02:00", value: 0 },
        { time: "03:00", value: 0 },
        { time: "04:00", value: 0 },
        { time: "05:00", value: 0 },
        { time: "06:00", value: 0 },
        { time: "07:00", value: 0 },
        { time: "08:00", value: 0 },
        { time: "09:00", value: 0 },
        { time: "10:00", value: 0 },
        { time: "11:00", value: 1.12 },
        { time: "12:00", value: 1.38 },
        { time: "13:00", value: 1.04 },
        { time: "14:00", value: 1.49 }
    ];

    const serviceHistory = [{}];

    // const increaseTemp = () => setSetTemp((prev) => Math.min(30, prev + 1));
    const increaseTemp = () => {
        setSetTemp((prev) => {
            const newTemp = Math.min(30, prev + 1);
            sendControlCommand({ "message": { "MANTEMP": newTemp } });
            return newTemp;
        });
    };
    // const decreaseTemp = () => setSetTemp((prev) => Math.max(16, prev - 1));
    const decreaseTemp = () => {
        setSetTemp((prev) => {
            const newTemp = Math.max(16, prev - 1);
            sendControlCommand({ "message": { "MANTEMP": newTemp } });
            return newTemp;
        });
    };

    // 🔹 Handle Toggle
    const handleToggle = () => {
        setIsOn((prev) => {
            const newState = !prev;
            sendControlCommand({ "message": { "MANIR": newState ? "ON" : "OFF" } });
            return newState;
        });
    };

    if (loading) {
        return <div className="p-6 text-white">Loading Neon Device...</div>;
    }

    if (!neonData) {
        return <div className="p-6 text-red-400">Failed to load Neon data.</div>;
    }

    // 🔹 Circular slider constants
    const RADIUS = 45;
    const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
    const minTemp = 16;
    const maxTemp = 37;
    const progress = Math.min(Math.max((0.5 + setTemp - minTemp) / (maxTemp - minTemp), 0), 1);

    // Arc angles
    const startAngle = 0;  // where arc starts
    const endAngle = 360;    // where arc ends
    const sweepAngle = endAngle - startAngle;

    // Convert progress to radians
    const currentAngle = (startAngle + progress * sweepAngle) * (Math.PI / 180);

    // Compute tip coordinates
    const tipX = 50 + RADIUS * Math.cos(currentAngle);
    const tipY = 50 + RADIUS * Math.sin(currentAngle);

    return (
        <div className="p-6 min-h-screen text-white space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">{neonData.device_name}</h2>
                <span className="text-sm text-gray-400">Last Data Received:{" "}
                    <span className="text-blue-400 font-medium">
                        {neonData.created_at
                            ? moment(neonData.created_at).format("DD-MM-YYYY hh:mm:ss A")
                            : "N/A"}
                    </span>
                </span>
            </div>

            {/* Main Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Main AC Widget */}
                <div className="lg:col-span-2 bg-[#11172A] p-6 rounded-xl flex flex-col items-center justify-center relative">

                    {/* 🔹 Remote Make on top-left */}
                    <div className="absolute top-4 left-4 text-white text-lg font-semibold">
                        {neonData.remote_make ?? "-"}
                    </div>

                    {/* 🔹 Toggle Button with Label */}
                    <div className="absolute top-4 right-4">
                        <button
                            onClick={handleToggle}
                            className="relative w-[80px] h-[35px] rounded-full border border-[#9EA3AB] flex items-center transition-all duration-300"
                        >
                            {/* Moving text */}
                            <span
                                className={`absolute w-full text-sm font-medium transition-all duration-300 ${isOn ? "text-left pl-3 text-white" : "text-right pr-3 text-[#9EA3AB]"}`} >
                                {isOn ? "ON" : "OFF"}
                            </span>

                            {/* Sliding circle */}
                            <div
                                className={`absolute w-[25px] h-[25px] rounded-full transition-all duration-300`}
                                style={{
                                    backgroundColor: isOn ? "#D2DE07" : "#9EA3AB",
                                    transform: isOn ? "translateX(49px)" : "translateX(5px)",
                                }}
                            ></div>
                        </button>
                    </div>

                    <img
                        src="../src/assets/img/AC.png"
                        alt="AC"
                        className="w-[240px] h-[90px] mb-4 transition-transform duration-300 hover:scale-105 pt-5"
                    />

                    <div className="flex items-center gap-6">
                        {/* Left Min Temp */}
                        <span className="text-[16px] text-white/50 font-semibold">
                            {16}°C
                        </span>

                        {/* Minus Button */}
                        <button
                            onClick={decreaseTemp}
                            className="w-[70px] h-[50px] flex items-center justify-center rounded-full bg-[#464F62] hover:bg-gray-500 text-white"
                        >
                            <Minus className="w-6 h-6" />
                        </button>

                        {/* Circular Temperature */}
                        <div className="relative flex items-center justify-center w-40 h-40 rounded-full"
                            style={{ backgroundColor: '#1F3C48' }}>

                            {/* Circular Progress Border */}
                            <svg className="absolute w-full h-full rotate-[145deg]" viewBox="0 0 100 100">
                                <defs>
                                    {/* Linear Gradient */}
                                    <linearGradient id="tempGradient" x1="0%" y1="0%" x2="70%" y2="70%">
                                        <stop offset="0%" stopColor="#FB7770" />
                                        <stop offset="100%" stopColor="#6EB1ED" />
                                    </linearGradient>
                                </defs>

                                <circle cx="50" cy="50" r={RADIUS} stroke="#11172A"
                                    strokeWidth="3" fill="none" strokeLinecap="round"
                                    className="transition-all duration-500"
                                />

                                <circle cx="50" cy="50" r={RADIUS} stroke="url(#tempGradient)"
                                    strokeWidth="3" fill="none" strokeLinecap="round"
                                    strokeDasharray={CIRCUMFERENCE} strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
                                    className="transition-all duration-500"
                                />

                                <circle cx={tipX} cy={tipY} r="3.5" fill="#D9D9D9" stroke="#418EF2" strokeWidth="2"
                                    className="transition-all duration-500"
                                />
                            </svg>

                            {/* Inner Gradient Circle */}
                            <div className="w-28 h-28 rounded-full flex flex-col items-center justify-center text-center"
                                style={{
                                    background: 'linear-gradient(180deg, #418EF2 0%, #75CEFF 100%)'
                                }}>
                                <p className="text-[16px] text-white/60 font-medium">Cooling</p>
                                <p className="text-[24px] text-white font-bold">{setTemp}°C</p>
                            </div>
                        </div>

                        {/* Plus Button */}
                        <button
                            onClick={increaseTemp}
                            className="w-[70px] h-[50px] flex items-center justify-center rounded-full bg-[#464F62] hover:bg-gray-500 text-white"
                        >
                            <Plus className="w-6 h-6" />
                        </button>

                        {/* Right Max Temp */}
                        <span className="text-[16px] text-white/50 font-semibold">
                            {30}°C
                        </span>
                    </div>

                    {/* Mode Buttons */}
                    <div className="flex gap-6 mt-6">
                        <div className="flex flex-col items-center text-blue-400">
                            <Snowflake className="w-6 h-6 mb-1" />
                            <span className="text-xs">Cooling</span>
                        </div>
                        <div className="flex flex-col items-center text-gray-400">
                            <Flame className="w-6 h-6 mb-1" />
                            <span className="text-xs">Heating</span>
                        </div>
                        <div className="flex flex-col items-center text-gray-400">
                            <Wind className="w-6 h-6 mb-1" />
                            <span className="text-xs">Airwave</span>
                        </div>
                    </div>
                </div>

                {/* Power Consumption Graph */}
                <div className="bg-[#11172A] p-6 rounded-xl space-y-6 lg:col-span-1">
                    <h3 className="text-lg font-semibold mb-4">Power Consumption</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={powerConsumptionData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                            <XAxis dataKey="time" stroke="#9CA3AF" />
                            <YAxis stroke="#9CA3AF" />
                            <Tooltip
                                contentStyle={{ backgroundColor: "#1F2937", border: "none", color: "#fff" }}
                                formatter={(value) => [`${value} kWh`, "Usage"]}
                            />
                            <Bar dataKey="value" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                    <p className="text-sm text-gray-400">Current Usage: 0 kWh</p>
                </div>
            </div>

            {/* Bottom Graphs */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Working Hours */}
                <div className="bg-[#11172A] p-6 rounded-xl lg:col-span-1">
                    <h3 className="text-lg font-semibold mb-4">Working Hours</h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={workingHours}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                            <XAxis dataKey="time" stroke="#9CA3AF" />
                            <YAxis stroke="#9CA3AF" />
                            <Tooltip
                                contentStyle={{ backgroundColor: "#1F2937", border: "none", color: "#fff" }}
                                formatter={(value) => [`${value} kWh`, "Usage"]}
                            />
                            <Bar dataKey="value" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Carbon Footprint */}
                <div className="bg-[#11172A] p-6 rounded-xl lg:col-span-1">
                    <h3 className="text-lg font-semibold mb-4">Carbon Footprint</h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={carbonFootprint}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                            <XAxis dataKey="day" stroke="#9CA3AF" />
                            <YAxis stroke="#9CA3AF" />
                            <Line type="monotone" dataKey="value" stroke="#EAB308" strokeWidth={3} dot />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* Service History */}
                <div className="bg-[#11172A] p-6 rounded-xl lg:col-span-1">
                    <h3 className="text-lg font-semibold mb-4">Service History</h3>
                    <div className="space-y-2 text-sm">
                        {serviceHistory.map((item, idx) => (
                            <div key={idx} className="flex justify-between border-b border-gray-700 pb-2">
                                <span className="text-gray-400">{item.date}</span>
                                <span className="text-gray-300">{item.issue}</span>
                                <span className="text-gray-500">{item.by}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Neon;
