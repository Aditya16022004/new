import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { MdOutlinePeopleAlt, MdLaptop } from "react-icons/md";
import { CiLocationOn } from "react-icons/ci";
import { IoAlertCircleSharp } from "react-icons/io5";
import { FaMapMarkedAlt, FaListUl } from "react-icons/fa";
import BarChartComponent from "./BarChartComponent";
import GoogleMapComponent from "./GoogleMapComponent";
import EnergySavingsChart from "./EnergySavingsChart";
import Location from "../location/Location";
import DashboardPDFReport from "./DashboardPDFReport";
import ReactEcharts from "echarts-for-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { getXAxisProps, getYAxisProps, getTooltipProps, getTickFormatter } from "../../utils/chartFormatting";
import moment from "moment";
import "./dashboard.css";
import "../../assets/styles/common.css";
import { useTheme } from "../../context/ThemeContext";
import * as XLSX from "xlsx";

const Dashboard = ({ title }) => {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isDarkMode = theme === "dark";

  const getCurrentDate = () => {
    return new Date();
  };

  const [loading, setLoading] = useState(true);
  const [cards, setCards] = useState([]);
  const [carbonTimeframe, setCarbonTimeframe] = useState("daily");
  const [selectedDate, setSelectedDate] = useState(getCurrentDate());
  const [customStartDate, setCustomStartDate] = useState("");
  const [customEndDate, setCustomEndDate] = useState("");
  const [chartData, setChartData] = useState(null);
  const [deviceCounts, setDeviceCounts] = useState({});
  const [chartLoading, setChartLoading] = useState(false);
  const [alertData, setAlertData] = useState(null);
  const [locationView, setLocationView] = useState("map");
  const [hourlyData, setHourlyData] = useState([]);
  
  const token =
    sessionStorage.getItem("token") || localStorage.getItem("token");
  const API_BASE = import.meta.env.VITE_API_BASE_URL;

  // 1. Token verification
  useEffect(() => {
    const verifyToken = async () => {
      if (!token) return navigate("/");
      try {
        await axios.get(`${API_BASE}/dashboard`, {
          headers: { authorization: token },
        });
        setLoading(false);
      } catch {
        sessionStorage.removeItem("token");
        localStorage.removeItem("token");
        navigate("/");
      }
    };
    verifyToken();
  }, [token, API_BASE, navigate]);

  // 2. Dashboard cards
  useEffect(() => {
    if (loading) return;
    const fetchSummary = async () => {
      try {
        const { data } = await axios.get(`${API_BASE}/dashboard-cards`, {
          headers: { authorization: token },
        });
        const s = data.summary || {};
        setCards([
          {
            label: "No. of Clients",
            data: s.total_clients ?? "0",
            Icon: MdOutlinePeopleAlt,
            bgColor:
              "bg-gradient-to-tl from-yellow-600 via-yellow-500 to-yellow-400",
          },
          {
            label: "No. of Locations",
            data: s.total_locations ?? "0",
            Icon: CiLocationOn,
            bgColor: "bg-gradient-to-tl from-blue-600 via-blue-500 to-blue-400",
          },
          {
            label: "No. of Devices",
            data: s.total_devices ?? "0",
            Icon: MdLaptop,
            bgColor:
              "bg-gradient-to-tl from-purple-600 via-purple-500 to-purple-400",
          },
          {
            label: "No. of Online Devices",
            data: s.active_locations ?? "0",
            img: "../src/assets/img/alerts/active_device.svg",
            Icon: null,
            bgColor:
              "bg-gradient-to-tl from-green-600 via-green-500 to-green-400",
          },
          {
            label: "No. of Alerts",
            data: s.total_alerts ?? "0",
            Icon: IoAlertCircleSharp,
            bgColor: "bg-gradient-to-tl from-red-600 via-red-500 to-red-400",
          },
        ]);
      } catch (e) {
        console.error(e);
      }
    };
    fetchSummary();
  }, [loading, token, API_BASE]);

  // 3. Fetch Carbon & Energy Data
  useEffect(() => {
    if (loading) return;

    const fetchCarbonAndEnergy = async () => {
      setChartLoading(true);
      try {
        let carbonUrl, powerUrl;
        let params = {};

        // Format date properly
        const getFormattedDate = () => {
          try {
            const dateObj = selectedDate instanceof Date ? selectedDate : new Date(selectedDate);
            if (isNaN(dateObj.getTime())) {
              const yesterday = new Date();
              yesterday.setDate(yesterday.getDate() - 1);
              return yesterday.toISOString().split("T")[0];
            }
            return dateObj.toISOString().split("T")[0];
          } catch (e) {
            console.error("Date conversion error:", e);
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            return yesterday.toISOString().split("T")[0];
          }
        };

        if (carbonTimeframe === "daily") {
          const isoDate = getFormattedDate();
          params = { date: isoDate };
          carbonUrl = `${API_BASE}/dashboard-carbon-footprint/daily`;
          powerUrl = `${API_BASE}/dashboard-power-consumption/daily`;
        } else if (carbonTimeframe === "yearly") {
          const year = selectedDate instanceof Date 
            ? selectedDate.getFullYear() 
            : new Date().getFullYear();
          params = { year: year.toString() };
          carbonUrl = `${API_BASE}/dashboard-carbon-footprint/yearly`;
          powerUrl = `${API_BASE}/dashboard-power-consumption/yearly`;
        } else if (carbonTimeframe === "custom") {
          // custom date range
          if (!customStartDate || !customEndDate) {
            console.error("Custom date range requires both start and end dates");
            setChartLoading(false);
            return;
          }
          
          // Format dates as YYYY-MM-DD
          const formatDate = (date) => {
            if (!date) return null;
            const d = date instanceof Date ? date : new Date(date);
            const year = d.getFullYear();
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
          };
          
          params = { 
            start_date: formatDate(customStartDate),
            end_date: formatDate(customEndDate)
          };
          carbonUrl = `${API_BASE}/dashboard-carbon-footprint/custom`;
          powerUrl = `${API_BASE}/dashboard-power-consumption/custom`;
        } else {
          // monthly
          const dateObj = selectedDate instanceof Date ? selectedDate : new Date(selectedDate);
          const year = dateObj.getFullYear();
          const month = String(dateObj.getMonth() + 1).padStart(2, '0');
          const yearMonth = `${year}-${month}`;
          params = { month: yearMonth };
          carbonUrl = `${API_BASE}/dashboard-carbon-footprint/monthly`;
          powerUrl = `${API_BASE}/dashboard-power-consumption/monthly`;
        }

        console.log("Fetching carbon data from:", carbonUrl, "with params:", params);
        console.log("Fetching power data from:", powerUrl, "with params:", params);

        // Fetch both carbon and power data in parallel
        const [carbonResponse, powerResponse] = await Promise.all([
          axios.get(carbonUrl, {
            params,
            headers: { authorization: token }
          }),
          axios.get(powerUrl, {
            params,
            headers: { authorization: token }
          })
        ]);

        console.log("Carbon API response:", carbonResponse.data);
        console.log("Power API response:", powerResponse.data);

        if (carbonResponse.data.success) {
          let processedData = { ...carbonResponse.data };
          
          // For custom timeframe, calculate baseline if missing
          if (carbonTimeframe === "custom" && carbonResponse.data.detailed_carbon_data) {
            console.log("Processing custom timeframe baseline...");
            
            // Calculate number of days in the range
            const start = new Date(customStartDate);
            const end = new Date(customEndDate);
            const daysDiff = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1; // +1 to include both start and end dates
            
            console.log("Days in range:", daysDiff);
            
            // Check if baseline data is missing (all zeros)
            const hasBaseline = carbonResponse.data.detailed_carbon_data.some(
              item => parseFloat(item.baseline_power_kwh || 0) > 0
            );
            
            if (!hasBaseline) {
              console.log("No baseline data in API response, calculating from daily baseline...");
              
              // Get daily baseline from the baseline object if available
              const dailyBaselinePower = parseFloat(carbonResponse.data.baseline?.daily_baseline_kwh || 0);
              const dailyBaselineCarbon = parseFloat(carbonResponse.data.baseline?.daily_baseline_carbon_kg || 0);
              
              console.log("Daily baseline:", { power: dailyBaselinePower, carbon: dailyBaselineCarbon });
              
              if (dailyBaselinePower > 0) {
                // Calculate total baseline for the period
                const totalBaselinePower = dailyBaselinePower * daysDiff;
                const totalBaselineCarbon = dailyBaselineCarbon * daysDiff;
                
                console.log("Calculated total baseline:", { power: totalBaselinePower, carbon: totalBaselineCarbon });
                
                // Distribute baseline across periods
                const periodsCount = carbonResponse.data.detailed_carbon_data.length;
                const baselinePerPeriod = totalBaselinePower / periodsCount;
                const carbonPerPeriod = totalBaselineCarbon / periodsCount;
                
                // Update detailed data with calculated baseline
                processedData.detailed_carbon_data = carbonResponse.data.detailed_carbon_data.map(item => ({
                  ...item,
                  baseline_wh: (baselinePerPeriod * 1000).toFixed(2),
                  baseline_kwh: baselinePerPeriod.toFixed(2),
                  baseline_carbon_kg: carbonPerPeriod.toFixed(2),
                  baseline_power_kwh: baselinePerPeriod.toFixed(2),
                  power_saved_wh: (baselinePerPeriod * 1000 - parseFloat(item.power_consumption_wh || 0)).toFixed(2),
                  carbon_saved_kg: (carbonPerPeriod - parseFloat(item.carbon_emission_kg || 0)).toFixed(2)
                }));
                
                // Update top-level baseline
                processedData.baseline = {
                  ...processedData.baseline,
                  total_baseline_kwh: totalBaselinePower.toFixed(2),
                  baseline_carbon_kg: totalBaselineCarbon.toFixed(2),
                  current_timeframe: {
                    power_kwh: totalBaselinePower.toFixed(2),
                    carbon_kg: totalBaselineCarbon.toFixed(2)
                  }
                };
                
                // Recalculate savings
                const currentPower = parseFloat(processedData.current_consumption?.total_power_kwh || 0);
                const currentCarbon = parseFloat(processedData.current_consumption?.total_carbon_emission?.kg || 0);
                
                processedData.savings = {
                  power_saved_kwh: (totalBaselinePower - currentPower).toFixed(2),
                  power_saved: {
                    kwh: (totalBaselinePower - currentPower).toFixed(2),
                    wh: ((totalBaselinePower - currentPower) * 1000).toFixed(2)
                  },
                  carbon_saved_kg: (totalBaselineCarbon - currentCarbon).toFixed(2),
                  carbon_saved: {
                    kg: (totalBaselineCarbon - currentCarbon).toFixed(2)
                  },
                  power_saving_percentage: totalBaselinePower > 0 
                    ? (((totalBaselinePower - currentPower) / totalBaselinePower) * 100).toFixed(2)
                    : "0.00",
                  carbon_saving_percentage: totalBaselineCarbon > 0
                    ? (((totalBaselineCarbon - currentCarbon) / totalBaselineCarbon) * 100).toFixed(2)
                    : "0.00"
                };
                
                console.log("Updated baseline data:", processedData.baseline);
                console.log("Updated savings:", processedData.savings);
              } else {
                console.warn("No daily baseline available to calculate from");
              }
            }
          }
          
          // Merge power consumption data into carbon data
          const mergedData = {
            ...processedData,
            power_data: powerResponse.data.success ? powerResponse.data : null
          };
          setChartData(mergedData);
          
          // Process hourly data for chart (daily only)
          if (carbonTimeframe === "daily" && carbonResponse.data.detailed_carbon_data) {
            const hourlyChartData = processHourlyData(carbonResponse.data.detailed_carbon_data);
            setHourlyData(hourlyChartData);
            console.log("Processed Hourly Data:", hourlyChartData);
          } else {
            setHourlyData([]);
          }
        } else {
          console.error("API returned success: false");
          setChartData(null);
          setHourlyData([]);
        }
      } catch (error) {
        console.error("Dashboard API error:", error);
        console.error("Error details:", error.response?.data);
        setChartData(null);
        setHourlyData([]);
      } finally {
        setChartLoading(false);
      }
    };

    fetchCarbonAndEnergy();
  }, [loading, carbonTimeframe, selectedDate, customStartDate, customEndDate, token, API_BASE]);

  // Process hourly data for chart
  const processHourlyData = (detailedData) => {
    if (!Array.isArray(detailedData)) return [];
    
    // Create 24-hour structure
    const hourlyChart = [];
    
    // Initialize all 24 hours
    const hourlyMap = {};
    for (let h = 0; h < 24; h++) {
      hourlyMap[h] = {
        hour: h,
        usage_kwh: 0,
        hasData: false
      };
    }
    
    // Fill with actual data (use kWh directly from API)
    detailedData.forEach(item => {
      try {
        const timestamp = item.period || item.recorded_at;
        if (timestamp) {
          // Extract hour directly from ISO string without timezone conversion
          const hourMatch = timestamp.match(/T(\d{2}):/);
          if (!hourMatch) return;
          const hour = parseInt(hourMatch[1]);
          const consumption_kwh = parseFloat(item.power_consumption_kwh) || 0;
          
          if (hourlyMap[hour]) {
            hourlyMap[hour].usage_kwh = consumption_kwh;
            hourlyMap[hour].hasData = true;
          }
        }
      } catch (e) {
        console.error("Error processing hourly data:", e);
      }
    });

    // Convert to array format
    for (let h = 0; h < 24; h++) {
      const hourString = h.toString().padStart(2, '0');
      const dataPoint = hourlyMap[h];
      
      hourlyChart.push({
        hour: hourString,
        displayHour: `${hourString}:00`,
        usage: dataPoint.usage_kwh,
        hasData: dataPoint.hasData
      });
    }

    return hourlyChart;
  };

  // 4. Fetch Device Counts
  useEffect(() => {
    if (loading) return;

    const fetchDevices = async () => {
      try {
        const { data } = await axios.get(`${API_BASE}/dashboard-devices-list`, {
          headers: { authorization: token },
        });

        if (data.success && data.device_counts) {
          setDeviceCounts(data.device_counts);
        } else {
          setDeviceCounts({});
        }
      } catch (error) {
        console.error("Device list API error:", error);
        setDeviceCounts({});
      }
    };

    fetchDevices();
  }, [loading, token, API_BASE]);

  // 5. Fetch Alert Data
  useEffect(() => {
    if (loading) return;

    const fetchAlerts = async () => {
      try {
        // Only fetch alerts if user has devices
        const totalDevices = cards.find(c => c.label === "No. of Devices")?.data || "0";
        if (parseInt(totalDevices) === 0) {
          setAlertData(null);
          return;
        }

        const timeframe = "monthly";
        const date = new Date().toISOString().split("T")[0];
        const params = new URLSearchParams({
          timeframe,
          date
        });
        
        const { data } = await axios.get(
          `${API_BASE}/alerts/statistics?${params.toString()}`,
          {
            headers: { authorization: token },
          }
        );

        console.log("Alert API response:", data);

        if (data.success && data.data) {
          setAlertData(data.data);
          console.log("Alert data set:", data.data);
        } else {
          setAlertData(null);
        }
      } catch (error) {
        console.error("Alert API error:", error);
        setAlertData(null);
      }
    };

    fetchAlerts();
  }, [loading, token, API_BASE, cards]);

  // Navigate when clicking card numbers
  const handleCardClick = (label) => {
    switch (label) {
      case "No. of Clients":
        return navigate("/client");
      case "No. of Locations":
        return navigate("/location-list");
      case "No. of Devices":
        return navigate("/device-list");
      case "No. of Online Devices":
        return navigate("/");
      case "No. of Alerts":
        return navigate("/alert");
      default:
        return;
    }
  };

  // Handle alert chart click to navigate to alerts page
  const handleAlertChartClick = () => {
    navigate("/alert");
  };

  // Handle device distribution click
  const handleDeviceCardClick = () => {
    navigate("/device-list");
  };

  // Device type mapping
  const deviceTypeMap = {
    iatm: "iATM",
    bigio: "BigIO",
    neon: "Neon",
    lib: "LIB",
    lib_3p: "LIB 3P",
  };

  // Prepare data for donut chart
  const deviceChartData = Object.entries(deviceCounts)
    .map(([key, count]) => ({
      name: deviceTypeMap[key] || key.toUpperCase(),
      value: count,
    }))
    .sort((a, b) => b.value - a.value);

  // Colors
  const colors = ["#10b981", "#3b82f6", "#f59e0b", "#8b5cf6", "#ef4444"];

  // Theme colors
  const bgPrimary = isDarkMode ? "#0F172B" : "#FFFFFF";
  const tooltipTextColor = isDarkMode ? "#E6EEF8" : "#0F172B";
  const legendTextColor = isDarkMode ? "#aaa" : "#334155";

  // Shared card styling for dark / light
  const cardGradientDark =
    "linear-gradient(180deg, rgba(15,23,43,0.95), rgba(7,10,14,0.9))";
  const cardGradientLight =
    "linear-gradient(180deg, rgba(248,250,252,1), rgba(229,231,235,1))";
  const cardLabelColor = isDarkMode ? "#d1d5db" : "#4b5563";
  const cardValueColor = isDarkMode ? "#ffffff" : "#111827";

  // Device chart options (donut) - styled to match theme
  const deviceChartOption = {
    backgroundColor: "transparent",
    tooltip: {
      trigger: "item",
      formatter: "{b}: {c}",
      backgroundColor: bgPrimary,
      borderWidth: 0,
      borderRadius: 6,
      textStyle: { color: tooltipTextColor },
    },
    legend: {
    orient: "vertical",
    right: 10,
    top: "center",
    textStyle: {
      color: isDarkMode ? "#fff" : "#000",
    },

    selectedMode: false, // 🔥 disables filter on click
  },
    series: [
      {
        type: "pie",
        radius: ["50%", "75%"],
        center: ["35%", "50%"],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 8,
          borderWidth: 0,
        },
        label: { show: false },
        emphasis: { scale: false },
        data: deviceChartData.map((d, i) => ({
          ...d,
          itemStyle: { color: colors[i % colors.length] },
        })),
      },
    ],
  };

