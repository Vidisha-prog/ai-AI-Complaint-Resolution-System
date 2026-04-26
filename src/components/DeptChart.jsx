export const DeptChart = ({ complaints }) => {
  const depts = {
    'Water Department': 0,
    'Electrical Department': 0,
    'Sanitation Department': 0
  };

  complaints.forEach(c => {
    if (depts[c.department] !== undefined) {
      depts[c.department]++;
    }
  });

  const max = Math.max(...Object.values(depts), 1); 

  const getBarColor = (dept) => {
    if (dept.includes('Water')) return 'bg-[#3b82f6]';
    if (dept.includes('Electrical')) return 'bg-[#eab308]';
    return 'bg-[#22c55e]';
  };

  return (
    <div className="space-y-4">
      {Object.entries(depts).map(([dept, count]) => {
        const percentage = Math.round((count / max) * 100);
        return (
          <div key={dept}>
            <div className="flex justify-between text-sm mb-1">
              <span className="text-[#e8e8f0]">{dept}</span>
              <span className="font-bold">{count}</span>
            </div>
            <div className="w-full bg-border rounded-full h-2">
              <div
                className={`h-2 rounded-full ${getBarColor(dept)} transition-all duration-500`}
                style={{ width: `${percentage}%` }}
              ></div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
