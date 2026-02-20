import { Activity, Droplets, Thermometer, Wind, Database, Settings } from 'lucide-react';

export function Sidebar() {
  const icons = [
    { Icon: Activity, active: true },
    { Icon: Droplets, active: false },
    { Icon: Thermometer, active: false },
    { Icon: Wind, active: false },
    { Icon: Database, active: false },
    { Icon: Settings, active: false },
  ];

  return (
    <div className="w-16 bg-[#13151a] border-r border-gray-800 flex flex-col items-center py-6 gap-6">
      {/* Logo */}
      <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-cyan-700 flex items-center justify-center">
        <span className="text-xs font-bold text-white">BCE</span>
      </div>

      {/* Icons */}
      <div className="flex flex-col gap-4 mt-4">
        {icons.map(({ Icon, active }, index) => (
          <button
            key={index}
            className={`w-10 h-10 flex items-center justify-center transition-colors ${
              active 
                ? 'bg-cyan-500/20 text-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.5)]' 
                : 'text-gray-600 hover:text-gray-400'
            }`}
          >
            <Icon size={20} />
          </button>
        ))}
      </div>
    </div>
  );
}
