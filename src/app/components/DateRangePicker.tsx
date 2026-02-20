import { useState, useEffect } from 'react';

interface DateRangePickerProps {
  dateRange: { start: number; end: number };
  onChange: (range: { start: number; end: number }) => void;
  maxDays: number;
}

export function DateRangePicker({ dateRange, onChange, maxDays }: DateRangePickerProps) {
  const [localRange, setLocalRange] = useState(dateRange);

  useEffect(() => {
    setLocalRange(dateRange);
  }, [dateRange]);

  const handleStartChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const start = parseInt(e.target.value);
    const newRange = { start, end: Math.max(start, localRange.end) };
    setLocalRange(newRange);
    onChange(newRange);
  };

  const handleEndChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const end = parseInt(e.target.value);
    const newRange = { start: Math.min(localRange.start, end), end };
    setLocalRange(newRange);
    onChange(newRange);
  };

  const formatDate = (days: number) => {
    const date = new Date(2025, 7, 20); // Aug 20, 2025 as baseline
    date.setDate(date.getDate() - (maxDays - days));
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="bg-[#13151a] border border-gray-800 px-4 py-3">
      <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
        <span>{formatDate(localRange.start)}</span>
        <span className="text-gray-600">DATE RANGE</span>
        <span>{formatDate(localRange.end)}</span>
      </div>
      
      {/* Dual Slider */}
      <div className="relative h-1 bg-gray-800">
        {/* Active range highlight */}
        <div 
          className="absolute h-full bg-cyan-500/50"
          style={{
            left: `${(localRange.start / maxDays) * 100}%`,
            width: `${((localRange.end - localRange.start) / maxDays) * 100}%`
          }}
        />
        
        {/* Start slider */}
        <input
          type="range"
          min="0"
          max={maxDays}
          value={localRange.start}
          onChange={handleStartChange}
          className="absolute w-full h-1 appearance-none bg-transparent pointer-events-auto cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-cyan-400 [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-cyan-300 [&::-webkit-slider-thumb]:shadow-[0_0_8px_rgba(34,211,238,0.6)] [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:h-3 [&::-moz-range-thumb]:bg-cyan-400 [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-cyan-300 [&::-moz-range-thumb]:shadow-[0_0_8px_rgba(34,211,238,0.6)] [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full"
        />
        
        {/* End slider */}
        <input
          type="range"
          min="0"
          max={maxDays}
          value={localRange.end}
          onChange={handleEndChange}
          className="absolute w-full h-1 appearance-none bg-transparent pointer-events-auto cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-cyan-400 [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-cyan-300 [&::-webkit-slider-thumb]:shadow-[0_0_8px_rgba(34,211,238,0.6)] [&::-webkit-slider-thumb]:cursor-pointer [&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:h-3 [&::-moz-range-thumb]:bg-cyan-400 [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-cyan-300 [&::-moz-range-thumb]:shadow-[0_0_8px_rgba(34,211,238,0.6)] [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full"
        />
      </div>
    </div>
  );
}
