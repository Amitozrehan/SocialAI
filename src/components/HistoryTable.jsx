import React, { useState } from 'react';
import { Eye, Trash2, Calendar, Target, Smile, ChevronLeft, ChevronRight, Inbox, X, Copy, Check, FileDown, Image as ImageIcon } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { SearchBar } from './SearchBar';
import { FilterDropdown } from './FilterDropdown';
import { exportToPDF } from '../utils/pdfExport';
import { motion, AnimatePresence } from 'framer-motion';

export const HistoryTable = () => {
  const { history, handleDeleteHistoryItem, showToast } = useContent();
  const [searchTerm, setSearchTerm] = useState('');
  const [toneFilter, setToneFilter] = useState('All');
  const [audienceFilter, setAudienceFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [copiedKey, setCopiedKey] = useState(null);

  const itemsPerPage = 5;

  const toneOptions = ['Professional', 'Educational', 'Friendly', 'Funny', 'Inspirational', 'Promotional', 'Storytelling'];
  const audienceOptions = ['Students', 'Developers', 'Business Owners', 'Teachers', 'Parents', 'Healthcare', 'Marketing', 'Startup Founders'];

  // Filter items
  const filteredHistory = history.filter((item) => {
    const matchesSearch =
      item.topic.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.audience.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.tone.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesTone = toneFilter === 'All' || item.tone === toneFilter;
    const matchesAudience = audienceFilter === 'All' || item.audience === audienceFilter;

    return matchesSearch && matchesTone && matchesAudience;
  });

  // Pagination
  const totalPages = Math.ceil(filteredHistory.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedData = filteredHistory.slice(startIndex, startIndex + itemsPerPage);

  const handleCopyText = (key, text) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    showToast('Copied content block to clipboard', 'success');
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleExportPDF = (record) => {
    exportToPDF(record);
    showToast('Preparing PDF export...', 'info');
  };

  return (
    <div className="space-y-6 font-sans">
      
      {/* Top Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 p-4 rounded-[18px] bg-white border border-[#72383D]/15 shadow-sm">
        <SearchBar value={searchTerm} onChange={setSearchTerm} />

        <div className="flex items-center gap-3">
          <FilterDropdown
            label="Tone"
            value={toneFilter}
            onChange={setToneFilter}
            options={toneOptions}
          />
          <FilterDropdown
            label="Audience"
            value={audienceFilter}
            onChange={setAudienceFilter}
            options={audienceOptions}
          />
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-hidden rounded-[18px] bg-white border border-[#72383D]/15 shadow-sm">
        {paginatedData.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#72383D]/15 bg-[#EFE9E1] text-[11px] font-bold uppercase tracking-wider text-[#322D29]">
                  <th className="py-4 px-5">Date</th>
                  <th className="py-4 px-5">Topic</th>
                  <th className="py-4 px-5">Audience</th>
                  <th className="py-4 px-5">Tone</th>
                  <th className="py-4 px-5">Status</th>
                  <th className="py-4 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#72383D]/15 text-sm">
                {paginatedData.map((row) => {
                  const imgUrl = row.generatedContent?.mediaUrl || row.generatedContent?.imageUrl;
                  return (
                    <tr
                      key={row.id}
                      className="hover:bg-[#EFE9E1]/60 transition-colors"
                    >
                      <td className="py-4 px-5 font-mono text-xs text-[#7A6E65] whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-3.5 h-3.5 text-[#72383D]" />
                          <span>{row.date}</span>
                        </div>
                      </td>

                      <td className="py-4 px-5 font-bold text-[#322D29] max-w-xs">
                        <div className="flex items-center gap-3">
                          {imgUrl ? (
                            <img
                              src={imgUrl}
                              alt={row.topic}
                              className="w-10 h-10 rounded-[12px] object-cover border border-[#72383D]/20 shrink-0 shadow-sm"
                              loading="lazy"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-[12px] bg-[#EFE9E1] border border-[#72383D]/15 flex items-center justify-center text-[#72383D] shrink-0">
                              <ImageIcon className="w-5 h-5" />
                            </div>
                          )}
                          <span className="truncate font-serif">{row.topic}</span>
                        </div>
                      </td>

                      <td className="py-4 px-5 text-[#322D29]">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[12px] bg-[#D1C7BD]/50 text-xs font-semibold">
                          <Target className="w-3 h-3 text-[#72383D]" />
                          {row.audience}
                        </span>
                      </td>

                      <td className="py-4 px-5 text-[#322D29]">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[12px] bg-[#AC9C8D]/20 text-xs font-semibold">
                          <Smile className="w-3 h-3 text-[#AC9C8D]" />
                          {row.tone}
                        </span>
                      </td>

                      <td className="py-4 px-5">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#AC9C8D]/20 text-[#322D29] text-xs font-bold border border-[#AC9C8D]/30">
                          ● {row.status}
                        </span>
                      </td>

                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleExportPDF(row)}
                            className="p-2 rounded-[12px] text-[#72383D] hover:bg-[#EFE9E1] transition-colors"
                            title="Export PDF"
                          >
                            <FileDown className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => setSelectedRecord(row)}
                            className="flex items-center gap-1 px-3 py-1.5 rounded-[12px] bg-[#72383D] text-white hover:bg-[#5F2E32] text-xs font-bold transition-colors shadow-sm"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>View</span>
                          </button>

                          <button
                            onClick={() => handleDeleteHistoryItem(row.id)}
                            className="p-2 rounded-[12px] text-[#7A6E65] hover:text-[#E53935] hover:bg-[#E53935]/10 transition-colors"
                            title="Delete Record"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          /* Empty State */
          <div className="p-12 text-center flex flex-col items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-[#EFE9E1] flex items-center justify-center text-[#72383D] mb-4">
              <Inbox className="w-8 h-8" />
            </div>
            <h4 className="text-base font-serif font-bold text-[#322D29]">No records found</h4>
            <p className="text-xs text-[#7A6E65] mt-1 max-w-sm">
              Try adjusting your search criteria or generate new social media content.
            </p>
          </div>
        )}

        {/* Table Footer / Pagination */}
        {filteredHistory.length > 0 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-[#72383D]/15 bg-[#EFE9E1]/50 text-xs text-[#7A6E65]">
            <span>
              Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredHistory.length)} of {filteredHistory.length} records
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-[12px] border border-[#72383D]/20 bg-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#EFE9E1] transition-colors"
              >
                <ChevronLeft className="w-4 h-4 text-[#322D29]" />
              </button>
              <span className="font-bold text-[#322D29]">
                Page {currentPage} of {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-[12px] border border-[#72383D]/20 bg-white disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#EFE9E1] transition-colors"
              >
                <ChevronRight className="w-4 h-4 text-[#322D29]" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Record View Modal Drawer */}
      <AnimatePresence>
        {selectedRecord && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#322D29]/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-3xl max-h-[85vh] overflow-y-auto p-6 sm:p-8 rounded-[18px] bg-white border border-[#72383D]/20 shadow-soft-lg space-y-6 text-[#322D29]"
            >
              <div className="flex items-center justify-between border-b border-[#72383D]/15 pb-4">
                <div>
                  <span className="text-xs font-bold text-[#72383D] uppercase tracking-wider">
                    {selectedRecord.date}
                  </span>
                  <h2 className="text-xl font-serif font-bold text-[#322D29] mt-1">
                    {selectedRecord.topic}
                  </h2>
                </div>
                <button
                  onClick={() => setSelectedRecord(null)}
                  className="p-2 rounded-[14px] bg-[#EFE9E1] hover:bg-[#D1C7BD]/40 text-[#322D29] transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="px-3 py-1 rounded-full bg-[#D1C7BD]/50 text-[#322D29] font-bold">
                    Audience: {selectedRecord.audience}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-[#AC9C8D]/20 text-[#322D29] font-bold">
                    Tone: {selectedRecord.tone}
                  </span>
                </div>

                <button
                  onClick={() => handleExportPDF(selectedRecord)}
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-[14px] bg-[#AC9C8D] hover:bg-[#99897A] text-white text-xs font-bold transition-all shadow-sm"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  <span>Export PDF</span>
                </button>
              </div>

              {/* Media Preview in Modal */}
              {(selectedRecord.generatedContent?.mediaUrl || selectedRecord.generatedContent?.imageUrl) && (
                <div className="rounded-[18px] overflow-hidden border border-[#72383D]/20 bg-[#322D29]">
                  {selectedRecord.generatedContent?.mediaType === 'video' ? (
                    <video
                      src={selectedRecord.generatedContent.mediaUrl || selectedRecord.generatedContent.imageUrl}
                      controls
                      className="w-full max-h-72 object-contain"
                    />
                  ) : (
                    <img
                      src={selectedRecord.generatedContent.mediaUrl || selectedRecord.generatedContent.imageUrl}
                      alt={selectedRecord.topic}
                      className="w-full max-h-72 object-cover"
                    />
                  )}
                </div>
              )}

              {/* Output Content Items */}
              <div className="space-y-4 pt-2">
                {Object.entries(selectedRecord.generatedContent).map(([key, val]) => {
                  if (key === 'imageUrl' || key === 'mediaUrl' || key === 'mediaType') return null;
                  return (
                    <div key={key} className="p-4 rounded-[18px] bg-[#EFE9E1] border border-[#72383D]/15">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#72383D]">
                          {key.replace(/([A-Z])/g, ' $1')}
                        </span>
                        <button
                          onClick={() => handleCopyText(key, typeof val === 'object' ? JSON.stringify(val) : String(val))}
                          className="flex items-center gap-1 text-xs font-bold text-[#72383D] hover:underline"
                        >
                          {copiedKey === key ? <Check className="w-3.5 h-3.5 text-[#AC9C8D]" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedKey === key ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                      <p className="text-xs sm:text-sm text-[#322D29] whitespace-pre-wrap leading-relaxed font-sans">
                        {typeof val === 'object' ? JSON.stringify(val, null, 2) : String(val)}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="pt-4 flex justify-end">
                <button
                  onClick={() => setSelectedRecord(null)}
                  className="px-6 py-2.5 rounded-[18px] bg-[#72383D] hover:bg-[#5F2E32] text-white text-sm font-bold shadow-sm transition-colors"
                >
                  Close Preview
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
