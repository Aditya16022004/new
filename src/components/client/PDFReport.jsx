import React, { useRef } from 'react';
import moment from 'moment';
import {
  FileText, TrendingUp, Zap, Leaf, Activity, Target,
  Building, BarChart3, PieChart, LineChart
} from 'lucide-react';
import {
  LineChart as RechartsLine, Line, BarChart, Bar,
  AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart as RechartsPie, Pie as PieSlice, Cell
} from 'recharts';

const safeNumber = (value, fallback = 0) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

const formatFixed = (value, decimals = 2) => {
  const n = safeNumber(value, NaN);
  return Number.isFinite(n) ? n.toFixed(decimals) : '-';
};

const PDFReport = ({
  locationData = {},
  powerConsumptionData = [],
  hourlyUsageData = [],
  energySavedData = [],
  carbonFootprintData = [],
  energySavedResponse = {},
  carbonFootprintResponse = {},
  timeframe,
  selectedDate,
  selectedMonth,
  selectedYear,
  customStartDate,
  customEndDate,
  disabled = false,
  selectedLines = {},
}) => {
  const reportRef = useRef(null);
  const [isGenerating, setIsGenerating] = React.useState(false);

  // Suppress Recharts defaultProps warnings (library issue, will be fixed in future Recharts version)
  React.useEffect(() => {
    const originalError = console.error;
    console.error = (...args) => {
      if (
        typeof args[0] === 'string' &&
        (args[0].includes('Support for defaultProps') && 
         (args[0].includes('XAxis') || args[0].includes('YAxis')))
      ) {
        return;
      }
      originalError(...args);
    };
    return () => {
      console.error = originalError;
    };
  }, []);

  const getDateRangeTitle = () => {
    switch (timeframe) {
      case 'daily':
        return selectedDate ? moment(selectedDate).format('DD MMM YYYY') : moment().format('DD MMM YYYY');
      case 'monthly':
        return selectedMonth ? moment(selectedMonth).format('MMM YYYY') : moment().format('MMM YYYY');
      case 'yearly':
        return selectedYear || moment().format('YYYY');
      case 'custom':
        return customStartDate && customEndDate 
          ? `${moment(customStartDate).format('DD MMM YYYY')} to ${moment(customEndDate).format('DD MMM YYYY')}`
          : moment().format('DD MMM YYYY');
      default:
        return moment().format('DD MMM YYYY');
    }
  };

  const calculateMetrics = () => {
    // Get all categories first
    const allCategories = new Set();
    const excluded = ['period', 'total_consumption', 'date', 'month', 'label', 'total_power_consumption'];
    powerConsumptionData.forEach((item) => {
      Object.keys(item || {}).forEach((k) => {
        if (!excluded.includes(k) && !k.includes('_id') && !k.includes('status')) allCategories.add(k);
      });
    });
    
    // Filter categories based on selectedLines
    const selectedCategories = Array.from(allCategories).filter(cat => 
      selectedLines.hasOwnProperty(cat) ? selectedLines[cat] : true
    );
    
    // Calculate total from selected devices only
    const totalPowerConsumption = (Array.isArray(powerConsumptionData) ? powerConsumptionData : [])
      .reduce((sum, item) => {
        let itemTotal = 0;
        selectedCategories.forEach(cat => {
          itemTotal += safeNumber(item[cat], 0);
        });
        return sum + itemTotal;
      }, 0);

    const hourlyArray = Array.isArray(hourlyUsageData) ? hourlyUsageData : (hourlyUsageData?.data || []);
    const totalHourlyConsumption = hourlyArray.reduce((s, it) => s + safeNumber(it.usage ?? it.total_consumption, 0), 0);
    const peakConsumption = hourlyArray.length > 0 
      ? Math.max(...hourlyArray.map(item => safeNumber(item.usage ?? item.total_consumption, 0))) 
      : 0;

    const peakHour = hourlyUsageData?.peak_hour || null;
    const peakWindows = hourlyUsageData?.peak_windows || [];

    let hourlyActiveUsage = safeNumber(hourlyUsageData?.active_hours_consumption, 0);
    let hourlyInactiveUsage = safeNumber(hourlyUsageData?.inactive_hours_consumption, 0);
    
    if (hourlyActiveUsage === 0 && totalHourlyConsumption > 0) {
      hourlyActiveUsage = totalHourlyConsumption * 0.73;
      hourlyInactiveUsage = totalHourlyConsumption - hourlyActiveUsage;
    }

    // Use energySavedResponse prop directly
    const totalActualConsumption = safeNumber(energySavedResponse?.total_actual_consumption, 0);
    const totalBaselineConsumption = safeNumber(energySavedResponse?.total_baseline_wh, 0);
    const totalEnergySaved = safeNumber(energySavedResponse?.total_energy_saved, 0);
    
    let energyActiveUsage = safeNumber(energySavedResponse?.active_hours_consumption, 0);
    let energyInactiveUsage = safeNumber(energySavedResponse?.inactive_hours_consumption, 0);
    
    if (energyActiveUsage === 0 && totalActualConsumption > 0) {
      energyActiveUsage = totalActualConsumption * 0.73;
      energyInactiveUsage = totalActualConsumption - energyActiveUsage;
    }

    // Use carbonFootprintResponse prop directly
    const totalCarbonBaseline = safeNumber(carbonFootprintResponse?.baseline?.total_carbon_kg, 0);
    const totalCarbonSaved = safeNumber(carbonFootprintResponse?.savings?.carbon_saved_kg, 0);
    const totalCarbonActual = safeNumber(carbonFootprintResponse?.actual?.total_carbon_kg, 0);
    
    let carbonActiveUsage = safeNumber(carbonFootprintResponse?.active_hours_carbon, 0);
    let carbonInactiveUsage = safeNumber(carbonFootprintResponse?.inactive_hours_carbon, 0);
    
    if (carbonActiveUsage === 0 && totalCarbonActual > 0) {
      carbonActiveUsage = totalCarbonActual * 0.73;
      carbonInactiveUsage = totalCarbonActual - carbonActiveUsage;
    }

    return {
      totalPowerConsumption,
      totalHourlyConsumption,
      peakConsumption,
      peakHour,
      peakWindows,
      hourlyActiveUsage,
      hourlyInactiveUsage,
      totalActualConsumption,
      totalBaselineConsumption,
      totalEnergySaved,
      energyActiveUsage,
      energyInactiveUsage,
      totalCarbonBaseline,
      totalCarbonSaved,
      totalCarbonActual,
      carbonActiveUsage,
      carbonInactiveUsage,
      deviceCategories: selectedCategories
    };
  };

  const generatePDF = async () => {
  setIsGenerating(true);
  try {
    const element = reportRef.current;
    if (!element) {
      alert('Report element not found');
      setIsGenerating(false);
      return;
    }

    const html2canvas = (await import('html2canvas')).default;
    const jsPDF = (await import('jspdf')).default;

    // Capture the report
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
      width: element.scrollWidth,
      height: element.scrollHeight,
    });

    const imgData = canvas.toDataURL('image/png');

    // A4 dimensions in mm
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = pdf.internal.pageSize.getHeight();

    // Calculate scale to fit content into ONE A4 page (with margins)
    const imgWidth = canvas.width;
    const imgHeight = canvas.height;
    const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
    const scaledWidth = imgWidth * ratio;
    const scaledHeight = imgHeight * ratio;

    // Center the image on the page if needed
    const x = (pdfWidth - scaledWidth) / 2;
    const y = (pdfHeight - scaledHeight) / 2;

    // Add image scaled to fit exactly one page
    pdf.addImage(
      imgData,
      'PNG',
      x,
      y,
      scaledWidth,
      scaledHeight,
      undefined,
      'FAST'
    );

    // Only one page — no looping!
    const locationName = (locationData?.loc_name || 'Location').replace(/\s+/g, '_');
    const dateStr = getDateRangeTitle().replace(/[^a-zA-Z0-9]/g, '_');
    pdf.save(`${locationName}_Energy_Report_${dateStr}.pdf`);
  } catch (error) {
    console.error('Error generating PDF:', error);
    alert('Error generating PDF report. Please try again.');
  } finally {
    setIsGenerating(false);
  }
};

  const metrics = calculateMetrics();

  const powerChartData = powerConsumptionData.map((item, i) => {
    // Calculate consumption from selected devices only
    const selectedTotal = metrics.deviceCategories.reduce((sum, cat) => {
      return sum + safeNumber(item[cat], 0);
    }, 0);
    
    return {
      time: item.period ? moment(item.period).format('HH:mm') : `T${i+1}`,
      consumption: selectedTotal, // Use selected total instead of raw total_consumption
      ...metrics.deviceCategories.reduce((acc, cat) => {
        acc[cat] = safeNumber(item[cat], 0);
        return acc;
      }, {})
    };
  });

  const hourlyChartData = (Array.isArray(hourlyUsageData) ? hourlyUsageData : (hourlyUsageData?.data || []))
    .map(item => ({
      hour: item.hour || moment(item.period).format('HH') || '',
      usage: safeNumber(item.usage ?? item.total_consumption, 0)
    }));

  const deviceData = metrics.deviceCategories.slice(0, 5).map((cat, i) => ({
    name: cat.replace(/_/g, ' ').toUpperCase().substring(0, 20),
    value: powerConsumptionData.reduce((sum, item) => sum + safeNumber(item[cat], 0), 0),
    color: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'][i % 5]
  })).filter(item => item.value > 0);

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6'];

  return (
    <>
     {/* PDF button – completely hidden when disabled */}
{!disabled && (
  <button
    onClick={generatePDF}
    disabled={isGenerating}                  
    className={`
      inline-flex items-center gap-1 px-2 py-1 rounded-lg font-bold transition-all
      ${isGenerating
        ? 'bg-gray-300 text-gray-600 cursor-wait'
        : 'bg-gradient-to-r from-pink-600 to-pink-700 text-white shadow-lg hover:shadow-xl hover:scale-105 active:scale-95'
      }
    `}
  >
    {isGenerating ? (
      <>
        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
        <span>Generating...</span>
      </>
    ) : (
      <>
        <FileText className="w-5 h-5" />
        <span>PDF</span>
      </>
    )}
  </button>
)}

      <div ref={reportRef} className="fixed -top-[10000px] left-0 bg-white text-gray-900"
        style={{ width: '210mm', padding: '12mm', fontSize: '9.5px', lineHeight: '1.3', fontFamily: "'Segoe UI', sans-serif" }}>
        
        {/* HEADER */}
        <div className="text-center mb-5 pb-3 border-b-2 border-blue-600">
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-800 rounded-lg flex items-center justify-center">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-extrabold text-gray-900">ENERGY ANALYTICS REPORT</h1>
          </div>
          <h2 className="text-base font-bold text-gray-700">{locationData?.loc_name || 'LOCATION REPORT'}</h2>
          <p className="text-sm font-semibold text-gray-600">{getDateRangeTitle()}</p>
          <p className="text-xs text-gray-500">Generated: {moment().format('DD MMM YYYY, HH:mm')}</p>
        </div>

        {/* LOCATION INFO */}
        <div className="mb-4">
          <h3 className="text-xs font-bold text-gray-900 mb-2 flex items-center gap-2 pb-1 border-b border-gray-300">
            <Building className="w-3 h-3" /> LOCATION DETAILS
          </h3>
          <div className="bg-gray-50 rounded p-2 border border-gray-200">
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div><span className="font-bold text-gray-600">Name:</span> {locationData?.loc_name || 'N/A'}</div>
              <div><span className="font-bold text-gray-600">Branch:</span> {locationData?.branch_code || 'N/A'}</div>
              <div><span className="font-bold text-gray-600">Region:</span> {locationData?.region_name || 'N/A'}</div>
              <div><span className="font-bold text-gray-600">City:</span> {locationData?.city_name || 'N/A'}</div>
              <div><span className="font-bold text-gray-600">State:</span> {locationData?.state_name || 'N/A'}</div>
              <div><span className="font-bold text-gray-600">Period:</span> {timeframe}</div>
            </div>
          </div>
        </div>

        {/* POWER CONSUMPTION */}
        <div className="mb-4">
          <h3 className="text-xs font-bold mb-2 flex items-center gap-1 pb-1 border-b border-gray-300">
            <LineChart className="w-3 h-3 text-blue-600" /> POWER CONSUMPTION
          </h3>
          <div className="bg-white rounded border border-gray-200 p-2">
            <div style={{ width: '100%', height: '130px' }}>
              <ResponsiveContainer>
                <RechartsLine data={powerChartData}>
                  <CartesianGrid strokeDasharray="2 2" stroke="#e5e7eb" />
                  <XAxis dataKey="time" tick={{ fontSize: 7 }} stroke="#6b7280" interval="preserveStartEnd" />
                  <YAxis tick={{ fontSize: 7 }} stroke="#6b7280" />
                  <Tooltip contentStyle={{ fontSize: '8px' }} formatter={(v) => `${formatFixed(v, 2)} kWh`} />
                  <Line type="monotone" dataKey="consumption" stroke="#8b5cf6" strokeWidth={2.5} dot={false} />
                  {metrics.deviceCategories.slice(0, 6).map((cat, i) => (
                    <Line key={cat} type="monotone" dataKey={cat} stroke={COLORS[i]} strokeWidth={1.5} dot={false} />
                  ))}
                </RechartsLine>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 pt-2 border-t border-gray-200 flex flex-wrap gap-2 text-xs">
              <span className="font-bold">Total (Selected): {formatFixed(metrics.totalPowerConsumption, 2)} kWh</span>
              {metrics.deviceCategories.map((cat, i) => {
                const categoryTotal = Math.abs(powerConsumptionData.reduce((s, d) => s + (Number(d[cat]) || 0), 0));
                return (
                  <span key={cat}>
                    <span className="inline-block w-2 h-2 rounded-full mr-1" style={{ backgroundColor: COLORS[i % COLORS.length] }}></span>
                    {cat}: {formatFixed(categoryTotal, 2)} kWh
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        {/* THREE CHARTS ROW */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          {/* Energy Saved */}
          <div className="bg-white rounded border border-gray-200 p-3">
            <h4 className="text-xs font-bold mb-2 flex items-center gap-1">
              <Leaf className="w-3 h-3 text-emerald-600" /> ENERGY SAVED vs BASELINE
            </h4>
            <div style={{ height: '120px' }}>
              <ResponsiveContainer>
                <RechartsLine data={[
                  { x: 'Start', baseline: metrics.totalBaselineConsumption, actual: 0 },
                  { x: 'End', baseline: metrics.totalBaselineConsumption, actual: metrics.totalActualConsumption }
                ]}>
                  <CartesianGrid strokeDasharray="2 2" stroke="#e5e7eb" />
                  <XAxis dataKey="x" tick={{ fontSize: 8 }} />
                  <YAxis tick={{ fontSize: 8 }} />
                  <Tooltip contentStyle={{ fontSize: '8px' }} formatter={(v) => `${formatFixed(v, 2)} kWh`} />
                  <Line type="linear" dataKey="baseline" stroke="#60A5FA" strokeWidth={2} strokeDasharray="3 3" dot={false} />
                  <Line type="monotone" dataKey="actual" stroke="#10B981" strokeWidth={2} />
                </RechartsLine>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 space-y-1.5">
              <div className="grid grid-cols-3 gap-1.5 text-center">
                <div className="bg-orange-100 rounded p-2 border border-orange-200">
                  <div className="font-bold text-orange-700 text-sm">{formatFixed(metrics.totalActualConsumption, 1)}</div>
                  <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Consumption</div>
                </div>
                <div className="bg-blue-100 rounded p-2 border border-blue-200">
                  <div className="font-bold text-blue-700 text-sm">{formatFixed(metrics.totalBaselineConsumption, 1)}</div>
                  <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Baseline</div>
                </div>
                <div className="bg-emerald-100 rounded p-2 border border-emerald-200">
                  <div className="font-bold text-emerald-700 text-sm">{formatFixed(metrics.totalEnergySaved, 1)}</div>
                  <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Saved</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-center">
                <div className="bg-green-100 rounded p-2 border border-green-200">
                  <div className="font-bold text-green-700 text-sm">{formatFixed(metrics.energyActiveUsage, 1)}</div>
                  <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Active</div>
                </div>
                <div className="bg-gray-100 rounded p-2 border border-gray-300">
                  <div className="font-bold text-gray-700 text-sm">{formatFixed(metrics.energyInactiveUsage, 1)}</div>
                  <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Inactive</div>
                </div>
              </div>
            </div>
          </div>

          {/* Carbon Footprint */}
          <div className="bg-white rounded border border-gray-200 p-3">
            <h4 className="text-xs font-bold mb-2 flex items-center gap-1">
              <Activity className="w-3 h-3 text-purple-600" /> CARBON FOOTPRINT vs BASELINE
            </h4>
            <div style={{ height: '120px' }}>
              <ResponsiveContainer>
                <RechartsLine data={[
                  { x: 'Start', baseline: metrics.totalCarbonBaseline, actual: 0 },
                  { x: 'End', baseline: metrics.totalCarbonBaseline, actual: metrics.totalCarbonActual }
                ]}>
                  <CartesianGrid strokeDasharray="2 2" stroke="#e5e7eb" />
                  <XAxis dataKey="x" tick={{ fontSize: 8 }} />
                  <YAxis tick={{ fontSize: 8 }} />
                  <Tooltip contentStyle={{ fontSize: '8px' }} formatter={(v) => `${formatFixed(v, 3)} kg`} />
                  <Line type="linear" dataKey="baseline" stroke="#60A5FA" strokeWidth={2} strokeDasharray="3 3" dot={false} />
                  <Line type="monotone" dataKey="actual" stroke="#10B981" strokeWidth={2} />
                </RechartsLine>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 space-y-1.5">
              <div className="grid grid-cols-3 gap-1.5 text-center">
                <div className="bg-orange-100 rounded p-2 border border-orange-200">
                  <div className="font-bold text-orange-700 text-sm">{formatFixed(metrics.totalCarbonActual, 2)}</div>
                  <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Consumption</div>
                </div>
                <div className="bg-blue-100 rounded p-2 border border-blue-200">
                  <div className="font-bold text-blue-700 text-sm">{formatFixed(metrics.totalCarbonBaseline, 2)}</div>
                  <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Baseline</div>
                </div>
                <div className="bg-emerald-100 rounded p-2 border border-emerald-200">
                  <div className="font-bold text-emerald-700 text-sm">{formatFixed(metrics.totalCarbonSaved, 2)}</div>
                  <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Saved</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-center">
                <div className="bg-green-100 rounded p-2 border border-green-200">
                  <div className="font-bold text-green-700 text-sm">{formatFixed(metrics.carbonActiveUsage, 2)}</div>
                  <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Active</div>
                </div>
                <div className="bg-gray-100 rounded p-2 border border-gray-300">
                  <div className="font-bold text-gray-700 text-sm">{formatFixed(metrics.carbonInactiveUsage, 2)}</div>
                  <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Inactive</div>
                </div>
              </div>
            </div>
          </div>

          {/* Hourly Usage */}
          {hourlyChartData.length > 0 && (
            <div className="bg-white rounded border border-gray-200 p-3">
              <h4 className="text-xs font-bold mb-2 flex items-center gap-1">
                <BarChart3 className="w-3 h-3 text-amber-600" /> HOURLY USAGE
              </h4>
              <div style={{ height: '120px' }}>
                <ResponsiveContainer>
                  <BarChart data={hourlyChartData}>
                    <CartesianGrid strokeDasharray="2 2" stroke="#e5e7eb" />
                    <XAxis dataKey="hour" tick={{ fontSize: 8 }} interval="preserveStartEnd" />
                    <YAxis tick={{ fontSize: 8 }} />
                    <Tooltip contentStyle={{ fontSize: '8px' }} formatter={(v) => `${formatFixed(v, 2)} kWh`} />
                    <Bar dataKey="usage" fill="#F59E0B" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 space-y-1.5">
                <div className="grid grid-cols-2 gap-1.5 text-center">
                  <div className="bg-blue-100 rounded p-2 border border-blue-200">
                    <div className="font-bold text-blue-700 text-sm">{formatFixed(metrics.peakConsumption, 1)}</div>
                    <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Max Demand</div>
                  </div>
                  <div className="bg-orange-100 rounded p-2 border border-orange-200">
                    <div className="font-bold text-orange-700" style={{ fontSize: '10px' }}>{metrics.peakWindows.length ? metrics.peakWindows[0].window : 'N/A'}</div>
                    <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Peak Window</div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-center">
                  <div className="bg-green-100 rounded p-2 border border-green-200">
                    <div className="font-bold text-green-700 text-sm">{formatFixed(metrics.hourlyActiveUsage, 1)}</div>
                    <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Active</div>
                  </div>
                  <div className="bg-gray-100 rounded p-2 border border-gray-300">
                    <div className="font-bold text-gray-700 text-sm">{formatFixed(metrics.hourlyInactiveUsage, 1)}</div>
                    <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Inactive</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* DEVICE DISTRIBUTION & SUMMARY */}
        {deviceData.length > 0 && (
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div className="bg-white rounded border border-gray-200 p-3">
              <h4 className="text-xs font-bold mb-3 flex items-center gap-1">
                <PieChart className="w-4 h-3 text-purple-600" /> DEVICE DISTRIBUTION
              </h4>
              <div style={{ height: '180px' }}>
                <ResponsiveContainer>
                  <RechartsPie>
                    <PieSlice data={deviceData} cx="50%" cy="50%" innerRadius={35} outerRadius={65} dataKey="value"
                      label={(e) => `${e.name.substring(0, 12)}: ${formatFixed(e.value, 1)}`}
                      labelLine={{ stroke: '#666', strokeWidth: 1 }}>
                      {deviceData.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </PieSlice>
                    <Tooltip contentStyle={{ fontSize: '5px' }} formatter={(v) => `${formatFixed(v, 1)} kWh`} />
                  </RechartsPie>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="bg-gradient-to-br from-gray-50 to-blue-50 rounded border border-gray-200 p-3">
              <h4 className="text-xs font-bold mb-3">PERFORMANCE SUMMARY</h4>
              <div className="space-y-3 text-xs">
                <div className="flex justify-between pb-2 border-b border-gray-300">
                  <span className="font-bold text-gray-700">Total Consumption (Selected)</span>
                  <span className="font-bold text-gray-900">{formatFixed(metrics.totalPowerConsumption, 2)} kWh</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-gray-300">
                  <span className="font-bold text-gray-700">Peak Demand</span>
                  <span className="font-bold text-gray-900">{formatFixed(metrics.peakConsumption, 2)} kWh</span>
                </div>
                <div className="flex justify-between pb-2 border-b border-gray-300">
                  <span className="font-bold text-gray-700">Energy Saved</span>
                  <span className="font-bold text-emerald-600">{formatFixed(metrics.totalEnergySaved, 2)} kWh</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-bold text-gray-700">Carbon Reduced</span>
                  <span className="font-bold text-purple-600">{formatFixed(metrics.totalCarbonSaved, 3)} kg CO₂</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default PDFReport;