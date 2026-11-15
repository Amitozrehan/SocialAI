import React, { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles, RotateCcw, Send, Layers, Target, Smile,
  CheckSquare, Sparkle, Upload, Link2, X, Film,
  Image as ImageIcon, AlertCircle, Loader2, CheckCircle2,
} from 'lucide-react';
import { useContent } from '../context/ContentContext';
import {
  uploadToCloudinary,
  fileToDataUrl,
  isCloudinaryConfigured,
  validateFileSize,
  MAX_VIDEO_SIZE_MB,
  MAX_IMAGE_SIZE_MB,
} from '../services/cloudinary';

const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const ACCEPTED_IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];
const ACCEPTED_VIDEO_TYPES = [
  'video/mp4',
  'video/quicktime',
  'video/webm',
  'video/x-msvideo',
  'video/avi',
  'video/x-matroska',
  'video/ogg',
];
const ACCEPTED_VIDEO_EXTENSIONS = ['mp4', 'mov', 'webm', 'avi', 'mkv', 'ogg'];

const isValidUrl = (str) => {
  try {
    const url = new URL(str);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
};

const getMediaTypeFromFile = (file) => {
  if (!file) return null;
  const mime = file.type ? file.type.toLowerCase() : '';
  const ext = file.name ? file.name.toLowerCase().split('.').pop() : '';
  if (ACCEPTED_IMAGE_TYPES.includes(mime) || ACCEPTED_IMAGE_EXTENSIONS.includes(ext)) {
    return 'image';
  }
  if (mime.startsWith('video/') || ACCEPTED_VIDEO_TYPES.includes(mime) || ACCEPTED_VIDEO_EXTENSIONS.includes(ext)) {
    return 'video';
  }
  return null;
};

const getMediaTypeFromUrl = (url) => {
  const lower = url.toLowerCase().split('?')[0];
  if (lower.match(/\.(jpg|jpeg|png|webp|gif|svg)$/)) return 'image';
  if (lower.match(/\.(mp4|mov|avi|webm|mkv|ogg)$/)) return 'video';
  return 'image';
};

export const GeneratorForm = () => {
  const { handleGenerate, isGenerating, showToast } = useContent();

  // Core fields
  const [topic, setTopic] = useState('');
  const [audience, setAudience] = useState('Business Owners');
  const [customAudience, setCustomAudience] = useState('');
  const [tone, setTone] = useState('Professional');

  const [platforms, setPlatforms] = useState({
    Instagram: true,
    Facebook: true,
  });

  const [extraOptions, setExtraOptions] = useState({
    generateCTA: true,
    generateSEO: true,
    emojiVersion: true,
    longVersion: false,
    shortVersion: false,
  });

  // Media state
  const [activeTab, setActiveTab] = useState('image');
  const [mediaFile, setMediaFile] = useState(null);
  const [mediaFilePreview, setMediaFilePreview] = useState(null);
  const [mediaFileType, setMediaFileType] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [mediaUrlType, setMediaUrlType] = useState(null);
  const [mediaUrlError, setMediaUrlError] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  // Cloudinary upload state
  const [isUploadingCloudinary, setIsUploadingCloudinary] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [cloudinaryError, setCloudinaryError] = useState('');

  const imageInputRef = useRef(null);
  const videoInputRef = useRef(null);

  // Derived flags
  const hasFile = Boolean(mediaFile);
  const currentMediaUrl = imageUrl.trim() || mediaUrl.trim();
  const hasUrl = Boolean(currentMediaUrl && !mediaUrlError && activeTab === 'url');
  const isFileTabDisabled = Boolean(currentMediaUrl && !mediaFile && activeTab === 'url');
  const isUrlTabDisabled = hasFile;

  // Audience & Tone options
  const audienceOptions = [
    'Students', 'Developers', 'Business Owners', 'Teachers',
    'Parents', 'Healthcare', 'Marketing', 'Startup Founders', 'Custom',
  ];
  const toneOptions = [
    'Professional', 'Friendly', 'Funny', 'Inspirational',
    'Promotional', 'Educational', 'Storytelling',
  ];
  const presetTopics = [
    'AI Tools for Freelancers',
    'Scaling a B2B SaaS Business',
    'Work-Life Balance Tips',
    'Next.js vs Vite in 2026',
  ];

  const handlePlatformChange = (key) =>
    setPlatforms((prev) => ({ ...prev, [key]: !prev[key] }));

  const handleOptionChange = (key) =>
    setExtraOptions((prev) => ({ ...prev, [key]: !prev[key] }));

  const applyFile = useCallback(async (file) => {
    if (!file) return;
    const detectedType = getMediaTypeFromFile(file);
    if (!detectedType) {
      showToast('Unsupported file format. Please upload JPG, PNG, WEBP for image, or MP4, MOV, WEBM, AVI for video.', 'error');
      return;
    }

    const sizeValidation = validateFileSize(file, detectedType);
    if (!sizeValidation.valid) {
      showToast(sizeValidation.error, 'error');
      return;
    }

    if (mediaFilePreview) URL.revokeObjectURL(mediaFilePreview);
    const objectUrl = URL.createObjectURL(file);

    setMediaFile(file);
    setMediaFilePreview(objectUrl);
    setMediaFileType(detectedType);

    // Automatically switch active tab to match the detected media type
    if (detectedType === 'video') {
      setActiveTab('video');
    } else {
      setActiveTab('image');
    }

    // For images or smaller video clips, convert to Base64 data URL so it survives across sessions
    // For larger video files, objectUrl is vastly faster and avoids memory overhead
    let localDataUrl = objectUrl;
    if (detectedType === 'image' || file.size < 15 * 1024 * 1024) {
      try {
        localDataUrl = await fileToDataUrl(file);
      } catch (e) {
        console.warn('fileToDataUrl fallback to objectUrl:', e);
        localDataUrl = objectUrl;
      }
    }

    // Set local image URL immediately so user is NEVER blocked from generating content
    setImageUrl(localDataUrl);
    setMediaUrl(localDataUrl);
    setMediaUrlType(detectedType);
    setMediaUrlError('');
    setCloudinaryError('');

    // If Cloudinary is not configured, local file is ready to use immediately!
    if (!isCloudinaryConfigured()) {
      showToast(`"${file.name}" loaded successfully and ready to generate!`, 'success');
      return;
    }

    // If Cloudinary IS configured, attempt background sync for public hosting
    setIsUploadingCloudinary(true);
    setUploadProgress(0);

    try {
      showToast(`Uploading ${file.name} to Cloudinary...`, 'info');
      const res = await uploadToCloudinary(file, (percent) => {
        setUploadProgress(percent);
      });
      if (res && res.secure_url) {
        setImageUrl(res.secure_url);
        setMediaUrl(res.secure_url);
        showToast('Uploaded to Cloudinary successfully!', 'success');
      }
    } catch (err) {
      console.error('Cloudinary upload error in form:', err);
      const errMsg = err.message || 'Failed to upload media to Cloudinary.';
      setCloudinaryError(errMsg);
      // Keep localDataUrl intact so generation still works without blocking
      showToast(`File ready locally! (Cloudinary: ${errMsg})`, 'warning');
    } finally {
      setIsUploadingCloudinary(false);
    }
  }, [mediaFilePreview, showToast]);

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

  const handleFileDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) applyFile(file);
  }, [applyFile]);

  const handleFileInput = (e) => {
    const file = e.target.files?.[0];
    if (file) applyFile(file);
    e.target.value = '';
  };

  const clearMedia = () => {
    if (mediaFilePreview) URL.revokeObjectURL(mediaFilePreview);
    setMediaFile(null);
    setMediaFilePreview(null);
    setMediaFileType(null);
    setImageUrl('');
    setMediaUrl('');
    setMediaUrlType(null);
    setMediaUrlError('');
    setIsUploadingCloudinary(false);
    setUploadProgress(0);
    setCloudinaryError('');
    if (imageInputRef.current) imageInputRef.current.value = '';
    if (videoInputRef.current) videoInputRef.current.value = '';
  };

  const handleMediaUrlChange = (e) => {
    const val = e.target.value;
    setMediaUrl(val);
    setImageUrl(val);
    setMediaUrlError('');
    if (val.trim() === '') {
      setMediaUrlType(null);
      return;
    }
    if (!isValidUrl(val.trim())) {
      setMediaUrlError('Please enter a valid HTTP/HTTPS URL.');
      setMediaUrlType(null);
    } else {
      setMediaUrlType(getMediaTypeFromUrl(val.trim()));
    }
    if (mediaFile) {
      if (mediaFilePreview) URL.revokeObjectURL(mediaFilePreview);
      setMediaFile(null);
      setMediaFilePreview(null);
      setMediaFileType(null);
      setIsUploadingCloudinary(false);
      setUploadProgress(0);
      setCloudinaryError('');
    }
  };

  const handleReset = () => {
    setTopic('');
    setAudience('Business Owners');
    setCustomAudience('');
    setTone('Professional');
    setPlatforms({ Instagram: true, Facebook: true });
    setExtraOptions({ generateCTA: true, generateSEO: true, emojiVersion: true, longVersion: false, shortVersion: false });
    clearMedia();
    showToast('Generator form reset', 'info');
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!topic.trim()) {
      showToast('Please enter a topic or keyword to generate content.', 'error');
      return;
    }

    const selectedPlatforms = Object.keys(platforms).filter((k) => platforms[k]);
    if (selectedPlatforms.length === 0) {
      showToast('Please select at least one social media platform.', 'error');
      return;
    }

    if (isUploadingCloudinary) {
      showToast('Media is currently uploading to Cloudinary. Please wait a moment...', 'warning');
      return;
    }

    const resolvedMediaUrl = imageUrl ? imageUrl.trim() : (mediaUrl ? mediaUrl.trim() : '');
    const resolvedMediaType = mediaFileType || (hasUrl ? mediaUrlType : null) || 'image';

    if (!resolvedMediaUrl && !mediaFile) {
      showToast('Please upload an image, video file, or provide a media URL before generating.', 'error');
      return;
    }

    const finalAudience = audience === 'Custom' ? (customAudience || 'Custom Audience') : audience;

    handleGenerate({
      topic,
      audience: finalAudience,
      tone,
      platforms: selectedPlatforms,
      options: extraOptions,
      autoPublish: false,
      autoPublishPlatforms: [],
      mediaType: resolvedMediaType || 'image',
      mediaUrl: resolvedMediaUrl,
      imageUrl: resolvedMediaUrl,
      uploadedFile: mediaFile ? mediaFile.name : '',
    });
  };

  const tabs = [
    { id: 'image', label: 'Upload Image', icon: ImageIcon, disabled: isFileTabDisabled },
    { id: 'video', label: 'Upload Video', icon: Film, disabled: isFileTabDisabled },
    { id: 'url', label: 'Paste URL', icon: Link2, disabled: isUrlTabDisabled },
  ];

  const renderMediaPreview = () => (
    <div className="rounded-[18px] border border-[#72383D]/20 bg-[#EFE9E1] overflow-hidden">
      <div className="relative w-full bg-[#322D29] flex items-center justify-center min-h-36 max-h-60">
        {mediaFileType === 'image' ? (
          <img
            src={mediaFilePreview}
            alt="Preview"
            className="w-full max-h-60 object-contain"
          />
        ) : (
          <video
            src={mediaFilePreview}
            controls
            playsInline
            className="w-full max-h-60 bg-black"
          />
        )}
        <button
          type="button"
          onClick={clearMedia}
          className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 hover:bg-black/80 text-white transition-colors"
          title="Remove media"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="p-3 border-t border-[#72383D]/15 space-y-2">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-[12px] bg-[#D1C7BD]/60 text-[#72383D]">
            {mediaFileType === 'video' ? <Film className="w-3.5 h-3.5" /> : <ImageIcon className="w-3.5 h-3.5" />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-[#322D29] truncate">{mediaFile?.name}</p>
            <p className="text-[11px] text-[#7A6E65]">
              {mediaFile ? (mediaFile.size / (1024 * 1024)).toFixed(2) : '0'} MB &nbsp;•&nbsp; {mediaFileType === 'video' ? 'Video' : 'Image'}
            </p>
          </div>
          <button
            type="button"
            onClick={clearMedia}
            className="text-xs font-semibold text-[#7A6E65] hover:text-[#E53935] transition-colors"
          >
            Remove
          </button>
        </div>

        {isUploadingCloudinary && (
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between text-[11px] font-bold text-[#72383D]">
              <span className="flex items-center gap-1.5">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#72383D]" />
                Uploading to Cloudinary...
              </span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full bg-[#D1C7BD]/50 h-2 rounded-full overflow-hidden">
              <div
                className="bg-[#72383D] h-2 rounded-full transition-all duration-200"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {!isUploadingCloudinary && (imageUrl || mediaUrl) && !cloudinaryError && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-[14px] bg-[#4CAF50]/15 border border-[#4CAF50]/30 text-xs">
            <CheckCircle2 className="w-4 h-4 text-[#4CAF50] shrink-0" />
            <span className="font-bold text-[#322D29] shrink-0">
              {(imageUrl || mediaUrl).startsWith('http') ? 'Cloudinary Uploaded:' : 'File Ready:'}
            </span>
            <span className="font-mono text-[#7A6E65] truncate select-all">
              {(imageUrl || mediaUrl).startsWith('http')
                ? (imageUrl || mediaUrl)
                : `${mediaFile?.name} (Ready for AI generation)`}
            </span>
          </div>
        )}

        {!isUploadingCloudinary && cloudinaryError && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 px-3 py-2 rounded-[14px] bg-[#4CAF50]/15 border border-[#4CAF50]/30 text-xs">
              <CheckCircle2 className="w-4 h-4 text-[#4CAF50] shrink-0" />
              <span className="font-bold text-[#322D29] shrink-0">Local File Ready:</span>
              <span className="text-[#7A6E65] truncate">
                {mediaFile?.name} is ready and will be used to generate content!
              </span>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-[14px] bg-[#E53935]/10 border border-[#E53935]/30 text-xs text-[#E53935]">
              <div className="flex items-start gap-2 min-w-0">
                <AlertCircle className="w-4 h-4 text-[#E53935] shrink-0 mt-0.5" />
                <span className="break-words leading-relaxed text-[11px]">
                  Cloudinary: {cloudinaryError}
                </span>
              </div>
              <button
                type="button"
                onClick={() => applyFile(mediaFile)}
                className="px-3 py-1.5 rounded-[10px] bg-[#E53935] hover:bg-[#c62828] text-white font-bold transition-colors shrink-0 self-start sm:self-center text-[11px]"
              >
                Retry Cloudinary
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <form
      onSubmit={handleSubmit}
      className="p-6 sm:p-8 rounded-[18px] bg-white border border-[#72383D]/15 shadow-sm space-y-6 transition-all duration-300"
    >
      {/* Form Header */}
      <div className="flex items-center justify-between border-b border-[#72383D]/15 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-[14px] bg-[#D1C7BD]/50 text-[#72383D]">
            <Sparkles className="w-5 h-5 text-[#72383D]" />
          </div>
          <div>
            <h2 className="text-lg font-serif font-bold text-[#322D29]">Content Parameters</h2>
            <p className="text-xs text-[#7A6E65] font-sans">Specify details for the AI generation engine</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-[12px] text-xs font-semibold text-[#7A6E65] hover:text-[#322D29] hover:bg-[#D1C7BD]/40 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Topic Input */}
      <div>
        <label htmlFor="topic-input" className="block text-xs font-bold uppercase tracking-wider text-[#322D29] mb-2">
          Topic / Keyword <span className="text-[#72383D]">*</span>
        </label>
        <input
          id="topic-input"
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="e.g. AI Automation for Small Business, React 19 Best Practices..."
          className="w-full px-4 py-3 rounded-[18px] bg-white border border-[#72383D]/20 text-[#322D29] placeholder-[#7A6E65]/60 focus:outline-none focus:border-[#72383D] focus:ring-2 focus:ring-[#72383D]/20 text-sm transition-all"
        />
        <div className="mt-2.5 flex flex-wrap gap-1.5 items-center">
          <span className="text-[11px] text-[#7A6E65]">Presets:</span>
          {presetTopics.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setTopic(preset)}
              className="px-2.5 py-1 rounded-[12px] bg-[#EFE9E1] border border-[#72383D]/15 text-[11px] font-medium text-[#322D29] hover:bg-[#D1C7BD]/50 transition-colors"
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      {/* Media Upload Section */}
      <div>
        <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#322D29] mb-3">
          <Upload className="w-3.5 h-3.5 text-[#72383D]" />
          <span>Media Upload <span className="text-[#72383D]">*</span></span>
        </label>

        {/* Tab Switcher */}
        <div className="flex rounded-[18px] bg-[#EFE9E1] p-1 gap-1 mb-4 border border-[#72383D]/15">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              disabled={tab.disabled}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-[14px] text-xs font-bold transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-white text-[#72383D] shadow-sm border border-[#72383D]/30'
                  : 'text-[#7A6E65] hover:text-[#322D29]'
              } ${tab.disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              <tab.icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {tab.id === 'image' && hasFile && mediaFileType === 'image' && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#72383D] animate-pulse ml-1" />
              )}
              {tab.id === 'video' && hasFile && mediaFileType === 'video' && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#72383D] animate-pulse ml-1" />
              )}
              {tab.id === 'url' && hasUrl && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#72383D] animate-pulse ml-1" />
              )}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* Upload Image Tab */}
          {activeTab === 'image' && (
            <motion.div
              key="image"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {mediaFile && mediaFileType === 'image' ? (
                /* File Preview for Image */
                renderMediaPreview()
              ) : (
                /* Drag & Drop Zone for Image */
                <div className="space-y-3">
                  {mediaFile && mediaFileType === 'video' && (
                    <div className="flex items-center justify-between p-3 rounded-[14px] bg-[#D1C7BD]/30 border border-[#72383D]/20 text-xs text-[#322D29]">
                      <div className="flex items-center gap-2 truncate">
                        <Film className="w-4 h-4 text-[#72383D] shrink-0" />
                        <span className="truncate">Active Video: <strong>{mediaFile.name}</strong></span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('video')}
                        className="px-2.5 py-1 rounded-[10px] bg-[#72383D] text-white font-bold text-[11px] shrink-0 hover:bg-[#5F2E32]"
                      >
                        View Video
                      </button>
                    </div>
                  )}

                  <label
                    htmlFor="media-image-input"
                    onDragOver={handleDragOver}
                    onDragEnter={handleDragEnter}
                    onDragLeave={handleDragLeave}
                    onDrop={handleFileDrop}
                    className={`relative flex flex-col items-center justify-center gap-3 p-6 sm:p-8 rounded-[18px] border-2 border-dashed transition-all duration-200 cursor-pointer select-none ${
                      isDragging
                        ? 'border-[#72383D] bg-[#D1C7BD]/40 scale-[1.01]'
                        : 'border-[#72383D]/30 bg-[#EFE9E1] hover:border-[#72383D] hover:bg-[#D1C7BD]/20'
                    }`}
                  >
                    <input
                      id="media-image-input"
                      ref={imageInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/jpg,.jpg,.jpeg,.png,.webp"
                      onChange={handleFileInput}
                      className="sr-only"
                    />
                    <div className={`p-3.5 rounded-[16px] transition-all ${isDragging ? 'bg-[#72383D] text-white scale-110' : 'bg-[#D1C7BD]/50 text-[#72383D]'}`}>
                      <ImageIcon className="w-6 h-6" />
                    </div>
                    <div className="text-center px-4">
                      <p className="text-sm font-bold text-[#322D29]">
                        {isDragging ? 'Drop your image here' : 'Drag & drop image here, or click to browse'}
                      </p>
                      <p className="text-xs text-[#7A6E65] mt-1 font-sans">
                        Supports JPG, JPEG, PNG, WEBP (Max {MAX_IMAGE_SIZE_MB} MB)
                      </p>
                    </div>
                    <span
                      className="mt-1 inline-flex items-center justify-center px-5 py-2.5 rounded-[14px] bg-[#72383D] hover:bg-[#5F2E32] text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
                    >
                      Browse Image Files
                    </span>
                  </label>
                </div>
              )}
            </motion.div>
          )}

          {/* Upload Video Tab */}
          {activeTab === 'video' && (
            <motion.div
              key="video"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {mediaFile && mediaFileType === 'video' ? (
                /* File Preview for Video */
                renderMediaPreview()
              ) : (
                /* Drag & Drop Zone for Video */
                <div className="space-y-3">
                  {mediaFile && mediaFileType === 'image' && (
                    <div className="flex items-center justify-between p-3 rounded-[14px] bg-[#D1C7BD]/30 border border-[#72383D]/20 text-xs text-[#322D29]">
                      <div className="flex items-center gap-2 truncate">
                        <ImageIcon className="w-4 h-4 text-[#72383D] shrink-0" />
                        <span className="truncate">Active Image: <strong>{mediaFile.name}</strong></span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('image')}
                        className="px-2.5 py-1 rounded-[10px] bg-[#72383D] text-white font-bold text-[11px] shrink-0 hover:bg-[#5F2E32]"
                      >
                        View Image
                      </button>
                    </div>
                  )}

                  <label
                    htmlFor="media-video-input"
                    onDragOver={handleDragOver}
                    onDragEnter={handleDragEnter}
                    onDragLeave={handleDragLeave}
                    onDrop={handleFileDrop}
                    className={`relative flex flex-col items-center justify-center gap-3 p-6 sm:p-8 rounded-[18px] border-2 border-dashed transition-all duration-200 cursor-pointer select-none ${
                      isDragging
                        ? 'border-[#72383D] bg-[#D1C7BD]/40 scale-[1.01]'
                        : 'border-[#72383D]/30 bg-[#EFE9E1] hover:border-[#72383D] hover:bg-[#D1C7BD]/20'
                    }`}
                  >
                    <input
                      id="media-video-input"
                      ref={videoInputRef}
                      type="file"
                      accept="video/mp4,video/quicktime,video/webm,video/x-msvideo,video/avi,.mp4,.mov,.webm,.avi,.mkv"
                      onChange={handleFileInput}
                      className="sr-only"
                    />
                    <div className={`p-3.5 rounded-[16px] transition-all ${isDragging ? 'bg-[#72383D] text-white scale-110' : 'bg-[#D1C7BD]/50 text-[#72383D]'}`}>
                      <Film className="w-6 h-6" />
                    </div>
                    <div className="text-center px-4">
                      <p className="text-sm font-bold text-[#322D29]">
                        {isDragging ? 'Drop your video here' : 'Drag & drop video here, or click to browse'}
                      </p>
                      <p className="text-xs text-[#7A6E65] mt-1 font-sans">
                        Supports MP4, MOV, WEBM, AVI, MKV (Max {MAX_FILE_SIZE_MB} MB)
                      </p>
                    </div>
                    <span
                      className="mt-1 inline-flex items-center justify-center px-5 py-2.5 rounded-[14px] bg-[#72383D] hover:bg-[#5F2E32] text-white text-xs font-bold transition-all shadow-sm cursor-pointer"
                    >
                      Browse Video Files
                    </span>
                  </label>
                </div>
              )}
            </motion.div>
          )}

          {/* Paste URL Tab */}
          {activeTab === 'url' && (
            <motion.div
              key="url"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="space-y-3"
            >
              <div className="relative">
                <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                  <Link2 className="w-4 h-4 text-[#7A6E65]" />
                </div>
                <input
                  id="media-url-input"
                  type="url"
                  value={mediaUrl}
                  onChange={handleMediaUrlChange}
                  disabled={isUrlTabDisabled}
                  placeholder="https://example.com/image.jpg or video.mp4"
                  className={`w-full pl-9 pr-4 py-3 rounded-[18px] bg-white border text-sm transition-all focus:outline-none focus:ring-2 ${
                    mediaUrlError
                      ? 'border-[#E53935] focus:ring-[#E53935]/30 text-[#E53935]'
                      : 'border-[#72383D]/20 text-[#322D29] focus:border-[#72383D] focus:ring-[#72383D]/20'
                  } ${isUrlTabDisabled ? 'opacity-40 cursor-not-allowed' : ''}`}
                />
                {mediaUrl && !mediaUrlError && (
                  <button
                    type="button"
                    onClick={() => { setMediaUrl(''); setMediaUrlType(null); setMediaUrlError(''); }}
                    className="absolute inset-y-0 right-3 flex items-center text-[#7A6E65] hover:text-[#322D29]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {mediaUrlError && (
                <div className="flex items-center gap-2 text-xs text-[#E53935]">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                  <span>{mediaUrlError}</span>
                </div>
              )}

              <AnimatePresence>
                {mediaUrl && !mediaUrlError && isValidUrl(mediaUrl) && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="rounded-[18px] overflow-hidden border border-[#72383D]/20 bg-[#322D29]"
                  >
                    {mediaUrlType === 'video' ? (
                      <video
                        src={mediaUrl}
                        controls
                        className="w-full max-h-52"
                        onError={() => setMediaUrlError('Could not load media from this URL.')}
                      />
                    ) : (
                      <img
                        src={mediaUrl}
                        alt="URL Preview"
                        className="w-full max-h-52 object-contain"
                        onError={() => setMediaUrlError('Could not load media from this URL.')}
                      />
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              <p className="text-[11px] text-[#7A6E65]">
                Supported: Image URLs (.jpg .jpeg .png .webp) or Video URLs (.mp4 .mov .avi)
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Audience & Tone */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Audience */}
        <div>
          <label htmlFor="audience-select" className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#322D29] mb-2">
            <Target className="w-3.5 h-3.5 text-[#72383D]" />
            <span>Target Audience</span>
          </label>
          <select
            id="audience-select"
            value={audience}
            onChange={(e) => setAudience(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-[18px] bg-white border border-[#72383D]/20 text-[#322D29] text-sm focus:outline-none focus:border-[#72383D] focus:ring-2 focus:ring-[#72383D]/20 transition-all cursor-pointer"
          >
            {audienceOptions.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
          {audience === 'Custom' && (
            <input
              type="text"
              value={customAudience}
              onChange={(e) => setCustomAudience(e.target.value)}
              placeholder="Specify custom target audience..."
              className="mt-2 w-full px-3.5 py-2 rounded-[14px] bg-white border border-[#72383D]/20 text-[#322D29] text-xs focus:outline-none focus:border-[#72383D]"
            />
          )}
        </div>

        {/* Tone */}
        <div>
          <label htmlFor="tone-select" className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#322D29] mb-2">
            <Smile className="w-3.5 h-3.5 text-[#AC9C8D]" />
            <span>Content Tone</span>
          </label>
          <select
            id="tone-select"
            value={tone}
            onChange={(e) => setTone(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-[18px] bg-white border border-[#72383D]/20 text-[#322D29] text-sm focus:outline-none focus:border-[#72383D] focus:ring-2 focus:ring-[#72383D]/20 transition-all cursor-pointer"
          >
            {toneOptions.map((opt) => (
              <option key={opt} value={opt}>{opt}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Platforms */}
      <div>
        <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#322D29] mb-2.5">
          <Layers className="w-3.5 h-3.5 text-[#72383D]" />
          <span>Platforms</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {Object.keys(platforms).map((plat) => (
            <label
              key={plat}
              className={`flex items-center justify-center gap-2 p-2.5 rounded-[18px] border text-xs font-bold cursor-pointer transition-all ${
                platforms[plat]
                  ? 'bg-[#72383D]/12 border-[#72383D] text-[#322D29] shadow-sm'
                  : 'bg-[#EFE9E1] border-[#72383D]/20 text-[#7A6E65] hover:border-[#72383D]/50'
              }`}
            >
              <input
                type="checkbox"
                checked={platforms[plat]}
                onChange={() => handlePlatformChange(plat)}
                className="sr-only"
              />
              <CheckSquare className={`w-3.5 h-3.5 ${platforms[plat] ? 'text-[#72383D] opacity-100' : 'opacity-40'}`} />
              <span>{plat}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Extra Options */}
      <div>
        <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#322D29] mb-2.5">
          <Sparkle className="w-3.5 h-3.5 text-[#AC9C8D]" />
          <span>Extra Enhancements</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#322D29]">
          {[
            { key: 'generateCTA', label: 'Generate Call To Action (CTA)' },
            { key: 'generateSEO', label: 'Generate SEO Keywords' },
            { key: 'emojiVersion', label: 'Include Rich Emojis' },
            { key: 'longVersion', label: 'Long / Detailed Version' },
            { key: 'shortVersion', label: 'Short / Concise Version' },
          ].map((opt) => (
            <label
              key={opt.key}
              className="flex items-center gap-2.5 p-2 rounded-[12px] hover:bg-[#EFE9E1] cursor-pointer transition-colors"
            >
              <input
                type="checkbox"
                checked={extraOptions[opt.key]}
                onChange={() => handleOptionChange(opt.key)}
                className="w-4 h-4 rounded border-[#72383D]/30 text-[#72383D] focus:ring-[#72383D]"
              />
              <span className="font-medium">{opt.label}</span>
            </label>
          ))}
        </div>
      </div>


      {/* Submit Button */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={isGenerating}
          className="w-full flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-[18px] bg-[#72383D] hover:bg-[#5F2E32] text-white font-bold text-sm shadow-soft hover:shadow-soft-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Send className="w-4 h-4" />
          <span>{isGenerating ? 'Generating with AI...' : 'Generate Content'}</span>
        </button>
      </div>
    </form>
  );
};
