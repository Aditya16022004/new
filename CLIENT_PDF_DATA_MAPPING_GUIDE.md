# Client Dashboard PDF Report - Data Mapping Guide

## Overview
This document explains how data is fetched and mapped from the Client Dashboard APIs to the PDF report fields. **Updated with actual API field names from network analysis.**

## ✅ What Was Fixed (Latest Update)

### 1. **Aligned with Actual API Response Structure**
- Updated all field mappings to match exact API parameter names
- Based on actual network responses from production APIs
- Removed unnecessary fallback chains that were looking for non-existent fields

### 2. **Report Statistics Card - Light Theme**
- Changed from dark background to light/white background
- Updated text colors for better readability in light mode
- Consistent with overall PDF light theme

### 3. **Net Power Consumption Pie Chart**
- Changed from showing active/inactive LOCATIONS to active/inactive HOURS
- Now displays consumption during active vs inactive hours
- Uses `active_hours_consumption` and `inactive_hours_consumption` from API

### 4. **Enhanced Field Mapping**

#### **Client Details Section** ✅ VERIFIED FROM API
```javascript
Client Name:
  - clientName (prop) OR
  - Extract from locations[0].branch_code (e.g., "BuildINT_Powai" → "BuildINT")
  - clientDetails.name

Location Name:
  - locations[0].loc_name ✅ ACTUAL FIELD NAME
  - Fallback: locations[0].name

Address:
  - locations[0].loc_address ✅ ACTUAL FIELD NAME
  - Fallback: locations[0].address
  - Example: "408-412 Srishti commercial plaza, Off Saki Vihar Road, Powai, Mumbai - 400072"

Contact Person:
  - clientDetails.contact_person
  - Note: May not be in locations API response

Phone Number:
  - clientDetails.phone_number
  - Note: May not be in locations API response

Additional Location Fields Available:
  - loc_id: 5
  - geo_lat: "19.115809858086376"
  - geo_long: "72.89047724460498"
  - branch_code: "BuildINT_Powai"
```

#### **Report Statistics Section** ✅ VERIFIED FROM API
```javascript
Total Consumption & Actual Consumption:
  - carbon.current_consumption.total_power_kwh ✅ "63.96"
  - Fallback: hourly.total_consumption ✅ 63.959

Baseline:
  - carbon.baseline_consumption.current_timeframe.power_kwh ✅ "172.00"
  
Projected Saving:
  - carbon.savings.power_saved.kwh ✅ "108.04"
  - carbon.savings.power_saved.percentage ✅ "62.81"
  - Fallback: Calculate (baseline - current)
  
Working Hours:
  - Derived from carbon.active_inactive.location_hours ✅
    Example: { "5": { "start": "08:00:00", "end": "20:00:00" } }
    Calculation: (20 - 8) = 12 hours/day * 30 days = 360 hours/month
  
Total Locations:
  - dashboard.total_locations ✅ "1"
  - Fallback: length of locations array

Report Type:
  - Auto-detected from timeframe prop
  - "daily" → "Daily Audit"
  - "monthly" → "Monthly Audit"
  - "yearly" → "Yearly Audit"
  - "custom" → "Custom Period Audit"

Report Level:
  - Fixed: "Client Aggregate"
```

#### **Carbon Emission Data**
```javascript
Total Carbon:
  - carbon.current_consumption.total_carbon_emission.kg
  - carbon.total_carbon_kg
  - carbon.total_carbon_emission.kg
  - carbon.total_emission

Baseline Carbon:
  - carbon.baseline_consumption.current_timeframe.carbon_kg
  - carbon.baseline_carbon_kg
  - carbon.baseline.carbon_kg
  - carbon.baseline_emission
```

#### **Active/Inactive Hours** ✅ VERIFIED FROM API
```javascript
Active Hours Consumption:
  - carbon.active_inactive.active_hours_consumption ✅ 57.853
  - hourly.active_inactive.active_hours_consumption ✅ 57.853

Inactive Hours Consumption:
  - carbon.active_inactive.inactive_hours_consumption ✅ 6.106
  - hourly.active_inactive.inactive_hours_consumption ✅ 6.106

Active Hours Emission:
  - carbon.active_inactive.active_hours_carbon_kg ✅ "47.44"

Inactive Hours Emission:
  - carbon.active_inactive.inactive_hours_carbon_kg ✅ "5.01"

Location Working Hours:
  - carbon.active_inactive.location_hours ✅
  - hourly.active_inactive.location_hours ✅
  - Structure: { "location_id": { "start": "HH:mm:ss", "end": "HH:mm:ss" } }
  - Example: { "5": { "start": "08:00:00", "end": "20:00:00" } }
  
Net Power Consumption Pie Chart:
  - NOW SHOWS: Active vs Inactive HOURS (not locations)
  - Active segment: active_hours_consumption
  - Inactive segment: inactive_hours_consumption
  - Percentages calculated from total hours consumption
```

