export const StatCard = ({ label, value, color, icon: Icon }) => {
  return (
    <div className={`p-6 rounded-xl border border-border bg-surface flex items-center justify-between`}>
      <div>
        <p className="text-muted text-sm font-medium mb-1">{label}</p>
        <h3 className="text-3xl font-heading font-bold text-white">{value}</h3>
      </div>
      {Icon && (
        <div className={`p-3 rounded-lg flex items-center justify-center`} style={{ backgroundColor: `${color}15`, color: color }}>
          <Icon size={24} />
        </div>
      )}
    </div>
  );
};
