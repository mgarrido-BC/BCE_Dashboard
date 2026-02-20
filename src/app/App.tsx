import { useState, useMemo } from 'react';
import { Sidebar } from './components/Sidebar';
import { DateRangePicker } from './components/DateRangePicker';
import { MetricCard } from './components/MetricCard';
import { ParameterChart } from './components/ParameterChart';
import { generateTimeSeriesData, getLatestValue } from './utils/dataGenerator';

export default function App() {
  const [dateRange, setDateRange] = useState({ start: 0, end: 180 });

  // Real-Time Sensors
  const phData = useMemo(() => generateTimeSeriesData(180, 7.5, 0.5), []);
  const tempData = useMemo(() => generateTimeSeriesData(180, 22, 3), []);
  const orpData = useMemo(() => generateTimeSeriesData(180, 350, 50), []);
  const ammoniaData = useMemo(() => generateTimeSeriesData(180, 0.5, 0.3), []);
  const salinityData = useMemo(() => generateTimeSeriesData(180, 35, 2), []);

  // Lab Analysis
  const alkalinityData = useMemo(() => generateTimeSeriesData(180, 120, 20), []);
  const calciumData = useMemo(() => generateTimeSeriesData(180, 420, 30), []);
  const magnesiumData = useMemo(() => generateTimeSeriesData(180, 1300, 100), []);
  const nitrateData = useMemo(() => generateTimeSeriesData(180, 5, 2), []);
  const phosphateData = useMemo(() => generateTimeSeriesData(180, 0.05, 0.03), []);

  // Environmental
  const tideData = useMemo(() => generateTimeSeriesData(180, 1.5, 1.2), []);
  const oceanTempData = useMemo(() => generateTimeSeriesData(180, 18, 4), []);
  const windData = useMemo(() => generateTimeSeriesData(180, 15, 8), []);
  const pressureData = useMemo(() => generateTimeSeriesData(180, 1013, 15), []);

  // Filter data based on date range
  const filteredData = (data: any[]) => 
    data.filter((_, index) => index >= dateRange.start && index <= dateRange.end);

  return (
    <div className="flex h-screen bg-[#1a1d24] text-gray-300 overflow-hidden">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-800">
          {/* Title */}
          <div>
            <h1 className="text-lg font-semibold text-gray-100 tracking-wide">BCE RESEARCH STATION</h1>
            <p className="text-xs text-gray-500 mt-0.5">Environmental Monitoring System</p>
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
              value={getLatestValue(tempData).toFixed(1)}
              unit="°C"
              color="cyan"
              data={tempData.slice(-20)}
            />
            <MetricCard 
              label="pH"
              value={getLatestValue(phData).toFixed(2)}
              unit=""
              color="yellow"
              data={phData.slice(-20)}
            />
            <MetricCard 
              label="ORP"
              value={getLatestValue(orpData).toFixed(0)}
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
            </div>
            <div className="grid grid-cols-3 gap-4">
              <ParameterChart 
                title="pH LEVEL"
                data={filteredData(phData)}
                dataKey="value"
                color="#22d3ee"
                unit="pH"
                min={6}
                max={9}
              />
              <ParameterChart 
                title="TEMPERATURE"
                data={filteredData(tempData)}
                dataKey="value"
                color="#facc15"
                unit="°C"
                min={15}
                max={30}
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
                max={2}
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
                min={350}
                max={480}
              />
              <ParameterChart 
                title="MAGNESIUM"
                data={filteredData(magnesiumData)}
                dataKey="value"
                color="#f472b6"
                unit="mg/L"
                min={1100}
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