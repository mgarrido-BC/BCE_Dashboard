import { AreaChart, Area, ResponsiveContainer } from 'recharts';

interface MetricCardProps {
  label: string;
  value: string;
  unit: string;
  color: 'cyan' | 'yellow' | 'green';
  data: { day: number; value: number }[];
}

const colorMap = {
  cyan: {
    text: 'text-cyan-400',
    chart: '#22d3ee',
    glow: 'shadow-[0_0_20px_rgba(34,211,238,0.3)]'
  },
  yellow: {
    text: 'text-yellow-400',
    chart: '#facc15',
    glow: 'shadow-[0_0_20px_rgba(250,204,21,0.3)]'
  },
  green: {
    text: 'text-green-400',
    chart: '#4ade80',
    glow: 'shadow-[0_0_20px_rgba(74,222,128,0.3)]'
  }
};

export function MetricCard({ label, value, unit, color, data }: MetricCardProps) {
  const colors = colorMap[color];

  return (
    <div className={`bg-[#13151a] border border-gray-800 px-4 py-3 min-w-[140px] relative overflow-hidden ${colors.glow}`}>
      {/* Background sparkline */}
      <div className="absolute inset-0 opacity-20">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <Area 
              type="monotone" 
              dataKey="value" 
              stroke="none" 
              fill={colors.chart}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Content */}
      <div className="relative">
        <div className="text-[10px] text-gray-500 tracking-wider mb-1">{label}</div>
        <div className={`text-2xl font-mono ${colors.text}`}>
          {value}
          <span className="text-sm ml-1">{unit}</span>
        </div>
      </div>
    </div>
  );
}
