import React from 'react';
import { motion } from 'framer-motion';

export const DashboardCard = ({ title, value, subtitle, icon: Icon, trend }) => {
  return (
    <motion.div
      whileHover={{ y: -3 }}
      className="p-6 rounded-[18px] bg-white border border-[#72383D]/15 shadow-sm hover:shadow-soft transition-all duration-300"
    >
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-bold uppercase tracking-wider text-[#7A6E65]">
          {title}
        </span>
        <div className="p-2.5 rounded-[14px] bg-[#EFE9E1] text-[#72383D] border border-[#72383D]/15 shadow-sm">
          <Icon className="w-5 h-5 text-[#72383D]" />
        </div>
      </div>

      <div className="flex items-baseline justify-between">
        <h3 className="text-2xl sm:text-3xl font-serif font-extrabold text-[#322D29] tracking-tight">
          {value}
        </h3>
        {trend && (
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#AC9C8D]/20 text-[#322D29] border border-[#AC9C8D]/30">
            {trend}
          </span>
        )}
      </div>

      {subtitle && (
        <p className="mt-1.5 text-xs text-[#7A6E65] font-sans">
          {subtitle}
        </p>
      )}
    </motion.div>
  );
};
