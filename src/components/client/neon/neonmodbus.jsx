import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Gauge, Minus, Plus } from "lucide-react";
import { ResponsiveContainer, LineChart, Line, CartesianGrid, XAxis, YAxis, BarChart, Bar, Tooltip } from "recharts";
import useAuthFetch from '../../hooks/useAuthFetch';
import moment from "moment";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSlidersH, faCalendarAlt } from "@fortawesome/free-solid-svg-icons";

const Neonmodbus = () => {
    const { did } = useParams();
    const decodedDid = decodeURIComponent(did);
    const [neonData, setNeonData] = useState(null);
    const [setFreq, setSetFreq] = useState(50);
    const authFetch = useAuthFetch();
    const [loading, setLoading] = useState(true);
    const [isOn, setIsOn] = useState(true);
    const [isAuto, setIsAuto] = useState(false);

    const fetchData = async () => {
        try {
            const apiURL = import.meta.env.VITE_API_BASE_URL;
            const res = await authFetch({ url: `${apiURL}/location/neon-data/${decodedDid}`, method: "GET" });
            const data = res.data;
            setNeonData(data);
            setSetFreq(data.freq ?? 50);
            setIsOn(data.manir === "ON");
            setIsAuto(data.auto === "ON");
        } catch (error) {
            console.error("Error fetching Neon Data:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
        const interval = setInterval(fetchData, 60000);
        return () => clearInterval(interval);
    }, [decodedDid]);

    const sendControlCommand = async (payload) => {
        try {
            payload.topic = `Setting/${neonData.macid}`;
            const apiURL = import.meta.env.VITE_API_BASE_URL;
            const response = await authFetch({
                url: `${apiURL}/deviceCommand`,
                method: "POST",
                data: payload,
            });
            console.log("✅ API Request Sent:", payload);

            if (response.status === 200) {
                console.log("✅ Control command sent successfully");
            }
        } catch (error) {
            console.error("❌ API Error:", error);
        }
    };

    const increaseFreq = () => {
        setSetFreq((prev) => {
            const newFreq = Math.min(70, prev + 1);
            sendControlCommand({ "message": { "freq": newFreq } });
            return newFreq;
        });
    };

    const decreaseFreq = () => {
        setSetFreq((prev) => {
            const newFreq = Math.max(30, prev - 1);
            sendControlCommand({ "message": { "freq": newFreq } });
            return newFreq;
        });
    };

    const handleToggle = () => {
        setIsOn((prev) => {
            const newState = !prev;
            sendControlCommand({ "message": { "MANIR": newState ? "ON" : "OFF" } });
            return newState;
        });
    };

    const handleAutoToggle = () => {
        setIsAuto((prev) => {
            const newState = !prev;
            sendControlCommand({ message: { AUTO: newState ? "ON" : "OFF" } });
            return newState;
        });
    };

    // Dummy Graph Data
    const workingHours = [
        { time: "10:00", value: 0 },
        { time: "11:00", value: 1.12 },
        { time: "12:00", value: 1.38 },
        { time: "13:00", value: 1.04 },
        { time: "14:00", value: 1.49 },
        { time: "15:00", value: 0 },
        { time: "16:00", value: 0 },
        { time: "17:00", value: 0 },
        { time: "18:00", value: 0 },
        { time: "19:00", value: 0 },
        { time: "20:00", value: 0 }
    ];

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

    const serviceHistory = [];

    if (loading) {
        return <div className="p-6 text-white">Loading Modbus Device...</div>;
    }

    if (!neonData) {
        return <div className="p-6 text-red-400">Failed to load Modbus data.</div>;
    }

    // Circular slider constants for frequency (30-70Hz)
    const RADIUS = 45;
    const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
    const minFreq = 30;
    const maxFreq = 70;
    const progress = Math.min(Math.max((setFreq - minFreq) / (maxFreq - minFreq), 0), 1);
    const startAngle = 0;
    const endAngle = 360;
    const sweepAngle = endAngle - startAngle;
    const currentAngle = (startAngle + progress * sweepAngle) * (Math.PI / 180);
    const tipX = 50 + RADIUS * Math.cos(currentAngle);
    const tipY = 50 + RADIUS * Math.sin(currentAngle);

    return (
        <div className="p-6 min-h-screen text-white space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">{neonData.device_name}</h2>
                <span className="text-sm text-gray-400">
                    Last Data Received:{" "}
                    <span className="text-blue-400 font-medium">
                        {neonData.created_at
                            ? moment(neonData.created_at).format("DD-MM-YYYY hh:mm:ss A")
                            : "N/A"}
                    </span>
                </span>
            </div>

            {/* Main Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Main Frequency Controller Widget */}
                <div className="lg:col-span-2 bg-[#11172A] p-6 rounded-xl flex flex-col items-center justify-center relative">
                    {/* Remote Make */}
                    <div className="absolute top-4 left-4 text-white text-lg font-semibold">
                        {neonData.remote_make ?? "-"}
                    </div>
                    
                    {/* Top-right Action Buttons with FA Icons */}
                    <div className="absolute top-4 right-4 flex gap-3">
                        {/* ⚙️ Settings Button */}
                        <button
                            className="flex items-center gap-2 px-4 py-2 bg-[#1F3C48] text-sm text-white rounded-lg hover:bg-[#2B4E5C] transition-colors shadow-md"
                        >
                            <FontAwesomeIcon icon={faSlidersH} className="text-gray-200" />
                        </button>

                        {/* 📅 Schedule Button */}
                        <button
                            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-sm text-white rounded-lg hover:bg-blue-700 transition-colors shadow-md"
                        >
                            <FontAwesomeIcon icon={faCalendarAlt} className="text-gray-100" />
                        </button>
                    </div>

                    {/* Device Image with Status */}
                    <div className="relative w-[240px] h-[90px] mb-4 pt-5">
                        <img
                            src="../src/assets/img/AC.png"
                            alt="Modbus Device"
                            className="w-full h-full transition-transform duration-300 hover:scale-105"
                        />

                        {/* Overlay Badge */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <div
                                className={`px-3 py-1 text-xs font-semibold rounded-full shadow-md ${
                                    isOn
                                        ? "bg-green-500/80 text-white"
                                        : "bg-red-500/70 text-white"
                                }`}
                            >
                                {isOn ? "DEVICE ON" : "DEVICE OFF"}
                            </div>

                            <div className="mt-1 text-[11px] text-gray-300">
                                Mode: {isAuto ? "AUTO" : "MANUAL"}
                            </div>
                        </div>
                    </div>

                    {/* Frequency Control */}
                    <div className="flex items-center gap-6">
                        {/* Left Min Frequency */}
                        <span className="text-[16px] text-white/50 font-semibold">30Hz</span>

                        {/* Minus Button */}
                        <button
                            onClick={decreaseFreq}
                            className="w-[70px] h-[50px] flex items-center justify-center rounded-full bg-[#464F62] hover:bg-gray-500 text-white"
                        >
                            <Minus className="w-6 h-6" />
                        </button>

                        {/* Circular Frequency Control */}
                        <div className="relative flex items-center justify-center w-40 h-40 rounded-full"
                            style={{ backgroundColor: '#1F3C48' }}>

                            <svg className="absolute w-full h-full rotate-[145deg]" viewBox="0 0 100 100">
                                <defs>
                                    <linearGradient id="freqGradient" x1="0%" y1="0%" x2="70%" y2="70%">
                                        <stop offset="0%" stopColor="#FB7770" />
                                        <stop offset="100%" stopColor="#6EB1ED" />
                                    </linearGradient>
                                </defs>

                                <circle cx="50" cy="50" r={RADIUS} stroke="#11172A"
                                    strokeWidth="3" fill="none" strokeLinecap="round"
                                    className="transition-all duration-500"
                                />

                                <circle cx="50" cy="50" r={RADIUS} stroke="url(#freqGradient)"
                                    strokeWidth="3" fill="none" strokeLinecap="round"
                                    strokeDasharray={CIRCUMFERENCE} strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
                                    className="transition-all duration-500"
                                />

                                <circle cx={tipX} cy={tipY} r="3.5" fill="#D9D9D9" stroke="#418EF2" strokeWidth="2"
                                    className="transition-all duration-500"
                                />
                            </svg>

                            <div className="w-28 h-28 rounded-full flex flex-col items-center justify-center text-center"
                                style={{
                                    background: 'linear-gradient(180deg, #418EF2 0%, #75CEFF 100%)'
                                }}>
                                <p className="text-[16px] text-white/60 font-medium">Frequency</p>
                                <p className="text-[24px] text-white font-bold">{setFreq}Hz</p>
                            </div>
                        </div>

                        {/* Plus Button */}
                        <button
                            onClick={increaseFreq}
                            className="w-[70px] h-[50px] flex items-center justify-center rounded-full bg-[#464F62] hover:bg-gray-500 text-white"
                        >
                            <Plus className="w-6 h-6" />
                        </button>

                        {/* Right Max Frequency */}
                        <span className="text-[16px] text-white/50 font-semibold">70Hz</span>
                    </div>

                    {/* Control Toggles */}
                    <div className="flex gap-8 mb-6">
                        {/* Auto Toggle */}
                        <div className="flex flex-col items-center">
                            <span className="text-sm font-semibold text-gray-300 mb-2">AUTO</span>
                            <button
                                onClick={handleAutoToggle}
                                className="relative w-[80px] h-[35px] rounded-full border border-[#9EA3AB] flex items-center transition-all duration-300"
                            >
                                <span
                                    className={`absolute w-full text-sm font-medium transition-all duration-300 ${
                                        isAuto ? "text-left pl-3 text-white" : "text-right pr-3 text-[#9EA3AB]"
                                    }`}
                                >
                                    {isAuto ? "ON" : "OFF"}
                                </span>
                                <div
                                    className={`absolute w-[25px] h-[25px] rounded-full transition-all duration-300`}
                                    style={{
                                        backgroundColor: isAuto ? "#22C55E" : "#9EA3AB",
                                        transform: isAuto ? "translateX(49px)" : "translateX(5px)",
                                    }}
                                ></div>
                            </button>
                        </div>

                        {/* Manual Toggle */}
                        <div className="flex flex-col items-center">
                            <span className="text-sm font-semibold text-gray-300 mb-2">MANUAL</span>
                            <button
                                onClick={handleToggle}
                                className="relative w-[80px] h-[35px] rounded-full border border-[#9EA3AB] flex items-center transition-all duration-300"
                            >
                                <span
                                    className={`absolute w-full text-sm font-medium transition-all duration-300 ${
                                        isOn ? "text-left pl-3 text-white" : "text-right pr-3 text-[#9EA3AB]"
                                    }`}
                                >
                                    {isOn ? "ON" : "OFF"}
                                </span>
                                <div
                                    className={`absolute w-[25px] h-[25px] rounded-full transition-all duration-300`}
                                    style={{
                                        backgroundColor: isOn ? "#D2DE07" : "#9EA3AB",
                                        transform: isOn ? "translateX(49px)" : "translateX(5px)",
                                    }}
                                ></div>
                            </button>
                        </div>
                    </div>

                    {/* Status Indicators */}
                    <div className="flex gap-6 mt-6">
                        <div className="flex flex-col items-center text-blue-400">
                            <Gauge className="w-6 h-6 mb-1" />
                            <span className="text-xs">Frequency</span>
                        </div>
                        <div className="flex flex-col items-center text-gray-400">
                            <div className="w-6 h-6 mb-1 flex items-center justify-center text-lg">Hz</div>
                            <span className="text-xs">Hertz</span>
                        </div>
                        <div className="flex flex-col items-center text-gray-400">
                            <div className="w-6 h-6 mb-1 flex items-center justify-center text-lg">⚡</div>
                            <span className="text-xs">Power</span>
                        </div>
                    </div>
                </div>

                {/* Power Consumption Graph */}
                <div className="lg:col-span-2 bg-[#11172A] p-6 rounded-xl space-y-6">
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
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                {/* Working Hours */}
                <div className="lg:col-span-2 bg-[#11172A] p-6 rounded-xl">
                    <h3 className="text-lg font-semibold mb-4">Working Hours</h3>
                    <ResponsiveContainer width="100%" height={250}>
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

                {/* Service History */}
                <div className="lg:col-span-2 bg-[#11172A] p-6 rounded-xl" style={{ minHeight: "250px" }}>
                    <h3 className="text-lg font-semibold mb-4">Service History</h3>
                    <div className="space-y-2 text-sm overflow-y-auto max-h-[250px]">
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

export default Neonmodbus;