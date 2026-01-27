# Client Dashboard PDF Report - API Alignment Summary

## 🎯 Objective Completed
Aligned the PDF report data extraction with **actual API response parameters** from network analysis.

---

## 🔧 Major Changes Made

### 1. **Client Details Section** ✅
**Previous**: Looking for generic field names like `name`, `location_name`, `address`  
**Now**: Using exact API field names

| Field | API Parameter | Source |
|-------|---------------|--------|
| Client Name | `branch_code` extraction or prop | `locations[0].branch_code` ("BuildINT_Powai" → "BuildINT") |
| Location | `loc_name` ✅ | `locations[0].loc_name` ("BuildINT Office") |
| Address | `loc_address` ✅ | `locations[0].loc_address` |
| Contact Person | `contact_person` | `clientDetails.contact_person` |
| Contact Number | `phone_number` | `clientDetails.phone_number` |

---

### 2. **Report Statistics Card** ✅

#### UI Changes:
- ✅ Changed from **DARK background** to **LIGHT/WHITE background**
- ✅ Updated text colors for light theme (dark text on white background)
- ✅ Green highlight for "PROJECTED SAVING" maintained

#### Data Mapping:
| Field | API Parameter | Example Value |
|-------|---------------|---------------|
| Total Consumption | `carbon.current_consumption.total_power_kwh` ✅ | "63.96" kWh |
| Baseline | `carbon.baseline_consumption.current_timeframe.power_kwh` ✅ | "172.00" kWh |
| Projected Saving | `carbon.savings.power_saved.kwh` & `.percentage` ✅ | "108.04 kWh (62.81%)" |
| Working Hours | Calculated from `active_inactive.location_hours` ✅ | (20-8) * 30 = 360 Hrs |
| Total Locations | `dashboard.total_locations` ✅ | "1" Sites |
| Report Type | Auto-detected from timeframe prop | "Daily/Monthly/Yearly Audit" |

---

### 3. **Net Power Consumption Pie Chart** ✅

**Major Conceptual Change:**
- ❌ **Before**: Showed Active vs Inactive **LOCATIONS**
- ✅ **Now**: Shows Active vs Inactive **HOURS CONSUMPTION**

| Data | API Parameter | Example Value |
|------|---------------|---------------|
| Active Hours | `carbon.active_inactive.active_hours_consumption` ✅ | 57.853 kWh |
| Inactive Hours | `carbon.active_inactive.inactive_hours_consumption` ✅ | 6.106 kWh |
| Active % | Calculated | 90.4% |
| Inactive % | Calculated | 9.6% |

