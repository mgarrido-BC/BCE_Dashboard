// Fetches real sensor data from your AquaPi via the Vercel proxy.
// Replaces the fake data from dataGenerator.ts.

export interface SensorReading {
  timestamp: string;
  value: number;
}

export interface SensorDataSet {
  // Real-time sensors (from AquaPi)
  ph: SensorReading[];
  temperature: SensorReading[];
  orp: SensorReading[];
  ammonia: SensorReading[];
  salinity: SensorReading[];
  // Latest values for the header cards
  latest: {
    ph: number;
    temperature: number;
    orp: number;
    ammonia: number;
    salinity: number;
  };
}

// Transform API readings into chart-ready format: { day: number, value: number }[]
function toChartData(readings: SensorReading[]): { day: number; value: number }[] {
  if (readings.length === 0) return [];
  
  return readings.map((r, index) => ({
    day: index,
    value: r.value,
  }));
}

export async function fetchSensorData(): Promise<SensorDataSet | null> {
  try {
    // Call the Vercel proxy (which adds Cloudflare headers server-side)
    const response = await fetch('/api/sensors?endpoint=sensors/all');
    
    if (!response.ok) {
      console.error(`API error: ${response.status}`);
      return null;
    }
    
    const data = await response.json();
    const readings = data.readings || [];
    
    if (readings.length === 0) {
      console.warn('No readings from API');
      return null;
    }

    // Separate by sensor device
    // SUD-1 = Seneye (pH, temperature, ammonia, PAR, light)
    // SUD-2 = Kactoily (ORP, conductivity/salinity)
    const seneye = readings
      .filter((r: any) => r.sensor_id === 'SUD-1')
      .sort((a: any, b: any) => new Date(a.real_timestamp).getTime() - new Date(b.real_timestamp).getTime());
    
    const kactoily = readings
      .filter((r: any) => r.sensor_id === 'SUD-2')
      .sort((a: any, b: any) => new Date(a.real_timestamp).getTime() - new Date(b.real_timestamp).getTime());

    // Extract time series for each parameter
    const phSeries = seneye
      .filter((r: any) => r.ph != null)
      .map((r: any) => ({ timestamp: r.real_timestamp, value: parseFloat(r.ph) }));
    
    const tempSeries = seneye
      .filter((r: any) => r.temperature_c != null)
      .map((r: any) => ({ timestamp: r.real_timestamp, value: parseFloat(r.temperature_c) }));
    
    const ammoniaSeries = seneye
      .filter((r: any) => r.ammonia_mg_l != null)
      .map((r: any) => ({ timestamp: r.real_timestamp, value: parseFloat(r.ammonia_mg_l) }));
    
    const orpSeries = kactoily
      .filter((r: any) => r.orp != null)
      .map((r: any) => ({ timestamp: r.real_timestamp, value: parseFloat(r.orp) }));
    
    // Salinity: try salinity field first, fall back to electrical_conductivity
    const salinitySeries = kactoily
      .filter((r: any) => r.salinity != null || r.electrical_conductivity != null)
      .map((r: any) => ({
        timestamp: r.real_timestamp,
        value: parseFloat(r.salinity ?? r.electrical_conductivity),
      }));

    // Get latest values (last reading from each sensor)
    const lastSeneye = seneye[seneye.length - 1];
    const lastKactoily = kactoily[kactoily.length - 1];

    return {
      ph: phSeries,
      temperature: tempSeries,
      orp: orpSeries,
      ammonia: ammoniaSeries,
      salinity: salinitySeries,
      latest: {
        ph: lastSeneye ? parseFloat(lastSeneye.ph ?? '8.2') : 8.2,
        temperature: lastSeneye ? parseFloat(lastSeneye.temperature_c ?? '26') : 26,
        orp: lastKactoily ? parseFloat(lastKactoily.orp ?? '350') : 350,
        ammonia: lastSeneye ? parseFloat(lastSeneye.ammonia_mg_l ?? '0') : 0,
        salinity: lastKactoily ? parseFloat(lastKactoily.salinity ?? lastKactoily.electrical_conductivity ?? '35') : 35,
      },
    };
  } catch (error) {
    console.error('Failed to fetch sensor data:', error);
    return null;
  }
}

// Convert SensorReading[] to the { day, value }[] format charts expect
export function toChartFormat(readings: SensorReading[]): { day: number; value: number }[] {
  return toChartData(readings);
}

// Keep the old generators as fallback for lab/environmental data (no API yet)
export function generateTimeSeriesData(days: number, baseValue: number, variance: number) {
  const data = [];
  let currentValue = baseValue;
  
  for (let i = 0; i < days; i++) {
    const change = (Math.random() - 0.5) * variance * 0.3;
    const trend = Math.sin(i / 30) * variance * 0.2;
    currentValue = currentValue + change + trend;
    currentValue = Math.max(baseValue - variance * 2, Math.min(baseValue + variance * 2, currentValue));
    
    data.push({ day: i, value: currentValue });
  }
  
  return data;
}

export function getLatestValue(data: { day: number; value: number }[]) {
  return data[data.length - 1]?.value || 0;
}
