import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

export const FeatureCard = ({ icon: Icon, title, description, color, onClick }) => {
  return (
    <motion.div
      whileHover={{ y: -6, scale: 1.01 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      onClick={onClick}
      className="group cursor-pointer p-7 rounded-[18px] bg-white border border-[#72383D]/15 shadow-sm hover:shadow-soft-lg transition-all duration-300 flex flex-col justify-between"
    >
      <div>
        <div className="w-12 h-12 rounded-[14px] flex items-center justify-center mb-5 bg-[#EFE9E1] border border-[#72383D]/15 group-hover:bg-[#72383D] group-hover:border-[#72383D] transition-all duration-300 shadow-sm">
          <Icon className="w-6 h-6 text-[#72383D] group-hover:text-white transition-colors duration-300" />
        </div>
        <h3 className="text-lg font-serif font-bold text-[#322D29] mb-2 group-hover:text-[#72383D] transition-colors">
          {title}
        </h3>
        <p className="text-sm text-[#7A6E65] leading-relaxed font-sans">
          {description}
        </p>
      </div>

      <div className="mt-6 flex items-center gap-2 text-xs font-bold text-[#72383D] group-hover:text-[#5F2E32] group-hover:translate-x-1 transition-all duration-200">
        <span>Try Generator</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </div>
    </motion.div>
  );
};