**Chart Colors:**
- Active: Green (#22c55e)
- Inactive: Light Gray (#d1d5db)

---

### 4. **Energy Consumption Chart** ✅

**Data Source Priority:**
1. `carbon.data[]` (primary)
2. `hourly.hourly_data[]` (fallback)

**Field Mapping:**
```javascript
X-axis (Time): item.period OR item.recorded_at
Y-axis (Power): item.current_power_kwh (carbon) OR 
                item.total_power_consumption (hourly)
```

**Actual API Structure:**
```json
carbon.data[]: {
  "period": "2026-01-07T00:00:00.000Z",
  "current_power_kwh": "0.785"  ← USE THIS
}

hourly.hourly_data[]: {
  "recorded_at": "2026-01-07T00:00:00.000Z",
  "total_power_consumption": 0.785  ← USE THIS
}
```

---

### 5. **CO₂ Emission Chart** ✅

**Data Source:** `carbon.data[]` ONLY

**Field Mapping:**
```javascript
X-axis (Time): item.period
Y-axis (Carbon): item.current_carbon_kg
```

**Actual API Structure:**
```json
carbon.data[]: {
  "period": "2026-01-07T00:00:00.000Z",
  "current_carbon_kg": "0.644"  ← USE THIS
}
```

---

### 6. **Summary Table** ✅

| Metric | Consumption Field | Emission Field |
|--------|-------------------|----------------|
| Total | `current_consumption.total_power_kwh` | `current_consumption.total_carbon_emission.kg` |
| Active Hours | `active_inactive.active_hours_consumption` | `active_inactive.active_hours_carbon_kg` |
| Inactive Hours | `active_inactive.inactive_hours_consumption` | `active_inactive.inactive_hours_carbon_kg` |

**All values properly extracted from APIs** ✅

---

## 📊 API Response Structure (Reference)

### Dashboard API (`/client-dashboard/${clientId}`)
```json
{
  "total_locations": "1",
  "active_locations": "1",
  "inactive_locations": "0",
  "total_devices": "8",
  "alerts": { ... }
}
```

### Locations API (`/${clientId}/locations`)
```json
[{
  "loc_name": "BuildINT Office",
  "loc_address": "408-412 Srishti commercial plaza...",
  "loc_id": 5,
  "geo_lat": "19.115809858086376",
  "geo_long": "72.89047724460498",
  "branch_code": "BuildINT_Powai"
}]
```

### Carbon Footprint API (`/client/${clientId}/carbonfootprint/{timeframe}`)
```json
{
  "current_consumption": {
    "total_power_kwh": "63.96",
    "total_carbon_emission": { "kg": "52.45" }
  },
  "baseline_consumption": {
    "current_timeframe": { 
      "power_kwh": "172.00", 
      "carbon_kg": "141.04" 
    }
  },
  "savings": {
    "power_saved": { 
      "kwh": "108.04", 
      "percentage": "62.81" 
    }
  },
  "active_inactive": {
    "active_hours_consumption": 57.853,
    "inactive_hours_consumption": 6.106,
    "active_hours_carbon_kg": "47.44",
    "inactive_hours_carbon_kg": "5.01",
    "location_hours": { 
      "5": { "start": "08:00:00", "end": "20:00:00" } 
    }
  },
  "data": [{
    "period": "2026-01-07T00:00:00.000Z",
    "baseline_power_kwh": "7.167",
    "current_power_kwh": "0.785",
    "current_carbon_kg": "0.644",
    "power_saved_kwh": "6.382",
    "saving_percentage": "89.05"
  }]
}
```

### Hourly Usage API (`/client/${clientId}/hourly-usage/{timeframe}`)
```json
{
  "total_consumption": 63.959,
  "hourly_data": [{
    "recorded_at": "2026-01-07T00:00:00.000Z",
    "total_power_consumption": 0.785
  }],
  "active_inactive": {
    "active_hours_consumption": 57.853,
    "inactive_hours_consumption": 6.106,
    "location_hours": { 
      "5": { "start": "08:00:00", "end": "20:00:00" } 
    }
  }
}
```

---

## 🐛 Debugging

### Console Logging Enhanced
When generating the PDF, check browser console for detailed output:

```
=== CLIENT DASHBOARD PDF API DATA ===
Dashboard:
  - total_locations: 1
  - active_locations: 1
  - inactive_locations: 0
Locations:
  - loc_name: BuildINT Office
  - loc_address: 408-412 Srishti commercial plaza...
Carbon Data:
  - current_consumption.total_power_kwh: 63.96
  - baseline.current_timeframe.power_kwh: 172.00
  - savings: { power_saved: { kwh: "108.04", percentage: "62.81" } }
  - active_inactive: { active_hours_consumption: 57.853, ... }
  - data.length: 18
Hourly Data:
  - total_consumption: 63.959
  - hourly_data.length: 18
  - active_inactive: { ... }
=====================================
```

### If Data is Missing:

1. ✅ **Check Console** - All API responses are logged with exact field values
2. ✅ **Verify API Endpoints** - Ensure all 8 endpoints are returning data
3. ✅ **Check Field Names** - Field names must exactly match those in API responses
4. ✅ **Verify Timeframe** - Ensure date/timeframe filters are correct

---

## ✨ Visual Changes

### Before vs After

| Element | Before | After |
|---------|--------|-------|
| Report Statistics Card | Dark (#374151) | Light/White (#ffffff) |
| Stats Text Color | White/Light Gray | Dark/Gray |
| Pie Chart Data | Active/Inactive Locations | Active/Inactive Hours |
| Pie Chart Label | "Active (75%)" | "Active (90%)" (actual data) |
| Working Hours | Fixed: 240 Hrs | Calculated from API |
| Projected Saving | Calculated | From API `savings` object |

---

## ✅ Verification Checklist

- [x] Client name extracted correctly
- [x] Location name uses `loc_name` field
- [x] Address uses `loc_address` field
- [x] Total consumption uses `current_consumption.total_power_kwh`
- [x] Baseline uses `baseline_consumption.current_timeframe.power_kwh`
- [x] Projected saving uses `savings.power_saved` fields
- [x] Working hours calculated from `location_hours`
- [x] Pie chart shows active/inactive hours (not locations)
- [x] Active hours from `active_hours_consumption`
- [x] Inactive hours from `inactive_hours_consumption`
- [x] Energy chart uses `current_power_kwh` from carbon data
- [x] CO2 chart uses `current_carbon_kg` from carbon data
- [x] Summary table shows correct active/inactive consumption
- [x] Report Statistics card is light theme
- [x] All text colors appropriate for light mode
- [x] Enhanced console logging for debugging

---

## 🚀 Result

The PDF report now:
1. ✅ **Fetches data correctly** from all Client Dashboard APIs
2. ✅ **Uses exact field names** from API responses
3. ✅ **Displays accurate values** aligned with dashboard UI
4. ✅ **Shows active/inactive hours** in pie chart (not locations)
5. ✅ **Uses light theme** consistently throughout
6. ✅ **Provides detailed logging** for easy debugging
7. ✅ **Handles missing data** gracefully with fallbacks

---

## 📝 Next Steps

If you see "—" (dash) in any field:
1. Open browser console (F12)
2. Look for the detailed API logging
3. Check which API is not returning the expected field
4. Verify the field name in the API response
5. If field name differs, update the code to match

All field mappings are now based on **actual production API responses**, so the report should display real data correctly! 🎉

