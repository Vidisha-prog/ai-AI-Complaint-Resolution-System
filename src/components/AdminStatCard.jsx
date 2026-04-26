import { TrendingUp, TrendingDown } from 'lucide-react';

export const AdminStatCard = ({ label, value, icon: Icon, color, trend, trendValue }) => {
  return (
    <div 
      className="bg-surface border border-border rounded-2xl p-6 transition-all duration-300 hover:shadow-2xl hover:shadow-accent/5 group"
      style={{ borderLeftWidth: '4px', borderLeftColor: color }}
    >
      <div className="flex justify-between items-start mb-4">
        <div 
          className="p-3 rounded-xl bg-opacity-10 group-hover:scale-110 transition-transform duration-300"
          style={{ backgroundColor: `${color}20`, color: color }}
        >
          <Icon size={24} />
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${
            trend === 'up' ? 'text-success bg-success/10' : 'text-danger bg-danger/10'
          }`}>
            {trend === 'up' ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {trendValue}
          </div>
        )}
      </div>
      <div>
        <p className="text-muted text-sm font-medium mb-1">{label}</p>
        <h3 className="text-2xl font-heading font-bold text-white tabular-nums tracking-tight">
          {value}
        </h3>
      </div>
    </div>
  );
};
