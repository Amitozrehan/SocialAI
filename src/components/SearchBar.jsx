import React from 'react';
import { Search, X } from 'lucide-react';

export const SearchBar = ({ value, onChange, placeholder = "Search history topics, keywords..." }) => {
  return (
    <div className="relative flex-1">
      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#72383D]" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-10 pr-9 py-2.5 rounded-[18px] bg-white border border-[#72383D]/20 text-[#322D29] text-sm placeholder-[#7A6E65]/60 focus:outline-none focus:border-[#72383D] focus:ring-2 focus:ring-[#72383D]/20 transition-all font-sans"
      />
      {value && (
        <button
          onClick={() => onChange('')}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A6E65] hover:text-[#322D29]"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