const calculateHourlySummary = () => {
  if (!hourlyData.length || !hourlyData.some(h => h.hasData)) return { 
    maxDemand: 0,
    maxDemandHour: "N/A",
    active: 0, 
    inactive: 0,
    peak: 0,
    peakHour: "N/A",
    peakWindows: [],
    peakWindowDisplay: "N/A"
  };
  
  const dataWithUsage = hourlyData.filter(h => h.hasData);
  if (dataWithUsage.length === 0) return { 
    maxDemand: 0,
    maxDemandHour: "N/A",
    active: 0, 
    inactive: 0,
    peak: 0,
    peakHour: "N/A",
    peakWindows: [],
    peakWindowDisplay: "N/A"
  };
  
  // Find max demand (maximum usage)
  const maxDemand = Math.max(...hourlyData.map(h => h.usage));
  const maxDemandHour = hourlyData.find(h => h.usage === maxDemand)?.displayHour || "N/A";
  
  // Calculate peak (same as max demand for consistency)
  const peak = maxDemand;
  const peakHour = maxDemandHour;
  
  // STRATEGY 1: Find hours with usage above 80% of max (more inclusive)
  const peakThreshold = maxDemand * 0.8; // Changed from 0.9 to 0.8 to capture more hours
  
  // STRATEGY 2: Alternatively, find top 3-5 highest usage hours
  // Sort by usage descending and take top hours
  const sortedByUsage = [...hourlyData]
    .filter(h => h.hasData)
    .sort((a, b) => b.usage - a.usage);
  
  const topCount = Math.min(5, sortedByUsage.length); // Take top 5 or less
  const topUsageThreshold = topCount > 0 ? sortedByUsage[topCount - 1].usage : 0;
  
  // Use whichever gives more meaningful results
  const peakHoursData = hourlyData
    .filter(h => h.hasData && (h.usage >= peakThreshold || h.usage >= topUsageThreshold))
    .sort((a, b) => parseInt(a.hour) - parseInt(b.hour)); // Sort by hour ascending
  
  if (peakHoursData.length === 0) {
    // If no hours meet threshold, at least include the max demand hour
    const maxHourData = hourlyData.find(h => h.usage === maxDemand);
    if (maxHourData) {
      peakHoursData.push(maxHourData);
    }
  }
  
  // Debug logging
  console.log("Peak analysis:", {
    maxDemand,
    maxDemandHour,
    peakThreshold,
    topUsageThreshold,
    peakHours: peakHoursData.map(h => ({
      hour: h.hour,
      displayHour: h.displayHour,
      usage: h.usage
    }))
  });
  
  // Group consecutive peak hours into windows
  const peakWindows = [];
  let currentWindow = null;
  
  peakHoursData.forEach((hourData, index) => {
    const hourNum = parseInt(hourData.hour);
    
    if (!currentWindow) {
      // Start new window
      currentWindow = {
        start: hourNum,
        end: hourNum,
        startTime: `${hourNum.toString().padStart(2, '0')}:00`, // Format as 0800, 1300, etc.
        endTime: `${hourNum.toString().padStart(2, '0')}00`,
        hours: [hourData],
        peakUsage: hourData.usage
      };
    } else if (hourNum === currentWindow.end + 1) {
      // Consecutive hour, extend window
      currentWindow.end = hourNum;
      currentWindow.endTime = `${hourNum.toString().padStart(2, '0')}:00`;
      currentWindow.hours.push(hourData);
      // Update peak usage if this hour has higher usage
      if (hourData.usage > currentWindow.peakUsage) {
        currentWindow.peakUsage = hourData.usage;
      }
    } else {
      // Non-consecutive, save current window and start new one
      const windowRange = currentWindow.start === currentWindow.end 
        ? `${currentWindow.startTime}`
        : `${currentWindow.startTime} - ${currentWindow.endTime}`;
      
      peakWindows.push({
        window: windowRange,
        range: currentWindow.start === currentWindow.end 
          ? `${currentWindow.startTime}`
          : `${currentWindow.startTime}-${currentWindow.endTime}`,
        count: currentWindow.hours.length,
        avgUsage: parseFloat((currentWindow.hours.reduce((sum, h) => sum + h.usage, 0) / currentWindow.hours.length).toFixed(3)),
        peakUsage: currentWindow.peakUsage
      });
      
      // Start new window
      currentWindow = {
        start: hourNum,
        end: hourNum,
        startTime: `${hourNum.toString().padStart(2, '0')}00`,
        endTime: `${hourNum.toString().padStart(2, '0')}00`,
        hours: [hourData],
        peakUsage: hourData.usage
      };
    }
  });
  
  // Add the last window
  if (currentWindow) {
    const windowRange = currentWindow.start === currentWindow.end 
      ? `${currentWindow.startTime}`
      : `${currentWindow.startTime} - ${currentWindow.endTime}`;
    
    peakWindows.push({
      window: windowRange,
      range: currentWindow.start === currentWindow.end 
        ? `${currentWindow.startTime}`
        : `${currentWindow.startTime}-${currentWindow.endTime}`,
      count: currentWindow.hours.length,
      avgUsage: parseFloat((currentWindow.hours.reduce((sum, h) => sum + h.usage, 0) / currentWindow.hours.length).toFixed(3)),
      peakUsage: currentWindow.peakUsage
    });
  }
  
  if (peakWindows.length > 1) {
    const mergedWindows = [];
    let windowToMerge = peakWindows[0];
    
    for (let i = 1; i < peakWindows.length; i++) {
      const currentWindow = peakWindows[i];
      const prevWindowEnd = parseInt(windowToMerge.range.split('-').pop() || windowToMerge.range);
      const currentWindowStart = parseInt(currentWindow.range.split('-')[0]);
      
      // If windows are within 2 hours of each other, merge them
      if (currentWindowStart - prevWindowEnd <= 200) { // 200 = 2 hours in 24h format
        const newEnd = currentWindow.range.includes('-') 
          ? currentWindow.range.split('-')[1]
          : currentWindow.range;
        windowToMerge = {
          window: `${windowToMerge.range.split('-')[0]} - ${newEnd}`,
          range: `${windowToMerge.range.split('-')[0]}-${newEnd}`,
          count: windowToMerge.count + currentWindow.count,
          avgUsage: parseFloat(((windowToMerge.avgUsage * windowToMerge.count + currentWindow.avgUsage * currentWindow.count) / 
            (windowToMerge.count + currentWindow.count)).toFixed(3)),
          peakUsage: Math.max(windowToMerge.peakUsage, currentWindow.peakUsage)
        };
      } else {
        mergedWindows.push(windowToMerge);
        windowToMerge = currentWindow;
      }
    }
    
    mergedWindows.push(windowToMerge);
    peakWindows.length = 0;
    peakWindows.push(...mergedWindows);
  }
  
  // Create peak window display string with ranges
  const peakWindowDisplay = peakWindows.length 
    ? peakWindows.map(w => w.window).join(", ")
    : "N/A";
  
  // Get active/inactive hours from API (location-specific) or fallback to hardcoded calculation
  let active = 0;
  let inactive = 0;
  
  if (chartData?.power_data?.active_inactive) {
    // Use backend calculation with location-specific hours
    active = parseFloat(chartData.power_data.active_inactive.active_hours_consumption || 0);
    inactive = parseFloat(chartData.power_data.active_inactive.inactive_hours_consumption || 0);
    console.log("Using location-specific active/inactive hours from API:", {
      active,
      inactive,
      location_hours: chartData.power_data.active_inactive.location_hours
    });
  } else {
    // Fallback to hardcoded 8 AM to 8 PM calculation
    active = hourlyData
      .filter(h => parseInt(h.hour) >= 8 && parseInt(h.hour) < 20 && h.hasData)
      .reduce((sum, h) => sum + h.usage, 0);
    
    inactive = hourlyData
      .filter(h => (parseInt(h.hour) < 8 || parseInt(h.hour) >= 20) && h.hasData)
      .reduce((sum, h) => sum + h.usage, 0);
    
    console.log("Using fallback hardcoded 8AM-8PM calculation");
  }
  
  // Debug logging
  console.log("Final peak windows:", peakWindows);
  console.log("Peak window display:", peakWindowDisplay);
  
  return {
    maxDemand: parseFloat(maxDemand.toFixed(3)),
    maxDemandHour,
    active: parseFloat(active.toFixed(3)),
    inactive: parseFloat(inactive.toFixed(3)),
    peak: parseFloat(peak.toFixed(3)),
    peakHour,
    peakWindows,
    peakWindowDisplay
  };
};

