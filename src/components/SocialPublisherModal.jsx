import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Upload, Film, Image as ImageIcon, Link2, CheckCircle2,
  AlertCircle, Loader2, Sparkles, Send, ExternalLink, RefreshCw,
  FileCheck, ShieldAlert
} from 'lucide-react';
import { FaInstagram, FaFacebook } from 'react-icons/fa6';
import {
  uploadToCloudinaryXHR,
  validateFileSize,
  isCloudinaryConfigured,
  getCloudinaryConfig,
  MAX_VIDEO_SIZE_MB,
  MAX_IMAGE_SIZE_MB,
} from '../services/cloudinary';
import { apiService } from '../services/api';
import { useContent } from '../context/ContentContext';

const PLATFORMS = [
  {
    id: 'Instagram',
    name: 'Instagram',
    icon: FaInstagram,
    color: '#E1306C',
    bgLight: 'bg-[#E1306C]/10',
    textColor: 'text-[#E1306C]',
    borderColor: 'border-[#E1306C]/30',
    activeBg: 'bg-gradient-to-r from-[#833AB4] via-[#FD1D1D] to-[#F77737]',
    mediaType: 'image',
    acceptTypes: 'image/jpeg,image/png',
    allowedExtensionsText: 'JPEG, PNG',
    maxSizeMb: MAX_IMAGE_SIZE_MB, // 10 MB
  },
  {
    id: 'Facebook',
    name: 'Facebook',
    icon: FaFacebook,
    color: '#1877F2',
    bgLight: 'bg-[#1877F2]/10',
    textColor: 'text-[#1877F2]',
    borderColor: 'border-[#1877F2]/30',
    activeBg: 'bg-[#1877F2]',
    mediaType: 'image',
    acceptTypes: 'image/jpeg,image/png',
    allowedExtensionsText: 'JPEG, PNG',
    maxSizeMb: MAX_IMAGE_SIZE_MB, // 10 MB
  },
];