#### **Chart Data** ✅ VERIFIED FROM API
```javascript
Energy Consumption Chart:
  - Source: carbon.data[] (primary) OR hourly.hourly_data[] (fallback)
  - X-axis: period OR recorded_at (formatted by moment)
  - Y-axis: current_power_kwh (from carbon.data[]) OR 
           total_power_consumption (from hourly.hourly_data[])
  - Cumulative calculation for time-series visualization

Carbon Emission Chart:
  - Source: carbon.data[] ONLY
  - X-axis: period (formatted by moment)
  - Y-axis: current_carbon_kg
  - Cumulative calculation for time-series visualization

Carbon API data[] Structure: ✅ ACTUAL
  {
    "period": "2026-01-07T00:00:00.000Z",
    "baseline_power_kwh": "7.167",
    "baseline_carbon_kg": "5.877",
    "current_power_kwh": "0.785",        ✅ USE THIS
    "current_carbon_kg": "0.644",        ✅ USE THIS
    "power_saved_kwh": "6.382",
    "carbon_saved_kg": "5.233",
    "saving_percentage": "89.05",
    "status": "saved"
  }

Hourly API hourly_data[] Structure: ✅ ACTUAL
  {
    "recorded_at": "2026-01-07T00:00:00.000Z",
    "total_power_consumption": 0.785,    ✅ USE THIS
    "smoothed_value": 0.7835
  }

Time Formatting:
  - Yearly: "MMM YYYY" (e.g., "Jan 2026")
  - Monthly/Custom: "DD MMM" (e.g., "07 Jan")
  - Daily: "HH:mm" (e.g., "00:00")
```

## 🔍 API Endpoints Called

The PDF report calls `fetchClientDashboardAPIs(clientId, filters)` which internally calls:

1. **`/client-dashboard/${clientId}`**
   - Returns: active_locations, inactive_locations, total_locations, working_hours, total_devices, alerts

2. **`/client/${clientId}`**
   - Returns: name, address, contact_person, phone_number, etc.

3. **`/${clientId}/locations`**
   - Returns: Array of locations with name, address, contact info

4. **`/client/${clientId}/carbonfootprint/{timeframe}`**
   - Timeframe: daily, monthly, yearly, custom
   - Returns: current_consumption, baseline_consumption, active_inactive, data[]

5. **`/client/${clientId}/power-consumption/{timeframe}`**
   - Returns: total_power_kwh, baseline_power_kwh, data[]

6. **`/client/${clientId}/hourly-usage/{timeframe}`**
   - Returns: hourly_data[]

7. **`/users-for-that-client/${clientId}`**
   - Returns: Array of users

8. **`/client/${clientId}/devices-listing`**
   - Returns: Array of devices

## 🐛 Debugging

### Check Browser Console
When generating the PDF, check the browser console for:
```
=== CLIENT DASHBOARD PDF API DATA ===
Dashboard: {...}
Client Details: {...}
Locations: [...]
Carbon Data: {...}
Power Data: {...}
...
```

### Common Issues

1. **Missing Client Name**
   - Check: `apiData.clientDetails.name` or pass `clientName` prop

2. **Missing Location Data**
   - Check: `apiData.locations` array is populated
   - Verify `/clientId/locations` endpoint returns data

3. **Zero Consumption**
   - Check: `apiData.carbon.current_consumption.total_power_kwh`
   - Verify timeframe and date filters are correct

4. **Missing Baseline**
   - Check: `apiData.carbon.baseline_consumption.current_timeframe.power_kwh`
   - Ensure baseline data exists in database

5. **Empty Charts**
   - Check: `apiData.carbon.data` array has elements
   - Verify each element has `period` and `current_power_kwh` fields

## 📝 Usage Example

```jsx
<ClientDashboardPDFReport
  clientId="123"
  clientName="Acme Industries Ltd." // Optional, will be fetched from API
  cards={[]}  // Optional
  powerData={[]}  // Optional, will be fetched from API
  savingChartData={[]}  // Optional, will be fetched from API
  carbonChartData={[]}  // Optional, will be fetched from API
  apiCarbonResponse={carbonResponse}  // Optional, for real-time data
  timeframe="monthly"  // daily | monthly | yearly | custom
  selectedDate="2025-01"  // Format depends on timeframe
  customStartDate={null}  // For custom timeframe
  customEndDate={null}  // For custom timeframe
/>
```

## ✨ Report Type Auto-Detection

The report type is automatically determined from the timeframe:
- `daily` → "Daily Audit"
- `monthly` → "Monthly Audit"
- `yearly` → "Yearly Audit"
- `custom` → "Custom Period Audit"

## 🎨 UI Design

The PDF now perfectly matches the reference image with:
- ✅ Light mode background and colors
- ✅ White Client Details card
- ✅ Dark slate Report Statistics card
- ✅ White chart cards with proper borders
- ✅ Light mode charts with white backgrounds
- ✅ Proper color scheme (green for active, light gray for inactive)

## 🔧 Next Steps

If data is still not appearing:

1. **Open browser console** and check the logged API responses
2. **Identify which field** is missing or has a different name
3. **Update the fallback chain** in ClientDashboardPDFReport.jsx to include the new field name
4. **Test again** and verify data appears

The code is now designed to handle various API response structures, so most missing data issues can be resolved by adding the specific field name to the appropriate fallback chain.