const hourlySummary = calculateHourlySummary();

  /* ─────────────── EXCEL EXPORT FUNCTION ─────────────── */
  const exportDashboardToExcel = () => {
    console.log("Export Excel clicked!");
    console.log("Available data:", {
      cards: cards.length,
      hourlyData: hourlyData.length,
      chartData: !!chartData,
      deviceCounts: Object.keys(deviceCounts).length,
      alertData: !!alertData
    });

    // More lenient validation - export if we have at least some data
    const hasAnyData = cards.length > 0 || 
                       hourlyData.length > 0 || 
                       chartData !== null || 
                       Object.keys(deviceCounts).length > 0 || 
                       alertData !== null;
    
    if (!hasAnyData) {
      alert("No data available to export!");
      return;
    }

    try {
      const wb = XLSX.utils.book_new();

    // Helper: Simple Header (without complex styling to avoid errors)
    const addStyledHeader = (ws, headers) => {
      // Headers are already in the sheet from json_to_sheet
      // Just set column widths if needed
      return ws;
    };

    // Format date range for display
    const getFormattedDateRange = () => {
      switch (carbonTimeframe) {
        case 'daily':
          return moment(selectedDate).format('DD MMM YYYY');
        case 'monthly':
          return moment(selectedDate).format('MMM YYYY');
        case 'yearly':
          return moment(selectedDate).format('YYYY');
        case 'custom':
          return `${moment(customStartDate).format('DD MMM YYYY')} to ${moment(customEndDate).format('DD MMM YYYY')}`;
        default:
          return moment().format('DD MMM YYYY');
      }
    };

    // 1. Summary Sheet - Ensure all values are numbers
    const totalPower = parseFloat(chartData?.current_consumption?.total_power_kwh) || 0;
    const baselinePower = parseFloat(chartData?.baseline_consumption?.current_timeframe?.power_kwh) || 0;
    const powerSaved = parseFloat(chartData?.savings?.power_saved?.kwh) || 0;
    const totalCarbon = parseFloat(chartData?.current_consumption?.total_carbon_emission?.kg) || 0;
    const baselineCarbon = parseFloat(chartData?.baseline_consumption?.current_timeframe?.carbon_kg) || 0;
    const carbonSaved = parseFloat(chartData?.savings?.carbon_saved?.kg) || 0;

    const summary = [
      { Metric: "Report Generated", Value: moment().format("DD MMM YYYY, hh:mm A") },
      { Metric: "Report Period", Value: getFormattedDateRange() },
      { Metric: "Timeframe", Value: carbonTimeframe.charAt(0).toUpperCase() + carbonTimeframe.slice(1) },
      { Metric: "", Value: "" },
      { Metric: "POWER CONSUMPTION", Value: "" },
      { Metric: "Total Power Consumed", Value: `${totalPower.toFixed(3)} kWh` },
      { Metric: "Baseline Power", Value: `${baselinePower.toFixed(3)} kWh` },
      { Metric: "Power Saved", Value: `${powerSaved.toFixed(3)} kWh` },
      { Metric: "", Value: "" },
      { Metric: "CARBON FOOTPRINT", Value: "" },
      { Metric: "Total Carbon Emission", Value: `${totalCarbon.toFixed(3)} kg CO₂` },
      { Metric: "Baseline Carbon", Value: `${baselineCarbon.toFixed(3)} kg CO₂` },
      { Metric: "Carbon Reduced", Value: `${carbonSaved.toFixed(3)} kg CO₂` },
      { Metric: "", Value: "" },
      { Metric: "HOURLY ANALYSIS (Daily Only)", Value: "" },
      { Metric: "Max Demand", Value: `${hourlySummary.maxDemand.toFixed(3)} kWh at ${hourlySummary.maxDemandHour}` },
      { Metric: "Active Hours Usage (8AM-8PM)", Value: `${hourlySummary.active.toFixed(3)} kWh` },
      { Metric: "Inactive Hours Usage", Value: `${hourlySummary.inactive.toFixed(3)} kWh` },
      { Metric: "Peak Window", Value: hourlySummary.peakWindowDisplay },
    ];

    const wsSummary = XLSX.utils.json_to_sheet(summary);
    wsSummary["!cols"] = [{ wch: 35 }, { wch: 40 }];
    XLSX.utils.book_append_sheet(wb, wsSummary, "Summary");

    // 2. Dashboard Cards
    if (cards.length > 0) {
      const cardsSheet = cards.map(c => ({
        "Metric": c.label,
        "Count": c.data,
      }));
      const ws = XLSX.utils.json_to_sheet(cardsSheet);
      ws["!cols"] = [{ wch: 25 }, { wch: 15 }];
      XLSX.utils.book_append_sheet(wb, ws, "Dashboard Cards");
    }

    // 3. Power & Energy Data (Detailed Time Series)
    if (chartData?.detailed_carbon_data && chartData.detailed_carbon_data.length > 0) {
      const energySheet = chartData.detailed_carbon_data.map(item => {
        const period = item.period || item.recorded_at;
        let timeLabel = '';
        
        if (carbonTimeframe === 'daily') {
          timeLabel = moment(period).format('HH:mm');
        } else if (carbonTimeframe === 'monthly') {
          timeLabel = moment(period).format('DD MMM');
        } else if (carbonTimeframe === 'yearly') {
          timeLabel = moment(period).format('MMM YYYY');
        } else if (carbonTimeframe === 'custom') {
          timeLabel = moment(period).format('DD MMM YYYY');
        }
        
        return {
          "Period": timeLabel,
          "Power Consumption (kWh)": parseFloat(item.power_consumption_kwh || item.current_power_kwh || 0).toFixed(3),
          "Carbon Emission (kg CO₂)": parseFloat(item.carbon_emission_kg || item.current_carbon_kg || 0).toFixed(3),
          "Baseline Power (kWh)": parseFloat(item.baseline_power_kwh || 0).toFixed(3),
          "Baseline Carbon (kg CO₂)": parseFloat(item.baseline_carbon_kg || 0).toFixed(3),
        };
      });
      const ws = XLSX.utils.json_to_sheet(energySheet);
      ws["!cols"] = [{ wch: 20 }, { wch: 25 }, { wch: 28 }, { wch: 25 }, { wch: 28 }];
      XLSX.utils.book_append_sheet(wb, ws, "Power & Energy Details");
    }

    // 4. Summary Comparison (Current vs Baseline vs Savings)
    if (chartData?.current_consumption && chartData?.baseline_consumption) {
      const comparisonSheet = [
        {
          "Category": "Current Consumption",
          "Power (kWh)": parseFloat(chartData.current_consumption.total_power_kwh || 0).toFixed(3),
          "Carbon (kg CO₂)": parseFloat(chartData.current_consumption.total_carbon_emission?.kg || 0).toFixed(3),
        },
        {
          "Category": "Baseline",
          "Power (kWh)": parseFloat(chartData.baseline_consumption.current_timeframe?.power_kwh || 0).toFixed(3),
          "Carbon (kg CO₂)": parseFloat(chartData.baseline_consumption.current_timeframe?.carbon_kg || 0).toFixed(3),
        },
        {
          "Category": "Savings",
          "Power (kWh)": parseFloat(chartData.savings?.power_saved?.kwh || 0).toFixed(3),
          "Carbon (kg CO₂)": parseFloat(chartData.savings?.carbon_saved?.kg || 0).toFixed(3),
        },
        {
          "Category": "Percentage Saved",
          "Power (kWh)": baselinePower > 0 
            ? `${((powerSaved / baselinePower) * 100).toFixed(2)}%`
            : "0%",
          "Carbon (kg CO₂)": baselineCarbon > 0
            ? `${((carbonSaved / baselineCarbon) * 100).toFixed(2)}%`
            : "0%",
        },
      ];
      const ws = XLSX.utils.json_to_sheet(comparisonSheet);
      ws["!cols"] = [{ wch: 25 }, { wch: 20 }, { wch: 25 }];
      XLSX.utils.book_append_sheet(wb, ws, "Comparison Summary");
    }

    // 4a. Energy Consumption vs Baseline (Cumulative)
    if (chartData?.detailed_carbon_data && chartData.detailed_carbon_data.length > 0) {
      let cumulativeBaseline = 0;
      let cumulativeActual = 0;
      
      const energySavingsSheet = chartData.detailed_carbon_data.map(item => {
        const period = item.period || item.recorded_at;
        let timeLabel = '';
        
        if (carbonTimeframe === 'daily') {
          timeLabel = moment(period).format('HH:mm');
        } else if (carbonTimeframe === 'monthly') {
          timeLabel = moment(period).format('DD MMM');
        } else if (carbonTimeframe === 'yearly') {
          timeLabel = moment(period).format('MMM YYYY');
        } else if (carbonTimeframe === 'custom') {
          timeLabel = moment(period).format('DD MMM YYYY');
        }
        
        const baseline = parseFloat(item.baseline_power_kwh || 0);
        const actual = parseFloat(item.power_consumption_kwh || item.current_power_kwh || 0);
        cumulativeBaseline += baseline;
        cumulativeActual += actual;
        const saved = cumulativeBaseline - cumulativeActual;
        
        return {
          "Period": timeLabel,
          "Cumulative Baseline (kWh)": cumulativeBaseline.toFixed(3),
          "Cumulative Actual (kWh)": cumulativeActual.toFixed(3),
          "Cumulative Saved (kWh)": saved.toFixed(3),
          "Status": saved >= 0 ? "SAVED" : "EXCEEDED",
        };
      });
      
      const ws = XLSX.utils.json_to_sheet(energySavingsSheet);
      ws["!cols"] = [{ wch: 20 }, { wch: 28 }, { wch: 25 }, { wch: 25 }, { wch: 12 }];
      XLSX.utils.book_append_sheet(wb, ws, "Energy Savings");
    }

    // 4b. Carbon Footprint vs Baseline (Cumulative)
    if (chartData?.detailed_carbon_data && chartData.detailed_carbon_data.length > 0) {
      let cumulativeBaseline = 0;
      let cumulativeActual = 0;
      
      const carbonComparisonSheet = chartData.detailed_carbon_data.map(item => {
        const period = item.period || item.recorded_at;
        let timeLabel = '';
        
        if (carbonTimeframe === 'daily') {
          timeLabel = moment(period).format('HH:mm');
        } else if (carbonTimeframe === 'monthly') {
          timeLabel = moment(period).format('DD MMM');
        } else if (carbonTimeframe === 'yearly') {
          timeLabel = moment(period).format('MMM YYYY');
        } else if (carbonTimeframe === 'custom') {
          timeLabel = moment(period).format('DD MMM YYYY');
        }
        
        const baseline = parseFloat(item.baseline_carbon_kg || 0);
        const actual = parseFloat(item.carbon_emission_kg || item.current_carbon_kg || 0);
        cumulativeBaseline += baseline;
        cumulativeActual += actual;
        const reduced = cumulativeBaseline - cumulativeActual;
        
        return {
          "Period": timeLabel,
          "Cumulative Baseline (kg CO₂)": cumulativeBaseline.toFixed(3),
          "Cumulative Actual (kg CO₂)": cumulativeActual.toFixed(3),
          "Cumulative Reduced (kg CO₂)": reduced.toFixed(3),
          "Status": reduced >= 0 ? "REDUCED" : "EXCEEDED",
        };
      });
      
      const ws = XLSX.utils.json_to_sheet(carbonComparisonSheet);
      ws["!cols"] = [{ wch: 20 }, { wch: 28 }, { wch: 28 }, { wch: 30 }, { wch: 12 }];
      XLSX.utils.book_append_sheet(wb, ws, "Carbon Reduction");
    }

    // 5. Hourly Usage (Daily only)
    if (hourlyData.length > 0 && hourlyData.some(h => h.hasData)) {
      const hourlySheet = hourlyData
        .filter(h => h.hasData)
        .map(h => ({
          "Hour": h.displayHour,
          "Usage (kWh)": parseFloat(h.usage || 0).toFixed(3),
          "Peak Hour": h.usage === hourlySummary.maxDemand ? "YES" : "NO",
        }));
      const ws = XLSX.utils.json_to_sheet(hourlySheet);
      ws["!cols"] = [{ wch: 15 }, { wch: 18 }, { wch: 14 }];
      XLSX.utils.book_append_sheet(wb, ws, "Hourly Usage");
    }

    // 6. Device Distribution
    if (Object.keys(deviceCounts).length > 0) {
      const deviceSheet = Object.entries(deviceCounts).map(([type, count]) => ({
        "Device Type": type.toUpperCase().replace('_', ' '),
        "Count": count,
      }));
      const ws = XLSX.utils.json_to_sheet(deviceSheet);
      ws["!cols"] = [{ wch: 25 }, { wch: 15 }];
      XLSX.utils.book_append_sheet(wb, ws, "Device Distribution");
    }

    // 7. Alerts Overview
    if (alertData) {
      const alertSheet = [
        { "Metric": "Total Alerts", "Value": parseInt(alertData.total_alerts || 0) },
        { "Metric": "Open Alerts", "Value": parseInt(alertData.open_alerts || 0) },
        { "Metric": "Closed Alerts", "Value": parseInt(alertData.closed_alerts || 0) },
        { "Metric": "Acknowledged Alerts", "Value": parseInt(alertData.acknowledged_alerts || 0) },
        { "Metric": "In Progress Alerts", "Value": parseInt(alertData.in_progress_alerts || 0) },
        { "Metric": "Resolved Alerts", "Value": parseInt(alertData.resolved_alerts || 0) },
        { "Metric": "", "Value": "" },
        { "Metric": "PRIORITY BREAKDOWN", "Value": "" },
        { "Metric": "Critical Priority", "Value": parseInt(alertData.critical_priority || 0) },
        { "Metric": "High Priority", "Value": parseInt(alertData.high_priority || 0) },
        { "Metric": "Medium Priority", "Value": parseInt(alertData.medium_priority || 0) },
        { "Metric": "Low Priority", "Value": parseInt(alertData.low_priority || 0) },
        { "Metric": "", "Value": "" },
        { "Metric": "ALERT TYPES", "Value": "" },
        { "Metric": "Power Alerts", "Value": parseInt(alertData.power_alerts || 0) },
        { "Metric": "Spike Alerts", "Value": parseInt(alertData.spike_alerts || 0) },
        { "Metric": "Offline Alerts", "Value": parseInt(alertData.offline_alerts || 0) },
        { "Metric": "Override Alerts", "Value": parseInt(alertData.override_alerts || 0) },
        { "Metric": "", "Value": "" },
        { "Metric": "Avg Resolution Time", "Value": `${parseFloat(alertData.avg_resolution_hours || 0).toFixed(1)} hours` },
      ];
      const ws = XLSX.utils.json_to_sheet(alertSheet);
      ws["!cols"] = [{ wch: 30 }, { wch: 20 }];
      XLSX.utils.book_append_sheet(wb, ws, "Alerts Overview");
    }

      // Save file
      const fileName = `Dashboard_Report_${moment().format("YYYY-MM-DD_HHmm")}.xlsx`;
      XLSX.writeFile(wb, fileName);
      console.log("Excel file generated successfully:", fileName);
    } catch (error) {
      console.error("Error generating Excel:", error);
      alert("Error generating Excel file. Please check console for details.");
    }
  };

  if (loading)
    return <div className="text-white text-center pt-10">Loading...</div>;

  return (
    <div
      className={`component-body ${
        isDarkMode
          ? 'text-white bg-transparent'
          : 'text-black'
      }`}
      style={
        isDarkMode
          ? {}
          : { backgroundColor: '#f0f2f5' } // dull white for light mode section bg
      }
    >
      <h1 className="page-header select-none">{title}</h1>

      {/* Cards */}
      <div className="grid w-full card-container">
        {cards.map((c, i) => (
          <div key={i}>
            <div
              role="button"
              tabIndex={0}
              onClick={() => handleCardClick(c.label)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCardClick(c.label);
              }}
              className={`${isDarkMode ? 'bg-[#0F172B] text-white' : 'bg-white text-black'} card p-5 rounded-lg cursor-pointer`}
            >
              <div className="pl-3">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    borderRadius: "50%",
                  }}
                  className={`${c.bgColor} circle-dimension`}
                >
                  {c.img ? (
                    <img
                      src={c.img}
                      className="w-1/2 h-1/2 object-contain select-none"
                      alt="icon"
                    />
                  ) : (
                    c.Icon && <c.Icon className="w-1/2 h-1/2 object-contain" />
                  )}
                </div>
              </div>
              <div className="pl-3 pt-4 card-label select-none">{c.label}</div>
              <div className="pl-3 pt-3 font-bold card-data select-none">
                {c.data}
              </div>
            </div>
          </div>
        ))}
      </div>

     

      {/* Location View Toggle Tabs */}
      <div className="w-full mt-6">
        <div className={`${isDarkMode ? 'bg-[#0F172B] text-white border-[#1e293b]' : 'bg-white text-black border-gray-200'} rounded-xl border overflow-hidden`}>
          {/* Tab Headers */}
          <div className={`flex border-b ${isDarkMode ? 'border-[#1e293b]' : 'border-gray-200'}`}>
            <button
              onClick={() => setLocationView("map")}
              className={`flex-1 flex items-center justify-center gap-3 px-6 py-4 font-semibold text-base transition-all duration-300 ${
                locationView === "map"
                  ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white border-b-4 border-blue-400"
                  : isDarkMode
                  ? "bg-[#0F172B] text-gray-400 hover:text-white hover:bg-[#1a253f]"
                  : "bg-white text-gray-600 hover:text-black hover:bg-gray-100"
              }`}
            >
              <FaMapMarkedAlt className="text-xl" />
              <span>Location Map View</span>
            </button>
            <button
              onClick={() => setLocationView("list")}
              className={`flex-1 flex items-center justify-center gap-3 px-6 py-4 font-semibold text-base transition-all duration-300 ${
                locationView === "list"
                  ? "bg-gradient-to-r from-blue-600 to-blue-500 text-white border-b-4 border-blue-400"
                  : isDarkMode
                  ? "bg-[#0F172B] text-gray-400 hover:text-white hover:bg-[#1a253f]"
                  : "bg-white text-gray-600 hover:text-black hover:bg-gray-100"
              }`}
            >
              <FaListUl className="text-xl" />
              <span>Location List View</span>
            </button>
          </div>

          {/* Tab Content */}
          <div
            className="p-0"
            style={{ position: "relative", overflow: "hidden" }}
          >
            {locationView === "map" ? (
              <div
                className="w-full"
                style={{ position: "relative", zIndex: 1 }}
              >
                <GoogleMapComponent isDarkMode={isDarkMode} />
              </div>
            ) : (
              <div
                className={`w-full rounded-b-xl ${
                  isDarkMode ? "bg-[#0a0f1c]" : "bg-white"
                }`}
              >
                <Location hideActions={true} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* PDF & Excel Report Buttons */}
      <div className="w-full mt-6 flex justify-end gap-3">
        <DashboardPDFReport
          cards={cards}
          chartData={chartData}
          hourlyData={hourlyData}
          deviceCounts={deviceCounts}
          alertData={alertData}
          timeframe={carbonTimeframe}
          selectedDate={selectedDate}
          customStartDate={customStartDate}
          customEndDate={customEndDate}
        />
        <button
          onClick={exportDashboardToExcel}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg shadow-lg transition-all hover:scale-105 active:scale-100 whitespace-nowrap"
          title="Download Full Report (Excel)"
        >
          <img src="../src/assets/img/alerts/excel.svg" alt="excel" className="w-4 h-4 mr-2" />
      Excel
        </button>
      </div>

      {/* Bar Chart */}
      <div className="w-full mt-6">
        <BarChartComponent
          timeframe={carbonTimeframe}
          setTimeframe={setCarbonTimeframe}
          selectedDate={selectedDate}
          setSelectedDate={setSelectedDate}
          customStartDate={customStartDate}
          setCustomStartDate={setCustomStartDate}
          customEndDate={customEndDate}
          setCustomEndDate={setCustomEndDate}
          isDarkMode={isDarkMode}
        />
      </div>

      {/* Carbon and Energy Charts */}
      <div className="w-full mt-6">
        <div className="grid lg:grid-cols-2 gap-6">
          {chartData ? (
            <>
              <EnergySavingsChart
                data={chartData.detailed_carbon_data || []}
                apiResponse={chartData}
                timeframe={carbonTimeframe}
                selectedDate={selectedDate}
                loading={chartLoading}
                error={null}
                type="energy"
                isDarkMode={isDarkMode}
              />

              <EnergySavingsChart
                data={chartData.detailed_carbon_data || []}
                apiResponse={chartData}
                timeframe={carbonTimeframe}
                selectedDate={selectedDate}
                loading={chartLoading}
                error={null}
                type="carbon"
                isDarkMode={isDarkMode}
              />
            </>
          ) : !chartLoading ? (
            <div className="lg:col-span-2">
              <div className={`${isDarkMode ? 'bg-[#0F172B] text-white border-[#1e293b]' : 'bg-white text-black border-gray-200'} rounded-xl border p-6`}>
                <div className="flex justify-between items-baseline mb-4">
                  <h3 className="text-lg font-semibold">
                    Carbon & Energy Data
                  </h3>
                </div>
                <div className="text-center text-gray-400 py-10">
                  No carbon/energy data available. Try selecting a different date or timeframe.
                </div>
              </div>
            </div>
          ) : (
            <div className="lg:col-span-2">
              <div className={`${isDarkMode ? 'bg-[#0F172B] text-white border-[#1e293b]' : 'bg-white text-black border-gray-200'} rounded-xl border p-6`}>
                <div className="flex justify-between items-baseline mb-4">
                  <h3 className="text-lg font-semibold">
                    Carbon & Energy Data
                  </h3>
                </div>
                <div className="text-center text-gray-400 py-10">
                  Loading carbon/energy data...
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Hourly Usage Chart - Only show for daily timeframe */}
{carbonTimeframe === "daily" && (
  <div className="w-full mt-6">
    <div className={`${isDarkMode ? 'bg-[#0F172B] text-white border-[#1e293b]' : 'bg-white text-black border-gray-200'} rounded-xl border p-6`}>
      <div className="flex justify-between items-baseline mb-4">
        <h3 className="text-lg font-semibold">
          Hourly Energy Consumption (kWh)
        </h3>
        {selectedDate && (
          <span className="text-sm text-gray-400">
            {moment(selectedDate).format("DD MMM YYYY")}
          </span>
        )}
      </div>

      {hourlyData.length > 0 && hourlyData.some(h => h.hasData) ? (
        <>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={hourlyData}
                margin={{ top: 10, right: 10, left: 10, bottom: 40 }}
              >
                <CartesianGrid 
                  stroke={isDarkMode ? "#334155" : "#e5e7eb"} 
                  strokeDasharray="3 3" 
                />
                <XAxis dataKey="displayHour" {...getXAxisProps('daily', isDarkMode)} tickFormatter={getTickFormatter('daily')} />
                <YAxis {...getYAxisProps(isDarkMode, 'kWh')} />
                <Tooltip {...getTooltipProps(isDarkMode, 'daily', 'kWh')} />
                <Bar 
                  dataKey="usage" 
                  fill="#f97316" 
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* CONCISE HOURLY SUMMARY CARDS */}
          <div className="-mt-10 space-y-3">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
              {[
                { 
                  label: 'Max Demand', 
                  value: `${hourlySummary.maxDemand.toFixed(3)} kWh`, 
                  color: '#FB923C',
                  subLabel: `at ${hourlySummary.maxDemandHour}`
                },
                { 
                  label: 'Active Hours', 
                  value: `${hourlySummary.active.toFixed(3)} kWh`, 
                  color: '#10B981',
                  subLabel: '8AM - 8PM'
                },
                { 
                  label: 'Inactive Hours', 
                  value: `${hourlySummary.inactive.toFixed(3)} kWh`, 
                  color: '#9CA3AF',
                  subLabel: '8PM - 8AM'
                },
              ].map((item, idx) => (
                <div 
                  key={idx} 
                  className="rounded-lg p-4 text-center border" 
                  style={{ 
                    borderColor: item.color, 
                    background: isDarkMode ? cardGradientDark : cardGradientLight, 
                    minHeight: 90 
                  }}
                >
                  <div className="text-sm mb-2" style={{ color: cardLabelColor }}>
                    {item.label}
                  </div>
                  <div className="font-semibold text-base" style={{ color: cardValueColor }}>
                    {item.value}
                  </div>
                  {item.subLabel && (
                    <div className="text-xs text-gray-400 mt-2">{item.subLabel}</div>
                  )}
                </div>
              ))}
              
              {/* Peak Window Card with Range Display */}
              <div 
                className="rounded-lg p-4 text-center border flex flex-col justify-center" 
                style={{ 
                  borderColor: '#60A5FA', 
                  background: isDarkMode ? cardGradientDark : cardGradientLight, 
                  minHeight: 90 
                }}
              >
                <div className="text-xs truncate mb-2" style={{ color: cardLabelColor }}>
                  Peak Window
                </div>
                <div
                  className="font-semibold"
                  style={{
                    fontSize: '0.9rem',
                    lineHeight: 1.2,
                    whiteSpace: 'normal',
                    overflowWrap: 'anywhere',
                    color: cardValueColor,
                  }}
                >
                  {hourlySummary.peakWindowDisplay}
                </div>
                {hourlySummary.peakWindows.length > 0 && (
                  <div className="text-xs text-gray-400 mt-1">
                    {hourlySummary.peak.toFixed(3)} kWh peak
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="text-center text-gray-400 py-10">
          No hourly data available for this date
        </div>
      )}
    </div>
  </div>
)}

      {/* Bottom Section: Device Distribution and Alerts */}
      <div className="w-full mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Device Distribution Container */}
        <div className="lg:col-span-1">
          <div className={`${isDarkMode ? 'bg-[#0F172B] text-white border-[#1e293b]' : 'bg-white text-black border-gray-200'} rounded-xl border p-6 h-full`}>
            <div className="flex justify-between items-baseline mb-4">
              <h3 className="text-lg font-semibold">
                Devices Distribution
              </h3>
            </div>
            
            {/* DEVICE SUMMARY CARDS - Matching alerts UI */}
            {Object.keys(deviceCounts).length === 0 || Object.values(deviceCounts).reduce((a, b) => a + b, 0) === 0 ? (
              <div className="text-gray-400 text-center py-10">
                No device data available
              </div>
            ) : (
              <>
                {/* Device Summary Cards */}
                <div className="mb-6 space-y-3">
                  {/* Total Devices Row */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
                    {[
                      { 
                        label: 'Total Devices', 
                        value: Object.values(deviceCounts).reduce((a, b) => a + b, 0).toLocaleString(), 
                        color: '#3B82F6',
                        onClick: handleDeviceCardClick
                      },
                      { 
                        label: 'Device Types', 
                        value: Object.keys(deviceCounts).filter(key => deviceCounts[key] > 0).length, 
                        color: '#8B5CF6',
                        onClick: handleDeviceCardClick
                      },
                    ].map((item, idx) => (
                      <div 
                        key={idx}
                        onClick={item.onClick}
                        className="rounded-lg p-4 text-center border cursor-pointer transform transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md hover:opacity-95" 
                        style={{ 
                          borderColor: item.color, 
                          background: isDarkMode ? cardGradientDark : cardGradientLight, 
                          minHeight: 90 
                        }}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") item.onClick();
                        }}
                      >
                        <div className="text-sm mb-2" style={{ color: cardLabelColor }}>
                          {item.label}
                        </div>
                        <div className="font-semibold text-lg" style={{ color: cardValueColor }}>
                          {item.value}
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {/* Device Count Cards - 4 cards for top device types */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                    {deviceChartData.slice(0, 4).map((device, idx) => (
                      <div 
                        key={idx}
                        onClick={handleDeviceCardClick}
                        className="rounded-lg p-3 text-center border cursor-pointer transform transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md hover:opacity-95" 
                        style={{ 
                          borderColor: colors[idx % colors.length], 
                          background: isDarkMode ? cardGradientDark : cardGradientLight, 
                          minHeight: 80 
                        }}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleDeviceCardClick();
                        }}
                      >
                        <div className="text-xs" style={{ color: colors[idx % colors.length] }}>
                          {device.name}
                        </div>
                        <div className="font-semibold text-base" style={{ color: cardValueColor }}>
                          {device.value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Donut Chart - Smaller */}
                <div style={{ height: 300, marginTop: '20px' }}>
                  <ReactEcharts
                    option={deviceChartOption}
                    style={{ height: "100%", width: "100%" }}
                  />
                </div>
              </>
            )}
          </div>
        </div>

        {/* ALERTS CONTAINER */}
        <div className="lg:col-span-2">
          <div className={`${isDarkMode ? 'bg-[#0F172B] text-white border-[#1e293b]' : 'bg-white text-black border-gray-200'} rounded-xl border p-6 h-full`}>
            <div className="flex justify-between items-baseline mb-4">
              <h3 className="text-lg font-semibold">
                Alerts Overview
              </h3>
              <span className="text-sm text-gray-400">
                {moment().format("DD MMM YYYY")}
              </span>
            </div>
            
            {!alertData || (cards.find(c => c.label === "No. of Devices")?.data === "0") ? (
              <div className="text-gray-400 text-center py-10">
                {cards.find(c => c.label === "No. of Devices")?.data === "0" 
                  ? "No devices available. Alerts will appear when devices are added."
                  : "No alert data available"}
              </div>
            ) : (
              <>
                {/* Alert Summary Cards */}
                <div className="mb-6 space-y-3">
                  {/* First Row: 4 cards */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                    {[
                      { 
                        label: 'Total Alerts', 
                        value: parseInt(alertData.total_alerts).toLocaleString(), 
                        color: '#EF4444',
                        onClick: handleAlertChartClick
                      },
                      { 
                        label: 'Open Alerts', 
                        value: parseInt(alertData.open_alerts).toLocaleString(), 
                        color: '#F59E0B',
                        onClick: handleAlertChartClick
                      },
                      { 
                        label: 'Closed Alerts', 
                        value: parseInt(alertData.closed_alerts).toLocaleString(), 
                        color: '#10B981',
                        onClick: handleAlertChartClick
                      },
                      { 
                        label: 'Avg Resolution', 
                        value: `${parseFloat(alertData.avg_resolution_hours).toFixed(1)}h`, 
                        color: '#3B82F6',
                        onClick: handleAlertChartClick
                      },
                    ].map((item, idx) => (
                      <div 
                        key={idx}
                        onClick={item.onClick}
                        className="rounded-lg p-4 text-center border cursor-pointer transform transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md hover:opacity-95" 
                        style={{ 
                          borderColor: item.color, 
                          background: isDarkMode ? cardGradientDark : cardGradientLight, 
                          minHeight: 90 
                        }}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") item.onClick();
                        }}
                      >
                        <div className="text-sm mb-2" style={{ color: cardLabelColor }}>
                          {item.label}
                        </div>
                        <div className="font-semibold text-lg" style={{ color: cardValueColor }}>
                          {item.value}
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  {/* Second Row: Priority Distribution - 4 cards */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
                    {[
                      { 
                        label: 'Critical', 
                        value: parseInt(alertData.critical_priority).toLocaleString(), 
                        color: '#DC2626',
                        textColor: '#FCA5A5'
                      },
                      { 
                        label: 'High', 
                        value: parseInt(alertData.high_priority).toLocaleString(), 
                        color: '#EA580C',
                        textColor: '#FDBA74'
                      },
                      { 
                        label: 'Medium', 
                        value: parseInt(alertData.medium_priority).toLocaleString(), 
                        color: '#D97706',
                        textColor: '#FCD34D'
                      },
                      { 
                        label: 'Low', 
                        value: parseInt(alertData.low_priority).toLocaleString(), 
                        color: '#2563EB',
                        textColor: '#93C5FD'
                      },
                    ].map((item, idx) => (
                      <div 
                        key={idx}
                        className="rounded-lg p-3 text-center border" 
                        style={{ 
                          borderColor: item.color, 
                          background: isDarkMode ? cardGradientDark : cardGradientLight, 
                          minHeight: 80 
                        }}
                      >
                        <div className="text-xs" style={{ color: item.textColor }}>
                          {item.label}
                        </div>
                        <div className="font-semibold text-base" style={{ color: cardValueColor }}>
                          {item.value}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Charts Container */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Alert Type Distribution */}
                  <div>
                    <h3 className={`text-lg font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-3`}>
                      Alert Types
                    </h3>
                    <div
                      onClick={handleAlertChartClick}
                      className="cursor-pointer hover:opacity-80 transition-opacity"
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleAlertChartClick();
                      }}
                      style={{ height: 250 }}
                    >
                      <ReactEcharts
                        option={{
                          backgroundColor: bgPrimary,
                          tooltip: {
                            trigger: 'item',
                            formatter: '{b}: {c} ({d}%)',
                            backgroundColor: bgPrimary,
                            borderWidth: 0,
                            borderRadius: 6,
                            textStyle: { color: tooltipTextColor },
                            fontSize: 12,
                            fontWeight: 700,
                          },
                          legend: {
                            orient: 'vertical',
                            right: 10,
                            top: 'center',
                            textStyle: { color: legendTextColor, fontSize: 12 },
                          },
                          series: [
                            {
                              type: 'pie',
                              radius: ['50%', '75%'],
                              center: ['35%', '50%'],
                              avoidLabelOverlap: false,
                              itemStyle: {
                                borderRadius: 8,
                                borderColor: bgPrimary,
                                borderWidth: 2,
                              },
                              label: { show: false },
                              emphasis: { scale: false },
                              data: [
                                {
                                  name: 'Power Alerts',
                                  value: parseInt(alertData.power_alerts) || 0,
                                  itemStyle: { color: '#ef4444' }
                                },
                                {
                                  name: 'Spike Alerts',
                                  value: parseInt(alertData.spike_alerts) || 0,
                                  itemStyle: { color: '#f59e0b' }
                                },
                                {
                                  name: 'Offline Alerts',
                                  value: parseInt(alertData.offline_alerts) || 0,
                                  itemStyle: { color: '#6366f1' }
                                },
                                {
                                  name: 'Override Alerts',
                                  value: parseInt(alertData.override_alerts) || 0,
                                  itemStyle: { color: '#ec4899' }
                                }
                              ].filter(item => item.value > 0)
                            }
                          ]
                        }}
                        style={{ height: '100%', width: '100%' }}
                      />
                    </div>
                  </div>

                  {/* Alert Status Distribution */}
                  <div>
                    <h3 className={`text-lg font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'} mb-3`}>
                      Alert Status
                    </h3>
                    <div
                      onClick={handleAlertChartClick}
                      className="cursor-pointer hover:opacity-80 transition-opacity"
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleAlertChartClick();
                      }}
                      style={{ height: 250 }}
                    >
                      <ReactEcharts
                        option={{
                          backgroundColor: bgPrimary,
                          tooltip: {
                            trigger: 'item',
                            formatter: '{b}: {c} ({d}%)',
                            backgroundColor: bgPrimary,
                            borderWidth: 0,
                            borderRadius: 6,
                            textStyle: { color: tooltipTextColor },
                            fontSize: 12,
                            fontWeight: 700,
                          },
                          legend: {
                            orient: 'vertical',
                            right: 10,
                            top: 'center',
                            textStyle: { color: legendTextColor, fontSize: 12 },
                          },
                          series: [
                            {
                              type: 'pie',
                              radius: ['50%', '75%'],
                              center: ['35%', '50%'],
                              avoidLabelOverlap: false,
                              itemStyle: {
                                borderRadius: 8,
                                borderColor: bgPrimary,
                                borderWidth: 2,
                              },
                              label: { show: false },
                              emphasis: { scale: false },
                              data: [
                                {
                                  name: 'Open',
                                  value: parseInt(alertData.open_alerts) || 0,
                                  itemStyle: { color: '#f97316' }
                                },
                                {
                                  name: 'Acknowledged',
                                  value: parseInt(alertData.acknowledged_alerts) || 0,
                                  itemStyle: { color: '#3b82f6' }
                                },
                                {
                                  name: 'In Progress',
                                  value: parseInt(alertData.in_progress_alerts) || 0,
                                  itemStyle: { color: '#8b5cf6' }
                                },
                                {
                                  name: 'Resolved',
                                  value: parseInt(alertData.resolved_alerts) || 0,
                                  itemStyle: { color: '#10b981' }
                                },
                                {
                                  name: 'Closed',
                                  value: parseInt(alertData.closed_alerts) || 0,
                                  itemStyle: { color: '#22c55e' }
                                }
                              ].filter(item => item.value > 0)
                            }
                          ]
                        }}
                        style={{ height: '100%', width: '100%' }}
                      />
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;