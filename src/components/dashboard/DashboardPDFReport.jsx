import React, { useRef } from 'react';
import moment from 'moment';
import {
  FileText, Activity, Building, BarChart3, PieChart as PieChartIcon, TrendingUp,
  Users, MapPin, Monitor, Bell
} from 'lucide-react';
import {
  LineChart as RechartsLine, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart as RechartsPie, Pie as PieSlice, Cell, Legend
} from 'recharts';

const safeNumber = (value, fallback = 0) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
};

const formatFixed = (value, decimals = 2) => {
  const n = safeNumber(value, NaN);
  return Number.isFinite(n) ? n.toFixed(decimals) : '-';
};

const DashboardPDFReport = ({
  cards = [],
  chartData = null,
  hourlyData = [],
  deviceCounts = {},
  alertData = null,
  timeframe,
  selectedDate,
  customStartDate,
  customEndDate,
  disabled = false,
}) => {
  const reportRef = useRef(null);
  const [isGenerating, setIsGenerating] = React.useState(false);

  const getDateRangeTitle = () => {
    switch (timeframe) {
      case 'daily':
        return selectedDate ? moment(selectedDate).format('DD MMM YYYY') : moment().format('DD MMM YYYY');
      case 'monthly':
        return selectedDate ? moment(selectedDate).format('MMM YYYY') : moment().format('MMM YYYY');
      case 'yearly':
        return selectedDate ? moment(selectedDate).format('YYYY') : moment().format('YYYY');
      case 'custom':
        return customStartDate && customEndDate 
          ? `${moment(customStartDate).format('DD MMM YYYY')} to ${moment(customEndDate).format('DD MMM YYYY')}`
          : moment().format('DD MMM YYYY');
      default:
        return moment().format('DD MMM YYYY');
    }
  };

  const calculateMetrics = () => {
    const totalConsumption = safeNumber(chartData?.current_consumption?.total_power_kwh, 0);
    const baselineConsumption = safeNumber(chartData?.baseline_consumption?.current_timeframe?.power_kwh, 0);
    const energySaved = safeNumber(chartData?.savings?.power_saved?.kwh, 0);
    
    const totalCarbon = safeNumber(chartData?.current_consumption?.total_carbon_emission?.kg, 0);
    const baselineCarbon = safeNumber(chartData?.baseline_consumption?.current_timeframe?.carbon_kg, 0);
    const carbonSaved = safeNumber(chartData?.savings?.carbon_saved?.kg, 0);

    const totalHourlyConsumption = hourlyData.reduce((sum, item) => sum + safeNumber(item.usage, 0), 0);
    const peakConsumption = hourlyData.length > 0 ? Math.max(...hourlyData.map(item => safeNumber(item.usage, 0))) : 0;
    const peakHour = hourlyData.find(h => h.usage === peakConsumption);

    const activeHours = hourlyData
      .filter(h => parseInt(h.hour) >= 8 && parseInt(h.hour) < 20 && h.hasData)
      .reduce((sum, h) => sum + h.usage, 0);
    
    const inactiveHours = hourlyData
      .filter(h => (parseInt(h.hour) < 8 || parseInt(h.hour) >= 20) && h.hasData)
      .reduce((sum, h) => sum + h.usage, 0);

    return {
      totalConsumption,
      baselineConsumption,
      energySaved,
      totalCarbon,
      baselineCarbon,
      carbonSaved,
      totalHourlyConsumption,
      peakConsumption,
      peakHour,
      activeHours,
      inactiveHours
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

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
        width: element.scrollWidth,
        height: element.scrollHeight,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const scaledWidth = imgWidth * ratio;
      const scaledHeight = imgHeight * ratio;

      const x = (pdfWidth - scaledWidth) / 2;
      const y = (pdfHeight - scaledHeight) / 2;

      pdf.addImage(imgData, 'PNG', x, y, scaledWidth, scaledHeight, undefined, 'FAST');

      const dateStr = getDateRangeTitle().replace(/[^a-zA-Z0-9]/g, '_');
      pdf.save(`Dashboard_Report_${dateStr}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error generating PDF report. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const metrics = calculateMetrics();

  const hourlyChartData = hourlyData.map(item => ({
    hour: item.displayHour || item.hour,
    usage: safeNumber(item.usage, 0)
  }));

  const deviceChartData = Object.entries(deviceCounts).map(([key, value], i) => ({
    name: key.toUpperCase().replace('_', ' '),
    value: value,
    color: ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444'][i % 5]
  }));

  const alertChartData = alertData ? [
    { name: 'Open', value: parseInt(alertData.open_alerts) || 0, color: '#F59E0B' },
    { name: 'Closed', value: parseInt(alertData.closed_alerts) || 0, color: '#10B981' },
    { name: 'In Progress', value: parseInt(alertData.in_progress_alerts) || 0, color: '#8B5CF6' },
  ].filter(item => item.value > 0) : [];

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

  return (
    <>
      {!disabled && (
        <button
          onClick={generatePDF}
          disabled={isGenerating}
          className={`
            inline-flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all
            ${isGenerating
              ? 'bg-gray-300 text-gray-600 cursor-wait'
              : 'bg-gradient-to-r from-pink-600 to-pink-700 text-white shadow-lg hover:shadow-xl hover:scale-105 active:scale-95'
            }
          `}
        >
          {isGenerating ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              <span>Generating PDF...</span>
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
            <h1 className="text-2xl font-extrabold text-gray-900">DASHBOARD ANALYTICS REPORT</h1>
          </div>
          <h2 className="text-base font-bold text-gray-700">COMPREHENSIVE SYSTEM OVERVIEW</h2>
          <p className="text-sm font-semibold text-gray-600">{getDateRangeTitle()}</p>
          <p className="text-xs text-gray-500">Generated: {moment().format('DD MMM YYYY, HH:mm')}</p>
        </div>

        {/* SYSTEM SUMMARY CARDS */}
        <div className="mb-4">
          <h3 className="text-xs font-bold text-gray-900 mb-2 flex items-center gap-2 pb-1 border-b border-gray-300">
            <TrendingUp className="w-3 h-3" /> SYSTEM SUMMARY
          </h3>
          <div className="grid grid-cols-5 gap-2">
            {cards.map((card, i) => (
              <div key={i} className="bg-gradient-to-br from-blue-50 to-white rounded border border-gray-200 p-2 text-center">
                <div className="text-xs text-gray-600 mb-1">{card.label}</div>
                <div className="text-lg font-bold text-gray-900">{card.data}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ENERGY METRICS ROW */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          {/* Power Consumption */}
          <div className="bg-white rounded border border-gray-200 p-3">
            <h4 className="text-xs font-bold mb-2 flex items-center gap-1">
              <TrendingUp className="w-3 h-3 text-blue-600" /> POWER CONSUMPTION
            </h4>
            <div className="space-y-2">
              <div className="bg-orange-100 rounded p-2 border border-orange-200 text-center">
                <div className="font-bold text-orange-700 text-lg">{formatFixed(metrics.totalConsumption, 2)}</div>
                <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Total Consumption (kWh)</div>
              </div>
              <div className="bg-blue-100 rounded p-2 border border-blue-200 text-center">
                <div className="font-bold text-blue-700 text-sm">{formatFixed(metrics.baselineConsumption, 2)}</div>
                <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Baseline (kWh)</div>
              </div>
              <div className="bg-emerald-100 rounded p-2 border border-emerald-200 text-center">
                <div className="font-bold text-emerald-700 text-sm">{formatFixed(metrics.energySaved, 2)}</div>
                <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Saved (kWh)</div>
              </div>
            </div>
          </div>

          {/* Carbon Footprint */}
          <div className="bg-white rounded border border-gray-200 p-3">
            <h4 className="text-xs font-bold mb-2 flex items-center gap-1">
              <Activity className="w-3 h-3 text-purple-600" /> CARBON FOOTPRINT
            </h4>
            <div className="space-y-2">
              <div className="bg-orange-100 rounded p-2 border border-orange-200 text-center">
                <div className="font-bold text-orange-700 text-lg">{formatFixed(metrics.totalCarbon, 2)}</div>
                <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Total Carbon (kg CO₂)</div>
              </div>
              <div className="bg-blue-100 rounded p-2 border border-blue-200 text-center">
                <div className="font-bold text-blue-700 text-sm">{formatFixed(metrics.baselineCarbon, 2)}</div>
                <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Baseline (kg CO₂)</div>
              </div>
              <div className="bg-emerald-100 rounded p-2 border border-emerald-200 text-center">
                <div className="font-bold text-emerald-700 text-sm">{formatFixed(metrics.carbonSaved, 2)}</div>
                <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Reduced (kg CO₂)</div>
              </div>
            </div>
          </div>

          {/* Peak Demand */}
          {hourlyChartData.length > 0 && (
            <div className="bg-white rounded border border-gray-200 p-3">
              <h4 className="text-xs font-bold mb-2 flex items-center gap-1">
                <BarChart3 className="w-3 h-3 text-amber-600" /> PEAK DEMAND
              </h4>
              <div className="space-y-2">
                <div className="bg-blue-100 rounded p-2 border border-blue-200 text-center">
                  <div className="font-bold text-blue-700 text-lg">{formatFixed(metrics.peakConsumption, 2)}</div>
                  <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Max Demand (kWh)</div>
                </div>
                <div className="bg-orange-100 rounded p-2 border border-orange-200 text-center">
                  <div className="font-bold text-orange-700 text-sm">{metrics.peakHour?.displayHour || 'N/A'}</div>
                  <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Peak Hour</div>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <div className="bg-green-100 rounded p-1.5 border border-green-200 text-center">
                    <div className="font-bold text-green-700 text-xs">{formatFixed(metrics.activeHours, 1)}</div>
                    <div style={{ fontSize: '7px' }} className="text-gray-600">Active</div>
                  </div>
                  <div className="bg-gray-100 rounded p-1.5 border border-gray-300 text-center">
                    <div className="font-bold text-gray-700 text-xs">{formatFixed(metrics.inactiveHours, 1)}</div>
                    <div style={{ fontSize: '7px' }} className="text-gray-600">Inactive</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* HOURLY USAGE CHART */}
        {hourlyChartData.length > 0 && (
          <div className="mb-4">
            <h3 className="text-xs font-bold mb-2 flex items-center gap-1 pb-1 border-b border-gray-300">
              <BarChart3 className="w-3 h-3 text-amber-600" /> HOURLY ENERGY CONSUMPTION
            </h3>
            <div className="bg-white rounded border border-gray-200 p-2">
              <div style={{ width: '100%', height: '140px' }}>
                <ResponsiveContainer>
                  <BarChart data={hourlyChartData}>
                    <CartesianGrid strokeDasharray="2 2" stroke="#e5e7eb" />
                    <XAxis dataKey="hour" tick={{ fontSize: 7 }} stroke="#6b7280" interval="preserveStartEnd" />
                    <YAxis tick={{ fontSize: 7 }} stroke="#6b7280" />
                    <Tooltip contentStyle={{ fontSize: '8px' }} formatter={(v) => `${formatFixed(v, 2)} kWh`} />
                    <Bar dataKey="usage" fill="#F59E0B" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* DEVICE DISTRIBUTION & ALERTS */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          {/* Device Distribution */}
          {deviceChartData.length > 0 && (
            <div className="bg-white rounded border border-gray-200 p-3">
              <h4 className="text-xs font-bold mb-2 flex items-center gap-1">
                <Monitor className="w-3 h-3 text-purple-600" /> DEVICE DISTRIBUTION
              </h4>
              <div style={{ height: '150px' }}>
                <ResponsiveContainer>
                  <RechartsPie>
                    <PieSlice 
                      data={deviceChartData} 
                      cx="50%" 
                      cy="50%" 
                      innerRadius={35} 
                      outerRadius={60} 
                      dataKey="value"
                      label={(e) => `${e.name}: ${e.value}`}
                      labelLine={{ stroke: '#666', strokeWidth: 0.5 }}
                    >
                      {deviceChartData.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </PieSlice>
                    <Tooltip contentStyle={{ fontSize: '8px' }} />
                  </RechartsPie>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 text-center">
                <div className="font-bold text-gray-900 text-sm">
                  Total Devices: {Object.values(deviceCounts).reduce((a, b) => a + b, 0)}
                </div>
              </div>
            </div>
          )}

          {/* Alert Summary */}
          {alertData && (
            <div className="bg-white rounded border border-gray-200 p-3">
              <h4 className="text-xs font-bold mb-2 flex items-center gap-1">
                <Bell className="w-3 h-3 text-red-600" /> ALERT SUMMARY
              </h4>
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-red-100 rounded p-2 border border-red-200 text-center">
                    <div className="font-bold text-red-700 text-lg">{alertData.total_alerts || 0}</div>
                    <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Total Alerts</div>
                  </div>
                  <div className="bg-amber-100 rounded p-2 border border-amber-200 text-center">
                    <div className="font-bold text-amber-700 text-lg">{alertData.open_alerts || 0}</div>
                    <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Open Alerts</div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-emerald-100 rounded p-2 border border-emerald-200 text-center">
                    <div className="font-bold text-emerald-700 text-sm">{alertData.closed_alerts || 0}</div>
                    <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Closed</div>
                  </div>
                  <div className="bg-blue-100 rounded p-2 border border-blue-200 text-center">
                    <div className="font-bold text-blue-700 text-sm">{parseFloat(alertData.avg_resolution_hours || 0).toFixed(1)}h</div>
                    <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Avg Resolution</div>
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-1.5 mt-2">
                  <div className="bg-red-50 rounded p-1.5 border border-red-200 text-center">
                    <div className="font-bold text-red-700" style={{ fontSize: '10px' }}>{alertData.critical_priority || 0}</div>
                    <div style={{ fontSize: '7px' }} className="text-gray-600">Critical</div>
                  </div>
                  <div className="bg-orange-50 rounded p-1.5 border border-orange-200 text-center">
                    <div className="font-bold text-orange-700" style={{ fontSize: '10px' }}>{alertData.high_priority || 0}</div>
                    <div style={{ fontSize: '7px' }} className="text-gray-600">High</div>
                  </div>
                  <div className="bg-yellow-50 rounded p-1.5 border border-yellow-200 text-center">
                    <div className="font-bold text-yellow-700" style={{ fontSize: '10px' }}>{alertData.medium_priority || 0}</div>
                    <div style={{ fontSize: '7px' }} className="text-gray-600">Medium</div>
                  </div>
                  <div className="bg-blue-50 rounded p-1.5 border border-blue-200 text-center">
                    <div className="font-bold text-blue-700" style={{ fontSize: '10px' }}>{alertData.low_priority || 0}</div>
                    <div style={{ fontSize: '7px' }} className="text-gray-600">Low</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="mt-4 pt-3 border-t border-gray-300 text-center text-xs text-gray-500">
          <p>This report was automatically generated by the i-EMS Dashboard System</p>
          <p className="mt-1">© {moment().format('YYYY')} Energy Management System - All Rights Reserved</p>
        </div>
      </div>
    </>
  );
};

export default DashboardPDFReport;
