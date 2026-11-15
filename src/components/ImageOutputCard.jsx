import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Image as ImageIcon, Download, RefreshCw, ChevronDown, ChevronUp, Sparkles, Loader2 } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { apiService } from '../services/api';

export const ImageOutputCard = ({ imageUrl, imagePrompt, topic }) => {
  const { handleRegenerateImage, isRegeneratingImage, showToast } = useContent();
  const [isPromptExpanded, setIsPromptExpanded] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const cleanTopic = topic ? topic.trim() : 'ai-generated-image';
  const fileName = `${cleanTopic.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;

  const handleDownload = async () => {
    if (!imageUrl) return;
    setIsDownloading(true);
    try {
      await apiService.downloadImage(imageUrl, fileName);
      showToast(`Downloaded ${fileName}!`, 'success');
    } catch (e) {
      showToast('Failed to download image.', 'error');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleRegenerate = async () => {
    if (isRegeneratingImage) return;
    setImageLoaded(false);
    await handleRegenerateImage(imagePrompt, cleanTopic);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-5 sm:p-6 rounded-[18px] bg-white border border-[#72383D]/15 shadow-sm hover:shadow-soft transition-all duration-300 space-y-4"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-[14px] bg-[#EFE9E1] border border-[#72383D]/15 text-[#72383D] flex items-center justify-center">
            <ImageIcon className="w-4 h-4 text-[#72383D]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-serif font-bold text-[#322D29]">AI Generated Image</h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#D1C7BD]/50 text-[#322D29]">
                Visual Art
              </span>
            </div>
            <p className="text-xs text-[#7A6E65] font-sans">
              High-resolution visual asset generated for your campaign
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-2">
          {imageUrl && (
            <button
              onClick={handleDownload}
              disabled={isDownloading || isRegeneratingImage}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-[14px] bg-[#AC9C8D] hover:bg-[#99897A] text-white text-xs font-bold transition-all active:scale-95 disabled:opacity-50 shadow-sm"
              title="Download Image"
            >
              <Download className="w-3.5 h-3.5 text-white" />
              <span>{isDownloading ? 'Downloading...' : 'Download'}</span>
            </button>
          )}

          <button
            onClick={handleRegenerate}
            disabled={isRegeneratingImage}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-[14px] bg-[#72383D] hover:bg-[#5F2E32] text-white text-xs font-bold shadow-sm transition-all active:scale-95 disabled:opacity-50"
            title="Regenerate Image with AI"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRegeneratingImage ? 'animate-spin' : ''}`} />
            <span>{isRegeneratingImage ? 'Generating...' : 'Regenerate'}</span>
          </button>
        </div>
      </div>

      {/* Image Preview Container */}
      <div className="relative w-full aspect-video rounded-[18px] overflow-hidden bg-[#322D29] border border-[#72383D]/20 flex items-center justify-center">
        
        {(isRegeneratingImage || !imageUrl) && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-6 bg-[#EFE9E1] space-y-3">
            {isRegeneratingImage ? (
              <>
                <div className="relative">
                  <div className="w-12 h-12 rounded-full border-4 border-[#72383D]/20 border-t-[#72383D] animate-spin" />
                  <Sparkles className="w-5 h-5 text-[#72383D] absolute inset-0 m-auto animate-pulse" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-bold font-serif text-[#322D29]">Generating AI Image...</p>
                  <p className="text-xs text-[#7A6E65] mt-0.5">Creating visual artwork based on your prompt</p>
                </div>
              </>
            ) : (
              <div className="text-center p-6 text-[#7A6E65]">
                <ImageIcon className="w-10 h-10 mx-auto mb-2 opacity-50 text-[#72383D]" />
                <p className="text-sm font-serif font-bold text-[#322D29]">No AI image generated yet.</p>
                <p className="text-xs mt-1 text-[#7A6E65]">Click "Regenerate" to craft artwork for this topic.</p>
              </div>
            )}
          </div>
        )}

        {imageUrl && !imageLoaded && !isRegeneratingImage && (
          <div className="absolute inset-0 z-10 animate-pulse bg-[#EFE9E1] flex flex-col items-center justify-center text-[#7A6E65] gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-[#72383D]" />
            <span className="text-xs font-bold">Loading Artwork Preview...</span>
          </div>
        )}

        {imageUrl && (
          <img
            src={imageUrl}
            alt={topic || 'AI Generated Visual Content'}
            loading="lazy"
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageLoaded(true)}
            className={`w-full h-full object-cover rounded-[18px] transition-all duration-500 ${
              imageLoaded && !isRegeneratingImage ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
            }`}
          />
        )}
      </div>

      {/* Main Bottom Buttons Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
        
        <button
          type="button"
          onClick={() => setIsPromptExpanded(!isPromptExpanded)}
          className="flex items-center gap-1.5 text-xs font-bold text-[#322D29] hover:text-[#72383D] transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#72383D]" />
          <span>Prompt Details</span>
          {isPromptExpanded ? <ChevronUp className="w-3.5 h-3.5 text-[#72383D]" /> : <ChevronDown className="w-3.5 h-3.5 text-[#72383D]" />}
        </button>

        <div className="flex items-center gap-2">
          {imageUrl && (
            <button
              onClick={handleDownload}
              disabled={isDownloading || isRegeneratingImage}
              className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-[14px] bg-[#AC9C8D] hover:bg-[#99897A] text-white text-xs font-bold transition-all active:scale-95 disabled:opacity-50 shadow-sm"
            >
              <Download className="w-4 h-4 text-white" />
              <span>Download Image</span>
            </button>
          )}

          <button
            onClick={handleRegenerate}
            disabled={isRegeneratingImage}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-[14px] bg-[#72383D] hover:bg-[#5F2E32] text-white text-xs font-bold shadow-sm transition-all active:scale-95 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isRegeneratingImage ? 'animate-spin' : ''}`} />
            <span>Regenerate Image</span>
          </button>
        </div>
      </div>

      {/* Collapsible Image Prompt Section */}
      <AnimatePresence>
        {isPromptExpanded && imagePrompt && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden pt-2"
          >
            <div className="p-3.5 rounded-[18px] bg-[#EFE9E1] border border-[#72383D]/15 text-xs text-[#322D29] font-mono leading-relaxed select-text">
              <span className="font-bold text-[#72383D]">Prompt: </span>
              {imagePrompt}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </motion.div>
  );
};