export const SocialPublisherModal = ({
  isOpen,
  onClose,
  initialPlatform = 'Instagram',
  initialCaption = '',
  initialMediaUrl = '',
  topic = 'Social Media Post',
}) => {
  const { showToast } = useContent();

  const [platform, setPlatform] = useState(initialPlatform);
  const [caption, setCaption] = useState(initialCaption || '');
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [fileError, setFileError] = useState('');

  // Optional direct URL fallback
  const [showUrlFallback, setShowUrlFallback] = useState(false);
  const [directUrl, setDirectUrl] = useState(initialMediaUrl || '');
  const [directUrlError, setDirectUrlError] = useState('');

  // Process states: 'idle' | 'uploading' | 'publishing' | 'success' | 'error'
  const [processState, setProcessState] = useState('idle');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [publishedData, setPublishedData] = useState(null);
  const [uploadedSecureUrl, setUploadedSecureUrl] = useState('');

  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  // Sync initial props when opened
  useEffect(() => {
    if (isOpen) {
      setPlatform(initialPlatform || 'Instagram');
      setCaption(initialCaption || '');
      setDirectUrl(initialMediaUrl || '');
      setSelectedFile(null);
      setFilePreview(null);
      setFileError('');
      setDirectUrlError('');
      setProcessState('idle');
      setUploadProgress(0);
      setStatusMessage('');
      setErrorMessage('');
      setPublishedData(null);
      setUploadedSecureUrl('');
      setShowUrlFallback(Boolean(initialMediaUrl && !selectedFile));
    }
  }, [isOpen, initialPlatform, initialCaption, initialMediaUrl]);

  // Clean up object URLs on unmount/change
  useEffect(() => {
    return () => {
      if (filePreview && filePreview.startsWith('blob:')) {
        URL.revokeObjectURL(filePreview);
      }
    };
  }, [filePreview]);

  const activeConfig = PLATFORMS.find((p) => p.id.toLowerCase() === platform.toLowerCase()) || PLATFORMS[0];
  const isVideo = activeConfig.mediaType === 'video';
  const isProcessing = processState === 'uploading' || processState === 'publishing';

  // Handle platform change
  const handlePlatformChange = (newPlatformId) => {
    if (isProcessing) return;
    setPlatform(newPlatformId);
    setFileError('');
    setDirectUrlError('');

    // Re-validate file if one was already chosen
    if (selectedFile) {
      const validation = validateFileSize(selectedFile, newPlatformId.toLowerCase());
      if (!validation.valid) {
        setFileError(validation.error);
      } else {
        setFileError('');
      }
    }
  };

  // Validate and apply chosen file
  const handleFileSelected = (file) => {
    if (!file) return;

    // Check size limit (max 100 MB for video, 10 MB for image)
    const validation = validateFileSize(file, activeConfig.id.toLowerCase());
    if (!validation.valid) {
      setFileError(validation.error);
      setSelectedFile(null);
      if (filePreview && filePreview.startsWith('blob:')) {
        URL.revokeObjectURL(filePreview);
      }
      setFilePreview(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    setFileError('');
    setSelectedFile(file);

    if (filePreview && filePreview.startsWith('blob:')) {
      URL.revokeObjectURL(filePreview);
    }
    const previewUrl = URL.createObjectURL(file);
    setFilePreview(previewUrl);

    // If file is selected, clear any direct URL conflict
    setDirectUrl('');
    setDirectUrlError('');
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelected(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget)) return;
    setIsDragging(false);
  };

  const handleFileDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      handleFileSelected(file);
    }
  };

  const handleRemoveFile = () => {
    if (isProcessing) return;
    setSelectedFile(null);
    if (filePreview && filePreview.startsWith('blob:')) {
      URL.revokeObjectURL(filePreview);
    }
    setFilePreview(null);
    setFileError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  // Direct URL change handler
  const handleDirectUrlChange = (e) => {
    const val = e.target.value;
    setDirectUrl(val);
    setDirectUrlError('');
    if (val.trim()) {
      handleRemoveFile();
    }
  };

  // Submit and Publish Flow
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!caption.trim()) {
      showToast('Please enter a caption or description.', 'warning');
      return;
    }

    // Must have either a selected file or a direct URL
    const cleanUrl = directUrl.trim();
    if (!selectedFile && !cleanUrl) {
      setFileError(`Please select a ${isVideo ? 'video' : 'image'} file or provide a direct URL.`);
      showToast(`Please provide a ${isVideo ? 'video' : 'image'} to publish.`, 'error');
      return;
    }

    // Validate direct URL format if provided
    if (!selectedFile && cleanUrl) {
      if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://')) {
        setDirectUrlError('Please enter a valid HTTP or HTTPS URL.');
        return;
      }
    }

    let finalMediaUrl = cleanUrl;

    try {
      // Step 1: Uploading file to Cloudinary if a local file is chosen
      if (selectedFile) {
        // Pre-upload size check
        const sizeCheck = validateFileSize(selectedFile, activeConfig.id.toLowerCase());
        if (!sizeCheck.valid) {
          setFileError(sizeCheck.error);
          return;
        }

        const { cloudName, uploadPreset } = getCloudinaryConfig();
        if (!cloudName || !uploadPreset) {
          throw new Error(
            'Cloudinary credentials are not configured. Please define CLOUDINARY_CLOUD_NAME and CLOUDINARY_UPLOAD_PRESET in your .env or Settings.'
          );
        }

        setProcessState('uploading');
        setStatusMessage('Uploading file to Cloudinary...');
        setUploadProgress(0);

        // Upload using native XMLHttpRequest with real 0-100% progress
        const uploadResult = await uploadToCloudinaryXHR(
          selectedFile,
          (percent) => {
            setUploadProgress(percent);
            setStatusMessage(`Uploading file... ${percent}%`);
          },
          activeConfig.mediaType
        );

        if (!uploadResult || !uploadResult.secure_url) {
          throw new Error('Cloudinary did not return a secure_url.');
        }

        finalMediaUrl = uploadResult.secure_url;
        setUploadedSecureUrl(finalMediaUrl);
      }

      // Step 2: Publishing to n8n webhook
      setProcessState('publishing');
      setStatusMessage(`Publishing to ${activeConfig.name}...`);

      const publishPayload = {
        platform: activeConfig.id.toLowerCase(),
        caption: caption.trim(),
        content: caption.trim(),
        topic: topic || 'Social Media Update',
        mediaUrl: finalMediaUrl,
        publishedAt: new Date().toISOString(),
      };

      publishPayload.imageUrl = finalMediaUrl;
      if (isVideo) {
        publishPayload.videoUrl = finalMediaUrl;
      }

      console.log('[SocialPublisher] Dispatching payload to n8n:', publishPayload);

      const res = await apiService.publishPost(publishPayload);

      // Step 3: Success state
      setProcessState('success');
      setStatusMessage(`Successfully published to ${activeConfig.name}!`);
      setPublishedData(res?.data || null);
      showToast(`Successfully published to ${activeConfig.name}!`, 'success');
    } catch (err) {
      console.error('[SocialPublisher] Publish failure:', err);
      setProcessState('error');
      const errText = err.message || 'Failed to publish post. Please check backend connection.';
      setErrorMessage(errText);
      showToast(errText, 'error');
    }
  };

  const handleReset = () => {
    setProcessState('idle');
    setUploadProgress(0);
    setStatusMessage('');
    setErrorMessage('');
    setPublishedData(null);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => {
            if (!isProcessing) onClose();
          }}
          className="fixed inset-0 bg-[#322D29]/60 backdrop-blur-sm transition-opacity"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative w-full max-w-2xl bg-white rounded-[22px] shadow-2xl border border-[#72383D]/20 overflow-hidden z-10 my-8 font-sans"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4.5 bg-[#FAF8F5] border-b border-[#72383D]/15">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-[14px] bg-[#72383D] text-white shadow-sm">
                <Send className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-lg font-serif font-bold text-[#322D29]">
                  Social Media Publisher
                </h2>
                <p className="text-xs text-[#7A6E65]">
                  Publish with Cloudinary file upload & real-time progress
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={isProcessing}
              className="p-2 rounded-full hover:bg-[#EFE9E1] text-[#7A6E65] hover:text-[#322D29] transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              title="Close publisher"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Platform Switcher Tabs */}
          <div className="px-6 pt-5 pb-2 bg-white">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#322D29] mb-2.5">
              Select Destination Platform
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              {PLATFORMS.map((p) => {
                const Icon = p.icon;
                const isSelected = platform.toLowerCase() === p.id.toLowerCase();
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={isProcessing}
                    onClick={() => handlePlatformChange(p.id)}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-[14px] text-xs font-bold transition-all border ${
                      isSelected
                        ? `${p.bgLight} ${p.textColor} ${p.borderColor} ring-2 ring-current/20 shadow-sm`
                        : 'bg-[#FAF8F5] hover:bg-[#EFE9E1] text-[#7A6E65] border-[#72383D]/15'
                    } disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{p.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Form Content */}
          <form onSubmit={handleSubmit} className="p-6 space-y-5">

            {/* Media Upload Section */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#322D29]">
                  {isVideo ? <Film className="w-3.5 h-3.5 text-[#72383D]" /> : <ImageIcon className="w-3.5 h-3.5 text-[#72383D]" />}
                  <span>{isVideo ? 'Video Picker' : `${activeConfig.name} Image Picker`}</span>
                </label>
                <span className="text-[11px] font-mono text-[#7A6E65]">
                  Max size: {activeConfig.maxSizeMb} MB
                </span>
              </div>

              {/* Drag & Drop File Picker */}
              {!selectedFile ? (
                <div
                  onDragOver={handleDragOver}
                  onDragEnter={handleDragEnter}
                  onDragLeave={handleDragLeave}
                  onDrop={handleFileDrop}
                  onClick={() => {
                    if (!isProcessing && fileInputRef.current) {
                      fileInputRef.current.click();
                    }
                  }}
                  className={`relative flex flex-col items-center justify-center gap-2.5 p-6 rounded-[18px] border-2 border-dashed transition-all cursor-pointer ${
                    isDragging
                      ? 'border-[#72383D] bg-[#72383D]/10 scale-[1.01]'
                      : fileError
                      ? 'border-[#E53935] bg-[#E53935]/5'
                      : 'border-[#72383D]/30 bg-[#FAF8F5] hover:border-[#72383D] hover:bg-[#EFE9E1]/50'
                  } ${isProcessing ? 'pointer-events-none opacity-50' : ''}`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={activeConfig.acceptTypes}
                    onChange={handleFileInputChange}
                    className="sr-only"
                    disabled={isProcessing}
                  />

                  <div className="p-3 rounded-full bg-[#EFE9E1] text-[#72383D]">
                    <Upload className="w-5 h-5" />
                  </div>

                  <div className="text-center px-4">
                    <p className="text-xs font-bold text-[#322D29]">
                      Click to choose {isVideo ? 'video file' : 'image file'} or drag & drop here
                    </p>
                    <p className="text-[11px] text-[#7A6E65] mt-0.5">
                      Accepts {activeConfig.allowedExtensionsText} (up to {activeConfig.maxSizeMb} MB)
                    </p>
                  </div>

                  <button
                    type="button"
                    tabIndex={-1}
                    className="px-4 py-1.5 rounded-[12px] bg-[#72383D] text-white text-xs font-bold shadow-sm hover:bg-[#5F2E32] transition-colors"
                  >
                    Select {isVideo ? 'Video' : 'Image'}
                  </button>
                </div>
              ) : (
                /* Selected File Preview Box */
                <div className="rounded-[18px] border border-[#72383D]/20 bg-[#FAF8F5] overflow-hidden p-3.5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="p-2 rounded-[12px] bg-[#EFE9E1] text-[#72383D]">
                        {isVideo ? <Film className="w-4 h-4" /> : <ImageIcon className="w-4 h-4" />}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#322D29] truncate max-w-xs sm:max-w-md">
                          {selectedFile.name}
                        </p>
                        <p className="text-[11px] text-[#7A6E65] font-mono">
                          {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB &nbsp;•&nbsp; {isVideo ? 'Video' : 'Image'}
                        </p>
                      </div>
                    </div>

                    {!isProcessing && (
                      <button
                        type="button"
                        onClick={handleRemoveFile}
                        className="text-xs font-bold text-[#E53935] hover:underline px-2 py-1"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  {/* Media Preview Container */}
                  {filePreview && (
                    <div className="relative rounded-[14px] overflow-hidden bg-black flex items-center justify-center max-h-48">
                      {isVideo ? (
                        <video
                          src={filePreview}
                          controls
                          playsInline
                          className="w-full max-h-48 object-contain"
                        />
                      ) : (
                        <img
                          src={filePreview}
                          alt="Selected preview"
                          className="w-full max-h-48 object-contain"
                        />
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* File validation error */}
              {fileError && (
                <div className="flex items-center gap-2 p-2.5 rounded-[12px] bg-[#E53935]/10 border border-[#E53935]/30 text-xs text-[#E53935]">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span className="leading-snug">{fileError}</span>
                </div>
              )}

              {/* Optional URL Fallback Toggle */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowUrlFallback(!showUrlFallback)}
                  disabled={isProcessing}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#72383D] hover:underline"
                >
                  <Link2 className="w-3.5 h-3.5" />
                  <span>{showUrlFallback ? 'Hide URL fallback' : `or paste a direct ${isVideo ? 'video' : 'image'} URL fallback`}</span>
                </button>

                {showUrlFallback && (
                  <div className="mt-2 space-y-1.5">
                    <input
                      type="url"
                      value={directUrl}
                      onChange={handleDirectUrlChange}
                      disabled={isProcessing}
                      placeholder={`https://example.com/direct-${isVideo ? 'video.mp4' : 'image.jpg'}`}
                      className="w-full px-3.5 py-2.5 rounded-[14px] bg-[#FAF8F5] border border-[#72383D]/20 text-xs text-[#322D29] focus:outline-none focus:border-[#72383D] focus:ring-2 focus:ring-[#72383D]/20 font-mono"
                    />
                    {directUrlError && (
                      <p className="text-[11px] text-[#E53935] flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        <span>{directUrlError}</span>
                      </p>
                    )}
                    <p className="text-[10px] text-[#7A6E65]">
                      If provided without a local file, this URL will be forwarded directly to your n8n publishing webhook.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Caption / Description Textarea */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#322D29]">
                  {isVideo ? 'Video Title & Description' : 'Post Caption & Hashtags'}
                </label>
                <span className="text-[11px] font-mono text-[#7A6E65]">
                  {caption.length} characters
                </span>
              </div>
              <textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                disabled={isProcessing}
                rows={4}
                placeholder={`Enter caption or script to publish to ${activeConfig.name}...`}
                className="w-full p-3.5 rounded-[16px] bg-[#FAF8F5] border border-[#72383D]/20 text-xs leading-relaxed text-[#322D29] placeholder-[#7A6E65]/50 focus:outline-none focus:border-[#72383D] focus:ring-2 focus:ring-[#72383D]/20 transition-all resize-y"
              />
            </div>

            {/* Real Upload & Process States Bar */}
            {isProcessing && (
              <div className="p-4 rounded-[16px] bg-[#EFE9E1] border border-[#72383D]/20 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-[#72383D]" />
                    <span className="text-xs font-bold text-[#322D29]">
                      {processState === 'uploading' ? 'Uploading file...' : 'Publishing...'}
                    </span>
                  </div>
                  {processState === 'uploading' && (
                    <span className="text-xs font-mono font-bold text-[#72383D]">
                      {uploadProgress}%
                    </span>
                  )}
                </div>

                {/* Real Progress Bar */}
                {processState === 'uploading' && (
                  <div className="w-full bg-[#D1C7BD]/50 h-2.5 rounded-full overflow-hidden">
                    <motion.div
                      className="bg-[#72383D] h-full rounded-full transition-all duration-150"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                )}

                <p className="text-[11px] text-[#7A6E65]">
                  {statusMessage}
                </p>
              </div>
            )}

            {/* Success State Notification */}
            {processState === 'success' && (
              <div className="p-4 rounded-[16px] bg-[#4CAF50]/15 border border-[#4CAF50]/30 space-y-2">
                <div className="flex items-center gap-2 text-[#2E7D32]">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span className="text-xs font-bold">{statusMessage}</span>
                </div>
                {uploadedSecureUrl && (
                  <p className="text-[11px] text-[#2E7D32]/90 break-all font-mono">
                    Cloudinary secure URL: {uploadedSecureUrl}
                  </p>
                )}
                <div className="pt-1 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[10px] bg-[#2E7D32] text-white text-xs font-bold hover:bg-[#1B5E20] transition-colors"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Publish Another</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-3 py-1.5 rounded-[10px] bg-white border border-[#4CAF50]/40 text-[#2E7D32] text-xs font-bold hover:bg-[#EFE9E1] transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}

            {/* Error State Notification */}
            {processState === 'error' && (
              <div className="p-4 rounded-[16px] bg-[#E53935]/10 border border-[#E53935]/30 space-y-2 text-[#E53935]">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <span className="text-xs font-bold block">Publication Failed</span>
                    <p className="text-[11px] leading-relaxed break-words">{errorMessage}</p>
                  </div>
                </div>
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-3 py-1.5 rounded-[10px] bg-[#E53935] text-white text-xs font-bold hover:bg-[#C62828] transition-colors"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#72383D]/15">
              <button
                type="button"
                onClick={onClose}
                disabled={isProcessing}
                className="px-4 py-2.5 rounded-[14px] bg-[#FAF8F5] border border-[#72383D]/20 text-xs font-bold text-[#7A6E65] hover:text-[#322D29] hover:bg-[#EFE9E1] transition-all disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isProcessing || (!selectedFile && !directUrl.trim()) || !caption.trim()}
                className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-[14px] text-white text-xs font-bold shadow-soft transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${activeConfig.activeBg}`}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{processState === 'uploading' ? 'Uploading file...' : 'Publishing...'}</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Publish to {activeConfig.name}</span>
                  </>
                )}
              </button>
            </div>

          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
