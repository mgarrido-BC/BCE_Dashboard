import { LineChart, Line, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Tooltip } from 'recharts';

interface ParameterChartProps {
  title: string;
  data: { day: number; value: number }[];
  dataKey: string;
  color: string;
  unit: string;
  min: number;
  max: number;
}

export function ParameterChart({ title, data, dataKey, color, unit, min, max }: ParameterChartProps) {
  const formatDate = (day: number) => {
    const date = new Date(2025, 7, 20);
    date.setDate(date.getDate() - (180 - day));
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="bg-[#13151a] border border-gray-800 p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xs tracking-wider text-gray-400">{title}</h3>
        <div className="flex items-center gap-3">
          <div className="text-xs text-gray-600">
            MIN: <span className="text-gray-400">{Math.min(...data.map(d => d.value)).toFixed(2)}</span>
          </div>
          <div className="text-xs text-gray-600">
            MAX: <span className="text-gray-400">{Math.max(...data.map(d => d.value)).toFixed(2)}</span>
          </div>
          <div className="text-xs text-gray-600">
            AVG: <span className="text-gray-400">{(data.reduce((acc, d) => acc + d.value, 0) / data.length).toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Chart */}
      <ResponsiveContainer width="100%" height={180}>
        <LineChart data={data} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
          <CartesianGrid 
            strokeDasharray="3 3" 
            stroke="#2a2d35" 
            vertical={false}
          />
          <XAxis 
            dataKey="day" 
            stroke="#4a5568"
            tick={{ fill: '#6b7280', fontSize: 10 }}
            tickFormatter={formatDate}
            interval={Math.floor(data.length / 6)}
          />
          <YAxis 
            stroke="#4a5568"
            tick={{ fill: '#6b7280', fontSize: 10 }}
            domain={[min, max]}
            tickFormatter={(value) => value.toFixed(1)}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#13151a', 
              border: '1px solid #374151',
              borderRadius: '0px',
              fontSize: '12px'
            }}
            labelStyle={{ color: '#9ca3af' }}
            itemStyle={{ color: color }}
            formatter={(value: any) => [`${value.toFixed(2)} ${unit}`, title]}
            labelFormatter={formatDate}
          />
          <Line 
            type="monotone" 
            dataKey={dataKey} 
            stroke={color} 
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}