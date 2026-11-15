import React from 'react';
import { Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { motion } from 'framer-motion';

export const ThemeToggle = () => {
  const { theme } = useTheme();

  return (
    <div
      className="relative p-2.5 rounded-[18px] bg-white border border-[#72383D]/20 text-[#72383D] shadow-sm flex items-center justify-center"
      title="Light Mode Active"
    >
      <motion.div
        key={theme}
        initial={{ rotate: -90, opacity: 0, scale: 0.8 }}
        animate={{ rotate: 0, opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
      >
        <Sun className="w-4 h-4 text-[#72383D]" />
      </motion.div>
    </div>
  );
};
