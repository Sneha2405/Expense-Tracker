import React from "react";

const FinancialCard = ({ icon, label, value, additionalContent }) => {
  return (
    <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
      <div className="flex-1">
        <span className="text-sm text-gray-500 font-medium block">{label}</span>
        <h3 className="text-2xl font-bold text-gray-800 mt-1">{value}</h3>
        {additionalContent && <div className="mt-2">{additionalContent}</div>}
      </div>
      {icon && <div className="ml-4">{icon}</div>}
    </div>
  );
};

export default FinancialCard;
