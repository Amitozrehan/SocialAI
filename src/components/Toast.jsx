import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useContent } from '../context/ContentContext';

export const Toast = () => {
  const { toast, clearToast } = useContent();

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        clearToast();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  if (!toast) return null;

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-[#4CAF50] flex-shrink-0" />,
    error: <AlertCircle className="w-5 h-5 text-[#E53935] flex-shrink-0" />,
    info: <Info className="w-5 h-5 text-[#72383D] flex-shrink-0" />,
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-5 py-4 bg-white text-[#322D29] rounded-[18px] shadow-soft-lg border border-[#72383D]/25 min-w-[300px] max-w-md font-sans"
      >
        {icons[toast.type] || icons.info}
        <p className="text-sm font-semibold flex-1">{toast.message}</p>
        <button
          onClick={clearToast}
          className="text-[#7A6E65] hover:text-[#322D29] transition-colors p-1 rounded-[12px] hover:bg-[#EFE9E1]"
        >
          <X className="w-4 h-4" />
        </button>
      </motion.div>
    </AnimatePresence>
  );
};
