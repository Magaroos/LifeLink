import React from 'react';

interface StatCardProps {
  icon: React.ReactElement;
  title: string;
  value: string;
  change?: string;
  changeType?: 'increase' | 'decrease';
}

const StatCard: React.FC<StatCardProps> = ({ icon, title, value, change, changeType }) => {
  const changeColor = changeType === 'increase' ? 'text-green-500' : 'text-red-500';
  const iconBg = changeType === 'increase' ? 'bg-green-100' : 'bg-red-100';
  const iconColor = changeType === 'increase' ? 'text-green-600' : 'text-red-600';

  return (
    <div className="bg-white p-6 rounded-lg shadow-md flex items-center">
      <div className={`flex items-center justify-center h-12 w-12 rounded-full ${iconBg} mr-4`}>
        {React.cloneElement(icon as React.ReactElement<{ className?: string }>, { className: `h-6 w-6 ${iconColor}` })}
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className="flex items-baseline">
            <p className="text-2xl font-bold text-slate-800">{value}</p>
            {change && (
                <span className={`ml-2 text-sm font-semibold ${changeColor}`}>{change}</span>
            )}
        </div>
      </div>
    </div>
  );
};

export default StatCard;