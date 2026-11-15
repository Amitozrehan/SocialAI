import React from 'react';
import { Filter } from 'lucide-react';

export const FilterDropdown = ({ label, value, onChange, options }) => {
  return (
    <div className="relative inline-flex items-center gap-2">
      <div className="relative">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="appearance-none pl-9 pr-8 py-2.5 rounded-[18px] bg-white border border-[#72383D]/20 text-[#322D29] text-xs font-bold focus:outline-none focus:border-[#72383D] focus:ring-2 focus:ring-[#72383D]/20 cursor-pointer transition-all font-sans"
        >
          <option value="All">{label}: All</option>
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#72383D] pointer-events-none" />
      </div>
    </div>
  );
};
