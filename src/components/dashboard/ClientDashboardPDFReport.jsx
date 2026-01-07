import React, { useRef } from 'react';
import moment from 'moment';
import {
  FileText, Activity, Building2, TrendingUp, BarChart3,
  Zap, Leaf, Clock, PieChart as PieChartIcon, TrendingDown
} from 'lucide-react';
import {
  LineChart as RechartsLine, Line, ComposedChart, Area, Bar, BarChart,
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

const ClientDashboardPDFReport = ({
  clientId,
  clientName = 'Client Dashboard',
  cards = [],
  powerData = [],
  hourlyData = [],
  savingChartData = [],
  carbonChartData = [],
  apiCarbonResponse = null,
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
    const totalPower = powerData.reduce((sum, item) => sum + safeNumber(item.usage, 0), 0);
    const peakPower = powerData.length > 0 ? Math.max(...powerData.map(item => safeNumber(item.usage, 0))) : 0;
    const avgPower = powerData.length > 0 ? totalPower / powerData.length : 0;

    const totalEnergySaved = savingChartData.reduce((sum, item) => sum + safeNumber(item.actual, 0), 0);
    const totalBaseline = savingChartData.reduce((sum, item) => sum + safeNumber(item.baseline, 0), 0);
    const energySavingPercent = totalBaseline > 0 ? ((totalBaseline - totalEnergySaved) / totalBaseline * 100) : 0;

    const totalCarbonActual = carbonChartData.reduce((sum, item) => sum + safeNumber(item.actual, 0), 0);
    const totalCarbonBaseline = carbonChartData.reduce((sum, item) => sum + safeNumber(item.baseline, 0), 0);
    const carbonReduction = safeNumber(apiCarbonResponse?.reduction_percentage, 0);

    const totalHourlyUsage = hourlyData.reduce((sum, item) => sum + safeNumber(item.usage, 0), 0);
    const peakHourlyUsage = hourlyData.length > 0 ? Math.max(...hourlyData.map(item => safeNumber(item.usage, 0))) : 0;
    const peakHour = hourlyData.find(h => h.usage === peakHourlyUsage);

    const activeHours = hourlyData
      .filter(h => parseInt(h.hour) >= 8 && parseInt(h.hour) < 20 && h.hasData)
      .reduce((sum, h) => sum + h.usage, 0);
    
    const inactiveHours = hourlyData
      .filter(h => (parseInt(h.hour) < 8 || parseInt(h.hour) >= 20) && h.hasData)
      .reduce((sum, h) => sum + h.usage, 0);

    return {
      totalPower,
      peakPower,
      avgPower,
      totalEnergySaved,
      totalBaseline,
      energySavingPercent,
      totalCarbonActual,
      totalCarbonBaseline,
      carbonReduction,
      totalHourlyUsage,
      peakHourlyUsage,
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
      pdf.save(`${clientName.replace(/\s+/g, '_')}_Dashboard_${dateStr}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error generating PDF report. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const metrics = calculateMetrics();

  const powerChartData = powerData.map(item => ({
    name: item.name || item.date || item.month || item.year,
    usage: safeNumber(item.usage, 0)
  }));

  const hourlyChartData = hourlyData.map(item => ({
    hour: item.displayHour || item.hour,
    usage: safeNumber(item.usage, 0)
  }));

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
        <div className="text-center mb-5 pb-3 border-b-2 border-purple-600">
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-purple-800 rounded-lg flex items-center justify-center">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-extrabold text-gray-900">CLIENT DASHBOARD REPORT</h1>
          </div>
          <h2 className="text-base font-bold text-gray-700">{clientName}</h2>
          <p className="text-sm font-semibold text-gray-600">{getDateRangeTitle()}</p>
          <p className="text-xs text-gray-500">Generated: {moment().format('DD MMM YYYY, HH:mm')}</p>
        </div>

        {/* KEY PERFORMANCE INDICATORS */}
        <div className="mb-4">
          <h3 className="text-xs font-bold text-gray-900 mb-2 flex items-center gap-2 pb-1 border-b border-gray-300">
            <TrendingUp className="w-3 h-3" /> KEY PERFORMANCE INDICATORS
          </h3>
          <div className="grid grid-cols-5 gap-2">
            {cards.map((card, i) => (
              <div key={i} className="bg-gradient-to-br from-purple-50 to-white rounded border border-gray-200 p-2 text-center">
                <div className="text-xs text-gray-600 mb-1">{card.label}</div>
                <div className="text-lg font-bold text-gray-900">{card.data}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ENERGY OVERVIEW */}
        <div className="grid grid-cols-3 gap-3 mb-4">
          {/* Power Consumption */}
          <div className="bg-white rounded border border-gray-200 p-3">
            <h4 className="text-xs font-bold mb-2 flex items-center gap-1">
              <Zap className="w-3 h-3 text-amber-600" /> POWER METRICS
            </h4>
            <div className="space-y-2">
              <div className="bg-amber-100 rounded p-2 border border-amber-200 text-center">
                <div className="font-bold text-amber-700 text-lg">{formatFixed(metrics.totalPower, 2)}</div>
                <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Total Power (kWh)</div>
              </div>
              <div className="bg-red-100 rounded p-2 border border-red-200 text-center">
                <div className="font-bold text-red-700 text-sm">{formatFixed(metrics.peakPower, 2)}</div>
                <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Peak Power (kWh)</div>
              </div>
              <div className="bg-blue-100 rounded p-2 border border-blue-200 text-center">
                <div className="font-bold text-blue-700 text-sm">{formatFixed(metrics.avgPower, 2)}</div>
                <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Avg Power (kWh)</div>
              </div>
            </div>
          </div>

          {/* Energy Savings */}
          <div className="bg-white rounded border border-gray-200 p-3">
            <h4 className="text-xs font-bold mb-2 flex items-center gap-1">
              <TrendingDown className="w-3 h-3 text-emerald-600" /> ENERGY SAVINGS
            </h4>
            <div className="space-y-2">
              <div className="bg-emerald-100 rounded p-2 border border-emerald-200 text-center">
                <div className="font-bold text-emerald-700 text-lg">{formatFixed(metrics.totalBaseline - metrics.totalEnergySaved, 2)}</div>
                <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Energy Saved (kWh)</div>
              </div>
              <div className="bg-purple-100 rounded p-2 border border-purple-200 text-center">
                <div className="font-bold text-purple-700 text-sm">{formatFixed(metrics.energySavingPercent, 1)}%</div>
                <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Savings Rate</div>
              </div>
              <div className="bg-blue-100 rounded p-2 border border-blue-200 text-center">
                <div className="font-bold text-blue-700 text-sm">{formatFixed(metrics.totalBaseline, 2)}</div>
                <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Baseline (kWh)</div>
              </div>
            </div>
          </div>

          {/* Carbon Footprint */}
          <div className="bg-white rounded border border-gray-200 p-3">
            <h4 className="text-xs font-bold mb-2 flex items-center gap-1">
              <Leaf className="w-3 h-3 text-green-600" /> CARBON FOOTPRINT
            </h4>
            <div className="space-y-2">
              <div className="bg-green-100 rounded p-2 border border-green-200 text-center">
                <div className="font-bold text-green-700 text-lg">{formatFixed(metrics.totalCarbonBaseline - metrics.totalCarbonActual, 2)}</div>
                <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Carbon Reduced (kg)</div>
              </div>
              <div className="bg-emerald-100 rounded p-2 border border-emerald-200 text-center">
                <div className="font-bold text-emerald-700 text-sm">{formatFixed(metrics.carbonReduction, 1)}%</div>
                <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Reduction Rate</div>
              </div>
              <div className="bg-blue-100 rounded p-2 border border-blue-200 text-center">
                <div className="font-bold text-blue-700 text-sm">{formatFixed(metrics.totalCarbonActual, 2)}</div>
                <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Actual (kg CO₂)</div>
              </div>
            </div>
          </div>
        </div>

        {/* POWER CONSUMPTION CHART */}
        {powerChartData.length > 0 && (
          <div className="mb-4">
            <h3 className="text-xs font-bold mb-2 flex items-center gap-1 pb-1 border-b border-gray-300">
              <BarChart3 className="w-3 h-3 text-blue-600" /> POWER CONSUMPTION TREND
            </h3>
            <div className="bg-white rounded border border-gray-200 p-2">
              <div style={{ width: '100%', height: '140px' }}>
                <ResponsiveContainer>
                  <RechartsLine data={powerChartData}>
                    <CartesianGrid strokeDasharray="2 2" stroke="#e5e7eb" />
                    <XAxis dataKey="name" tick={{ fontSize: 7 }} stroke="#6b7280" angle={-45} textAnchor="end" height={40} />
                    <YAxis tick={{ fontSize: 7 }} stroke="#6b7280" />
                    <Tooltip contentStyle={{ fontSize: '8px' }} formatter={(v) => `${formatFixed(v, 2)} kWh`} />
                    <Line type="monotone" dataKey="usage" stroke="#3B82F6" strokeWidth={2} dot={{ r: 2 }} />
                  </RechartsLine>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* ENERGY CONSUMPTION VS BASELINE */}
        {savingChartData.length > 0 && (
          <div className="mb-4">
            <h3 className="text-xs font-bold mb-2 flex items-center gap-1 pb-1 border-b border-gray-300">
              <TrendingUp className="w-3 h-3 text-emerald-600" /> ENERGY CONSUMPTION VS BASELINE
            </h3>
            <div className="bg-white rounded border border-gray-200 p-2">
              <div style={{ width: '100%', height: '140px' }}>
                <ResponsiveContainer>
                  <ComposedChart data={savingChartData}>
                    <CartesianGrid strokeDasharray="2 2" stroke="#e5e7eb" />
                    <XAxis dataKey="name" tick={{ fontSize: 7 }} stroke="#6b7280" angle={-45} textAnchor="end" height={40} />
                    <YAxis tick={{ fontSize: 7 }} stroke="#6b7280" />
                    <Tooltip contentStyle={{ fontSize: '8px' }} formatter={(v) => `${formatFixed(v, 2)} kWh`} />
                    <Area 
                      type="monotone" 
                      dataKey={(entry) => entry.actual > entry.baseline ? entry.actual - entry.baseline : 0} 
                      fill="#fecaca" 
                      stroke="none" 
                      stackId="1"
                    />
                    <Area 
                      type="monotone" 
                      dataKey={(entry) => entry.baseline < entry.actual ? entry.baseline : entry.actual} 
                      fill="#bbf7d0" 
                      stroke="none" 
                      stackId="1"
                    />
                    <Line type="monotone" dataKey="baseline" stroke="#9CA3AF" strokeWidth={2} dot={false} name="Baseline" />
                    <Line type="monotone" dataKey="actual" stroke="#10B981" strokeWidth={2} dot={{ r: 2 }} name="Actual" />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center gap-4 mt-2 text-xs">
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-green-300 rounded-sm"></div>
                  <span>Actual Consumption</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-gray-400 rounded-sm"></div>
                  <span>Baseline</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-red-200 rounded-sm"></div>
                  <span>Exceed</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CARBON FOOTPRINT VS BASELINE */}
        {carbonChartData.length > 0 && (
          <div className="mb-4">
            <h3 className="text-xs font-bold mb-2 flex items-center gap-1 pb-1 border-b border-gray-300">
              <Leaf className="w-3 h-3 text-green-600" /> CARBON FOOTPRINT VS BASELINE
            </h3>
            <div className="bg-white rounded border border-gray-200 p-2">
              <div style={{ width: '100%', height: '140px' }}>
                <ResponsiveContainer>
                  <ComposedChart data={carbonChartData}>
                    <CartesianGrid strokeDasharray="2 2" stroke="#e5e7eb" />
                    <XAxis dataKey="name" tick={{ fontSize: 7 }} stroke="#6b7280" angle={-45} textAnchor="end" height={40} />
                    <YAxis tick={{ fontSize: 7 }} stroke="#6b7280" />
                    <Tooltip contentStyle={{ fontSize: '8px' }} formatter={(v) => `${formatFixed(v, 2)} kg`} />
                    <Area 
                      type="monotone" 
                      dataKey={(entry) => entry.actual > entry.baseline ? entry.actual - entry.baseline : 0} 
                      fill="#fecaca" 
                      stroke="none" 
                      stackId="1"
                    />
                    <Area 
                      type="monotone" 
                      dataKey={(entry) => entry.baseline < entry.actual ? entry.baseline : entry.actual} 
                      fill="#d1fae5" 
                      stroke="none" 
                      stackId="1"
                    />
                    <Line type="monotone" dataKey="baseline" stroke="#9CA3AF" strokeWidth={2} dot={false} name="Baseline" />
                    <Line type="monotone" dataKey="actual" stroke="#059669" strokeWidth={2} dot={{ r: 2 }} name="Actual" />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center gap-4 mt-2 text-xs">
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-emerald-300 rounded-sm"></div>
                  <span>Actual Emissions</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-gray-400 rounded-sm"></div>
                  <span>Baseline</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 bg-red-200 rounded-sm"></div>
                  <span>Exceed</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* HOURLY USAGE ANALYSIS */}
        {hourlyChartData.length > 0 && (
          <div className="mb-4">
            <h3 className="text-xs font-bold mb-2 flex items-center gap-1 pb-1 border-b border-gray-300">
              <Clock className="w-3 h-3 text-indigo-600" /> HOURLY USAGE ANALYSIS
            </h3>
            <div className="grid grid-cols-4 gap-2 mb-2">
              <div className="bg-blue-100 rounded p-2 border border-blue-200 text-center">
                <div className="font-bold text-blue-700 text-sm">{formatFixed(metrics.peakHourlyUsage, 2)}</div>
                <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Peak Hourly (kWh)</div>
              </div>
              <div className="bg-amber-100 rounded p-2 border border-amber-200 text-center">
                <div className="font-bold text-amber-700 text-sm">{metrics.peakHour?.displayHour || 'N/A'}</div>
                <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Peak Hour</div>
              </div>
              <div className="bg-green-100 rounded p-2 border border-green-200 text-center">
                <div className="font-bold text-green-700 text-sm">{formatFixed(metrics.activeHours, 1)}</div>
                <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Active Hours (8AM-8PM)</div>
              </div>
              <div className="bg-gray-100 rounded p-2 border border-gray-300 text-center">
                <div className="font-bold text-gray-700 text-sm">{formatFixed(metrics.inactiveHours, 1)}</div>
                <div style={{ fontSize: '8px' }} className="text-gray-600 mt-0.5">Inactive Hours</div>
              </div>
            </div>
            <div className="bg-white rounded border border-gray-200 p-2">
              <div style={{ width: '100%', height: '130px' }}>
                <ResponsiveContainer>
                  <BarChart data={hourlyChartData}>
                    <CartesianGrid strokeDasharray="2 2" stroke="#e5e7eb" />
                    <XAxis dataKey="hour" tick={{ fontSize: 7 }} stroke="#6b7280" interval="preserveStartEnd" />
                    <YAxis tick={{ fontSize: 7 }} stroke="#6b7280" />
                    <Tooltip contentStyle={{ fontSize: '8px' }} formatter={(v) => `${formatFixed(v, 2)} kWh`} />
                    <Bar dataKey="usage" fill="#6366F1" radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* PERFORMANCE SUMMARY */}
        <div className="bg-gradient-to-br from-purple-50 to-blue-50 rounded border-2 border-purple-300 p-3">
          <h3 className="text-xs font-bold mb-2 flex items-center gap-1">
            <Activity className="w-3 h-3 text-purple-600" /> PERFORMANCE SUMMARY
          </h3>
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-white rounded p-2 border border-gray-200">
              <div className="text-xs text-gray-600 mb-1">Energy Efficiency</div>
              <div className="font-bold text-emerald-600 text-lg">{formatFixed(metrics.energySavingPercent, 1)}%</div>
              <div style={{ fontSize: '7px' }} className="text-gray-500 mt-1">Savings vs Baseline</div>
            </div>
            <div className="bg-white rounded p-2 border border-gray-200">
              <div className="text-xs text-gray-600 mb-1">Carbon Reduction</div>
              <div className="font-bold text-green-600 text-lg">{formatFixed(metrics.carbonReduction, 1)}%</div>
              <div style={{ fontSize: '7px' }} className="text-gray-500 mt-1">CO₂ Emissions Cut</div>
            </div>
            <div className="bg-white rounded p-2 border border-gray-200">
              <div className="text-xs text-gray-600 mb-1">Peak Efficiency</div>
              <div className="font-bold text-blue-600 text-lg">{formatFixed(metrics.avgPower / metrics.peakPower * 100, 1)}%</div>
              <div style={{ fontSize: '7px' }} className="text-gray-500 mt-1">Avg vs Peak Power</div>
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="mt-4 pt-3 border-t border-gray-300 text-center text-xs text-gray-500">
          <p>This report was automatically generated by the i-EMS Client Dashboard System</p>
          <p className="mt-1">© {moment().format('YYYY')} Energy Management System - All Rights Reserved</p>
        </div>
      </div>
    </>
  );
};

export default ClientDashboardPDFReport;
