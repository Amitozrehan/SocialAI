import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Film, Image as ImageIcon, Upload, Download, Loader2 } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { apiService } from '../services/api';

export const MediaPreviewCard = ({ mediaUrl, mediaType, topic }) => {
  const { showToast } = useContent();
  const [mediaLoaded, setMediaLoaded] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const isVideo = mediaType === 'video';
  const isImage = mediaType === 'image';
  const hasMedia = Boolean(mediaUrl);

  const cleanTopic = topic ? topic.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') : 'media';
  const extension = isVideo ? 'mp4' : 'jpg';
  const fileName = `${cleanTopic}-media.${extension}`;

  const handleDownload = async () => {
    if (!mediaUrl) return;
    setIsDownloading(true);
    try {
      await apiService.downloadImage(mediaUrl, fileName);
      showToast(`Downloaded ${fileName}!`, 'success');
    } catch {
      showToast('Download failed.', 'error');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="p-5 sm:p-6 rounded-[18px] bg-white border border-[#72383D]/15 shadow-sm hover:shadow-soft transition-all duration-300 space-y-4"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-[14px] bg-[#EFE9E1] text-[#72383D] border border-[#72383D]/15 flex items-center justify-center">
            {isVideo ? <Film className="w-4 h-4 text-[#72383D]" /> : <ImageIcon className="w-4 h-4 text-[#72383D]" />}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-serif font-bold text-[#322D29]">
                Uploaded Media Preview
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#D1C7BD]/50 text-[#322D29]">
                {isVideo ? 'Video' : isImage ? 'Image' : 'Media'}
              </span>
            </div>
            <p className="text-xs text-[#7A6E65] font-sans">
              Your uploaded media to accompany this content
            </p>
          </div>
        </div>

        {/* Download button */}
        {hasMedia && (
          <button
            onClick={handleDownload}
            disabled={isDownloading}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-[14px] bg-[#AC9C8D] hover:bg-[#99897A] text-white text-xs font-bold transition-all active:scale-95 disabled:opacity-50 shadow-sm"
            title={isVideo ? "Download Video" : "Download Image"}
          >
            <Download className="w-3.5 h-3.5 text-white" />
            <span>{isDownloading ? 'Downloading...' : isVideo ? 'Download Video' : 'Download Image'}</span>
          </button>
        )}
      </div>

      {/* Media Container */}
      <div className="relative w-full rounded-[18px] overflow-hidden bg-[#322D29] border border-[#72383D]/20">
        {!hasMedia ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center gap-3 py-16 px-6 text-center bg-[#EFE9E1]">
            <div className="p-4 rounded-full bg-[#D1C7BD]/50">
              <Upload className="w-8 h-8 text-[#72383D]" />
            </div>
            <div>
              <p className="text-sm font-serif font-bold text-[#322D29]">No media uploaded</p>
              <p className="text-xs text-[#7A6E65] mt-1 font-sans">
                Upload an image or video before generating to see a preview here.
              </p>
            </div>
          </div>
        ) : isVideo ? (
          /* Video Preview */
          <div className="relative">
            {!mediaLoaded && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#322D29]/80">
                <Loader2 className="w-6 h-6 text-[#72383D] animate-spin" />
              </div>
            )}
            <video
              src={mediaUrl}
              controls
              onLoadedData={() => setMediaLoaded(true)}
              className={`w-full max-h-72 object-contain rounded-[18px] transition-opacity duration-500 ${mediaLoaded ? 'opacity-100' : 'opacity-0'}`}
            >
              Your browser does not support the video tag.
            </video>
          </div>
        ) : (
          /* Image Preview */
          <div className="relative aspect-video">
            {!mediaLoaded && (
              <div className="absolute inset-0 z-10 animate-pulse bg-[#EFE9E1] flex items-center justify-center">
                <Loader2 className="w-6 h-6 text-[#72383D] animate-spin" />
              </div>
            )}
            <img
              src={mediaUrl}
              alt={topic || 'Uploaded Media'}
              loading="lazy"
              onLoad={() => setMediaLoaded(true)}
              onError={() => setMediaLoaded(true)}
              className={`w-full h-full object-cover rounded-[18px] transition-all duration-500 ${mediaLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
            />
          </div>
        )}
      </div>

      {/* Footer info row */}
      {hasMedia && (
        <div className="flex items-center gap-2 text-xs text-[#7A6E65]">
          <div className="w-1.5 h-1.5 rounded-full bg-[#AC9C8D] animate-pulse" />
          <span>
            {isVideo ? 'Video playback ready' : 'Image loaded from your upload'}
          </span>
        </div>
      )}
    </motion.div>
  );
};
