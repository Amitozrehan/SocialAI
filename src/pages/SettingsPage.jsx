import React from 'react';
import { SettingsForm } from '../components/SettingsForm';
import { Settings as SettingsIcon } from 'lucide-react';

export const SettingsPage = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      
      {/* Page Header */}
      <div className="border-b border-[#72383D]/15 pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D1C7BD]/50 text-[#322D29] text-xs font-bold uppercase tracking-wider mb-2">
          <SettingsIcon className="w-3.5 h-3.5 text-[#72383D]" />
          <span>System & Preferences</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#322D29] tracking-tight">
          Application Settings
        </h1>
        <p className="text-sm text-[#7A6E65] mt-1 font-sans">
          Customize UI theme, default language, AI model selection, and n8n webhook parameters.
        </p>
      </div>

      {/* Settings Form */}
      <SettingsForm />

    </div>
  );
};
