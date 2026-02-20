import { useState, useMemo, useEffect, useCallback } from 'react';
import { Sidebar } from './components/Sidebar';
import { DateRangePicker } from './components/DateRangePicker';
import { MetricCard } from './components/MetricCard';
import { ParameterChart } from './components/ParameterChart';
import { fetchSensorData, toChartFormat, generateTimeSeriesData, getLatestValue } from './utils/apiClient';
import type { SensorDataSet } from './utils/apiClient';

export default function App() {
  const [dateRange, setDateRange] = useState({ start: 0, end: 180 });
  
  // Real sensor data from AquaPi
  const [sensorData, setSensorData] = useState<SensorDataSet | null>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [apiError, setApiError] = useState(false);

  // Fetch real data from AquaPi (via Vercel proxy)
  const loadSensorData = useCallback(async () => {
    try {
      const data = await fetchSensorData();
      if (data) {
        setSensorData(data);
        setApiError(false);
        setLastUpdate(new Date());
      } else {
        setApiError(true);
      }
    } catch {
      setApiError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch on mount + refresh every 60 seconds
  useEffect(() => {
    loadSensorData();
    const interval = setInterval(loadSensorData, 60000);
    return () => clearInterval(interval);
  }, [loadSensorData]);

  // Real-Time Sensor charts (from API, with fallback to generated data)
  const phData = useMemo(() => 
    sensorData ? toChartFormat(sensorData.ph) : generateTimeSeriesData(180, 8.2, 0.3),
    [sensorData]
  );
  const tempData = useMemo(() => 
    sensorData ? toChartFormat(sensorData.temperature) : generateTimeSeriesData(180, 26, 2),
    [sensorData]
  );
  const orpData = useMemo(() => 
    sensorData ? toChartFormat(sensorData.orp) : generateTimeSeriesData(180, 350, 50),
    [sensorData]
  );
  const ammoniaData = useMemo(() => 
    sensorData ? toChartFormat(sensorData.ammonia) : generateTimeSeriesData(180, 0.004, 0.002),
    [sensorData]
  );
  const salinityData = useMemo(() => 
    sensorData ? toChartFormat(sensorData.salinity) : generateTimeSeriesData(180, 35, 2),
    [sensorData]
  );

  // Lab Analysis (still generated - no API for these yet)
  const alkalinityData = useMemo(() => generateTimeSeriesData(180, 120, 20), []);
  const calciumData = useMemo(() => generateTimeSeriesData(180, 440, 20), []);
  const magnesiumData = useMemo(() => generateTimeSeriesData(180, 1440, 60), []);
  const nitrateData = useMemo(() => generateTimeSeriesData(180, 5, 2), []);
  const phosphateData = useMemo(() => generateTimeSeriesData(180, 0.05, 0.03), []);

  // Environmental (still generated - could wire to weather API later)
  const tideData = useMemo(() => generateTimeSeriesData(180, 1.5, 1.2), []);
  const oceanTempData = useMemo(() => generateTimeSeriesData(180, 18, 4), []);
  const windData = useMemo(() => generateTimeSeriesData(180, 15, 8), []);
  const pressureData = useMemo(() => generateTimeSeriesData(180, 1013, 15), []);

  // Filter data based on date range
  const filteredData = (data: any[]) => 
    data.filter((_, index) => index >= dateRange.start && index <= dateRange.end);

  // Latest values for header cards (real if available, fallback otherwise)
  const latestTemp = sensorData?.latest.temperature ?? getLatestValue(tempData);
  const latestPh = sensorData?.latest.ph ?? getLatestValue(phData);
  const latestOrp = sensorData?.latest.orp ?? getLatestValue(orpData);

  return (
    <div className="flex h-screen bg-[#1a1d24] text-gray-300 overflow-hidden">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
          {/* Title + Status */}
          <div>
            <h1 className="text-lg font-semibold text-gray-100 tracking-wide">BCE RESEARCH STATION</h1>
            <div className="flex items-center gap-2 mt-0.5">
              <p className="text-xs text-gray-500">Environmental Monitoring System</p>
              {/* Live indicator */}
              {sensorData && !apiError && (
                <div className="flex items-center gap-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                  <span className="text-[10px] text-green-500/70">LIVE</span>
                </div>
              )}
              {apiError && (
                <div className="flex items-center gap-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-yellow-500"></div>
                  <span className="text-[10px] text-yellow-500/70">OFFLINE</span>
                </div>
              )}
              {loading && (
                <span className="text-[10px] text-gray-600">Loading...</span>
              )}
            </div>
          </div>

          {/* Date Range Picker */}
          <div className="flex-1 max-w-md mx-8">
            <DateRangePicker 
              dateRange={dateRange} 
              onChange={setDateRange} 
              maxDays={180}
            />
          </div>

          {/* Metric Cards */}
          <div className="flex gap-3">
            <MetricCard 
              label="TEMP"
              value={latestTemp.toFixed(1)}
              unit="°C"
              color="cyan"
              data={tempData.slice(-20)}
            />
            <MetricCard 
              label="pH"
              value={latestPh.toFixed(2)}
              unit=""
              color="yellow"
              data={phData.slice(-20)}
            />
            <MetricCard 
              label="ORP"
              value={latestOrp.toFixed(0)}
              unit="mV"
              color="green"
              data={orpData.slice(-20)}
            />
          </div>
        </div>

        {/* Charts Grid */}
        <div className="flex-1 overflow-auto p-6">
          {/* Real-Time Sensors Section */}
          <div className="mb-6">
            <div className="flex items-center mb-3">
              <div className="w-1 h-4 bg-cyan-500 mr-3"></div>
              <h2 className="text-xs tracking-widest text-gray-400 uppercase">Real-Time Sensors</h2>
              {lastUpdate && (
                <span className="text-[10px] text-gray-600 ml-3">
                  Updated {lastUpdate.toLocaleTimeString()}
                </span>
              )}
            </div>
            <div className="grid grid-cols-3 gap-4">
              <ParameterChart 
                title="pH LEVEL"
                data={filteredData(phData)}
                dataKey="value"
                color="#22d3ee"
                unit="pH"
                min={7.5}
                max={8.8}
              />
              <ParameterChart 
                title="TEMPERATURE"
                data={filteredData(tempData)}
                dataKey="value"
                color="#facc15"
                unit="°C"
                min={24}
                max={28}
              />
              <ParameterChart 
                title="OXIDATION-REDUCTION POTENTIAL"
                data={filteredData(orpData)}
                dataKey="value"
                color="#e5e5e5"
                unit="mV"
                min={250}
                max={450}
              />
              <ParameterChart 
                title="AMMONIA (NH3)"
                data={filteredData(ammoniaData)}
                dataKey="value"
                color="#4ade80"
                unit="mg/L"
                min={0}
                max={0.05}
              />
              <ParameterChart 
                title="SALINITY"
                data={filteredData(salinityData)}
                dataKey="value"
                color="#22d3ee"
                unit="ppt"
                min={30}
                max={40}
              />
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-gray-800/50 my-6"></div>

          {/* Lab Analysis Section */}
          <div className="mb-6 bg-[#16181f] p-6 -mx-6">
            <div className="flex items-center mb-3">
              <div className="w-1 h-4 bg-yellow-500 mr-3"></div>
              <h2 className="text-xs tracking-widest text-gray-400 uppercase">Lab Analysis</h2>
              <span className="text-[10px] text-gray-600 ml-3">Sample data</span>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <ParameterChart 
                title="ALKALINITY"
                data={filteredData(alkalinityData)}
                dataKey="value"
                color="#4ade80"
                unit="mg/L"
                min={80}
                max={160}
              />
              <ParameterChart 
                title="CALCIUM"
                data={filteredData(calciumData)}
                dataKey="value"
                color="#a78bfa"
                unit="mg/L"
                min={400}
                max={480}
              />
              <ParameterChart 
                title="MAGNESIUM"
                data={filteredData(magnesiumData)}
                dataKey="value"
                color="#f472b6"
                unit="mg/L"
                min={1350}
                max={1500}
              />
              <ParameterChart 
                title="NITRATE (NO3)"
                data={filteredData(nitrateData)}
                dataKey="value"
                color="#fb923c"
                unit="mg/L"
                min={0}
                max={10}
              />
              <ParameterChart 
                title="PHOSPHATE (PO4)"
                data={filteredData(phosphateData)}
                dataKey="value"
                color="#22d3ee"
                unit="mg/L"
                min={0}
                max={0.15}
              />
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-gray-800/50 my-6"></div>

          {/* Environmental Section */}
          <div className="mb-6">
            <div className="flex items-center mb-3">
              <div className="w-1 h-4 bg-green-500 mr-3"></div>
              <h2 className="text-xs tracking-widest text-gray-400 uppercase">Environmental</h2>
              <span className="text-[10px] text-gray-600 ml-3">Sample data</span>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <ParameterChart 
                title="TIDE HEIGHT"
                data={filteredData(tideData)}
                dataKey="value"
                color="#60a5fa"
                unit="m"
                min={0}
                max={3.5}
              />
              <ParameterChart 
                title="OCEAN TEMPERATURE"
                data={filteredData(oceanTempData)}
                dataKey="value"
                color="#facc15"
                unit="°C"
                min={10}
                max={25}
              />
              <ParameterChart 
                title="WIND SPEED"
                data={filteredData(windData)}
                dataKey="value"
                color="#e5e5e5"
                unit="km/h"
                min={0}
                max={35}
              />
              <ParameterChart 
                title="ATMOSPHERIC PRESSURE"
                data={filteredData(pressureData)}
                dataKey="value"
                color="#4ade80"
                unit="hPa"
                min={980}
                max={1040}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
