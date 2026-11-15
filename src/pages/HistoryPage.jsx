import React from 'react';
import { HistoryTable } from '../components/HistoryTable';
import { History as HistoryIcon, Download } from 'lucide-react';
import { useContent } from '../context/ContentContext';

export const HistoryPage = () => {
  const { history, showToast } = useContent();

  const handleExportCSV = () => {
    if (history.length === 0) {
      showToast('No history records to export.', 'info');
      return;
    }

    const headers = ["ID", "Date", "Topic", "Audience", "Tone", "Status"];
    const rows = history.map(h => [h.id, h.date, `"${h.topic}"`, h.audience, h.tone, h.status]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `social_ai_history_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showToast('Exported generation history to CSV!', 'success');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#72383D]/15 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D1C7BD]/50 text-[#322D29] text-xs font-bold uppercase tracking-wider mb-2">
            <HistoryIcon className="w-3.5 h-3.5 text-[#72383D]" />
            <span>Generation Logs</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#322D29] tracking-tight">
            History Archives
          </h1>
          <p className="text-sm text-[#7A6E65] mt-1 font-sans">
            Search, view, filter, and export all past AI social media content outputs.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="flex items-center gap-2 px-4 py-2.5 rounded-[18px] bg-[#AC9C8D] hover:bg-[#99897A] text-white font-bold text-xs sm:text-sm shadow-sm transition-colors"
        >
          <Download className="w-4 h-4 text-white" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* History Table Component */}
      <HistoryTable />

    </div>
  );
};
