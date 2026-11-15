import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Wand2 } from 'lucide-react';

export const LoadingSpinner = ({ label = "AI is crafting your social media content..." }) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-white rounded-[18px] border border-[#72383D]/15 shadow-sm min-h-[380px]">
      
      {/* Animated Glowing Ring & Icon */}
      <div className="relative mb-6">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
          className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#72383D] via-[#AC9C8D] to-[#D1C7BD] p-1 shadow-soft"
        >
          <div className="w-full h-full bg-white rounded-full flex items-center justify-center">
            <Wand2 className="w-8 h-8 text-[#72383D]" />
          </div>
        </motion.div>

        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute -top-1 -right-1 p-1.5 rounded-full bg-[#AC9C8D] text-white shadow-sm"
        >
          <Sparkles className="w-4 h-4" />
        </motion.div>
      </div>

      <motion.h3
        animate={{ opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 1.5, repeat: Infinity }}
        className="text-lg font-serif font-bold text-[#322D29] mb-2"
      >
        {label}
      </motion.h3>

      <p className="text-xs sm:text-sm text-[#7A6E65] max-w-sm mb-6 font-sans">
        Analyzing tone, audience demographics, and optimizing character counts across platforms...
      </p>

      {/* Shimmer Progress bar */}
      <div className="w-full max-w-xs h-2 bg-[#EFE9E1] rounded-full overflow-hidden relative border border-[#72383D]/20">
        <motion.div
          initial={{ x: '-100%' }}
          animate={{ x: '100%' }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
          className="w-1/2 h-full bg-gradient-to-r from-[#72383D] to-[#D1C7BD] rounded-full shadow-sm"
        />
      </div>

    </div>
  );
};
