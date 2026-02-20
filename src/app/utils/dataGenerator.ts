// Generate realistic time series data with some variation
export function generateTimeSeriesData(days: number, baseValue: number, variance: number) {
  const data = [];
  let currentValue = baseValue;
  
  for (let i = 0; i < days; i++) {
    // Add some random walk with trend
    const change = (Math.random() - 0.5) * variance * 0.3;
    const trend = Math.sin(i / 30) * variance * 0.2; // Seasonal variation
    currentValue = currentValue + change + trend;
    
    // Keep within reasonable bounds
    currentValue = Math.max(baseValue - variance * 2, Math.min(baseValue + variance * 2, currentValue));
    
    data.push({
      day: i,
      value: currentValue
    });
  }
  
  return data;
}

export function getLatestValue(data: { day: number; value: number }[]) {
  return data[data.length - 1]?.value || 0;
}
