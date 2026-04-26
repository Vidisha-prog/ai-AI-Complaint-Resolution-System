export const Badge = ({ type, value }) => {
  const getStyle = () => {
    switch (type) {
      case 'priority':
        return value === 'HIGH' ? 'bg-orange text-white' : 'bg-success text-black';
      case 'status':
        return value === 'Pending' ? 'bg-warning text-black' 
             : value === 'In Progress' ? 'bg-accent text-white' 
             : 'bg-success text-black';
      case 'category':
        return value === 'maintenance' ? 'bg-[#3b82f6] text-white' 
             : value === 'electricity' ? 'bg-warning text-black' 
             : 'bg-success text-black';
      default:
        return 'bg-muted text-white';
    }
  };

  return (
    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStyle()}`}>
      {value}
    </span>
  );
};
