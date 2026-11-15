import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Copy, Check, ChevronDown, ChevronUp, Mail, CheckCircle2,
  Loader2, AlertCircle, Pencil, Save, RotateCcw, X,
} from 'lucide-react';
import { FaInstagram, FaFacebook } from 'react-icons/fa6';
import { useContent } from '../context/ContentContext';
import { apiService } from '../services/api';
import { SocialPublisherModal } from './SocialPublisherModal';

export const OutputCard = ({
  title,
  icon: Icon,
  content,
  platformTag,
  topic,
  imageUrl,
  fieldKey,
  onSave,
}) => {
  const [copied, setCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [publishState, setPublishState] = useState('idle');
  const [publishedPlatform, setPublishedPlatform] = useState(null);

  // Social Publisher Modal state
  const [isPublisherOpen, setIsPublisherOpen] = useState(false);
  const [publisherPlatform, setPublisherPlatform] = useState('Instagram');

  // Edit section state
  const [activeContent, setActiveContent] = useState(content || '');
  const [draftContent, setDraftContent] = useState(content || '');
  const [isEditing, setIsEditing] = useState(false);

  const textareaRef = useRef(null);
  const { currentOutput, showToast, updateCurrentOutputContent } = useContent();

  // Synchronize when the upstream content prop changes (e.g., new generation or history item selected)
  useEffect(() => {
    setActiveContent(content || '');
    setDraftContent(content || '');
    setIsEditing(false);
  }, [content]);

  // Auto-focus textarea when entering edit mode
  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      const len = textareaRef.current.value.length;
      textareaRef.current.setSelectionRange(len, len);
    }
  }, [isEditing]);

  if (!content && !activeContent) return null;

  const characterCount = typeof activeContent === 'string' ? activeContent.length : 0;
  const wordCount = typeof activeContent === 'string' && activeContent.trim()
    ? activeContent.trim().split(/\s+/).length
    : 0;

  const draftCharacterCount = typeof draftContent === 'string' ? draftContent.length : 0;
  const draftWordCount = typeof draftContent === 'string' && draftContent.trim()
    ? draftContent.trim().split(/\s+/).length
    : 0;

  const hasBeenEdited = activeContent !== content;

  const rawImageUrl = imageUrl || currentOutput?.generatedContent?.imageUrl || currentOutput?.generatedContent?.mediaUrl || currentOutput?.imageUrl || '';
  // Sanitize: Allow public HTTP/HTTPS URLs and base64 data URLs
  const isUsableUrl = typeof rawImageUrl === 'string' && (rawImageUrl.startsWith('http://') || rawImageUrl.startsWith('https://') || rawImageUrl.startsWith('data:image/')) && !rawImageUrl.startsWith('blob:');
  const activeImageUrl = isUsableUrl ? rawImageUrl : '';

  const handleCopy = () => {
    navigator.clipboard.writeText(activeContent);
    setCopied(true);
    showToast(`Copied ${title} to clipboard!`, 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleToggleEdit = () => {
    if (!isEditing) {
      setDraftContent(activeContent);
      setIsEditing(true);
      setIsExpanded(true);
    } else {
      setIsEditing(false);
      setDraftContent(activeContent);
    }
  };

  const handleSaveEdit = async () => {
    const newText = draftContent;
    setActiveContent(newText);
    setIsEditing(false);

    if (fieldKey && updateCurrentOutputContent) {
      await updateCurrentOutputContent(fieldKey, newText);
    }
    if (onSave) {
      onSave(newText);
    }

    showToast(`${title} updated successfully!`, 'success');
  };

  const handleCancelEdit = () => {
    setDraftContent(activeContent);
    setIsEditing(false);
  };

  const handleResetToOriginal = async () => {
    setActiveContent(content);
    setDraftContent(content);
    setIsEditing(false);

    if (fieldKey && updateCurrentOutputContent) {
      await updateCurrentOutputContent(fieldKey, content);
    }
    if (onSave) {
      onSave(content);
    }

    showToast(`${title} reset to original AI version`, 'info');
  };

  const handleKeyDown = (e) => {
    // Save on Ctrl+Enter or Cmd+Enter
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleSaveEdit();
    }
    // Cancel on Escape
    if (e.key === 'Escape') {
      e.preventDefault();
      handleCancelEdit();
    }
  };

  const handleSendEmail = async () => {
    const userEmail = prompt("Enter email address to send this content package:", "user@example.com");
    if (!userEmail) return;

    setIsSendingEmail(true);
    try {
      const emailPayload = {
        title,
        content: activeContent,
        topic: topic || currentOutput?.topic || 'AI Social Media Package',
        mediaUrl: activeImageUrl,
        imageUrl: activeImageUrl,
        captions: currentOutput?.generatedContent || {},
        hashtags: currentOutput?.generatedContent?.hashtags || '',
        cta: currentOutput?.generatedContent?.cta || '',
        seoKeywords: currentOutput?.generatedContent?.seoKeywords || '',
      };
      const res = await apiService.sendEmail(userEmail, emailPayload);
      showToast(res.message || `Content package sent to ${userEmail}`, 'success');
    } catch {
      showToast('Failed to dispatch email.', 'error');
    } finally {
      setIsSendingEmail(false);
    }
  };

  const handlePublish = async (targetPlatform) => {
    setPublishState('posting');
    try {
      const hashtags = currentOutput?.generatedContent?.hashtags?.trim() || '';
      const finalCaption = hashtags ? `${activeContent}\n\n${hashtags}` : activeContent;

      const res = await apiService.publishPost({
        platform: targetPlatform.toLowerCase(),
        caption: finalCaption,
        mediaUrl: activeImageUrl,
        imageUrl: activeImageUrl,
        topic: topic || currentOutput?.topic || title,
      });

      if (res && res.success) {
        setPublishState('success');
        setPublishedPlatform(targetPlatform);
        showToast(res.message || `Successfully posted to ${targetPlatform}!`, 'success');
      } else {
        setPublishState('failed');
        showToast(`Failed to post to ${targetPlatform}. Check backend connection.`, 'error');
      }
    } catch {
      setPublishState('failed');
      showToast(`Failed to publish to ${targetPlatform}. Check n8n webhook connection.`, 'error');
    }
  };

  const showPublishIG = platformTag === 'Instagram' || title.toLowerCase().includes('instagram');
  const showPublishFB = platformTag === 'Facebook' || title.toLowerCase().includes('facebook');

  const openPublisher = (targetPlatform) => {
    setPublisherPlatform(targetPlatform);
    setIsPublisherOpen(true);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className={`p-5 sm:p-6 rounded-[18px] bg-white border shadow-sm hover:shadow-soft transition-all duration-300 ${
        isEditing ? 'border-[#72383D]/40 ring-2 ring-[#72383D]/10' : 'border-[#72383D]/15'
      }`}
    >
      {/* Card Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-[14px] bg-[#EFE9E1] text-[#72383D] border border-[#72383D]/15 flex items-center justify-center">
            <Icon className="w-4 h-4 text-[#72383D]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-serif font-bold text-[#322D29]">{title}</h3>
              {platformTag && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#EFE9E1] text-[#322D29] border border-[#72383D]/20">
                  {platformTag}
                </span>
              )}
              {hasBeenEdited && !isEditing && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#72383D]/10 text-[#72383D] border border-[#72383D]/20">
                  <CheckCircle2 className="w-3 h-3 text-[#72383D]" />
                  <span>Edited</span>
                </span>
              )}
              {publishState === 'success' && publishedPlatform && (
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#4CAF50]/15 text-[#4CAF50] border border-[#4CAF50]/30">
                  <CheckCircle2 className="w-3 h-3 text-[#4CAF50]" />
                  <span>Posted {publishedPlatform}</span>
                </span>
              )}
              {publishState === 'failed' && (
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#E53935]/10 text-[#E53935] border border-[#E53935]/30">
                  <AlertCircle className="w-3 h-3 text-[#E53935]" />
                  <span>Failed</span>
                </span>
              )}
            </div>
            <span className="text-xs text-[#7A6E65] font-mono">
              {characterCount} chars • {wordCount} words
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-1.5">
          
          {/* Post to Instagram Button */}
          {showPublishIG && (
            <button
              onClick={() => openPublisher('Instagram')}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-[14px] bg-[#72383D] hover:bg-[#5F2E32] text-white text-xs font-bold shadow-sm transition-all active:scale-95"
              title="Post to Instagram with image file upload"
            >
              <FaInstagram className="w-3.5 h-3.5 text-white" />
              <span>Post to Instagram</span>
            </button>
          )}

          {/* Post to Facebook Button */}
          {showPublishFB && (
            <button
              onClick={() => openPublisher('Facebook')}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-[14px] bg-[#1877F2] hover:bg-[#166FE5] text-white text-xs font-bold shadow-sm transition-all active:scale-95"
              title="Post to Facebook with image file upload"
            >
              <FaFacebook className="w-3.5 h-3.5 text-white" />
              <span>Post to Facebook</span>
            </button>
          )}

          {/* Edit Button */}
          <button
            onClick={handleToggleEdit}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[14px] text-xs font-bold transition-all shadow-sm ${
              isEditing
                ? 'bg-[#72383D] text-white ring-2 ring-[#72383D]/30'
                : 'bg-[#EFE9E1] hover:bg-[#D1C7BD]/50 text-[#322D29] border border-[#72383D]/20'
            }`}
            title={isEditing ? 'Cancel editing' : `Edit ${title}`}
          >
            {isEditing ? (
              <>
                <X className="w-3.5 h-3.5 text-white" />
                <span>Cancel</span>
              </>
            ) : (
              <>
                <Pencil className="w-3.5 h-3.5 text-[#72383D]" />
                <span>Edit</span>
              </>
            )}
          </button>

          {/* Copy Button */}
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-[14px] bg-[#AC9C8D] hover:bg-[#99897A] text-white text-xs font-bold transition-all shadow-sm"
            title="Copy content"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-white" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>

          {/* Email Button */}
          <button
            onClick={handleSendEmail}
            disabled={isSendingEmail}
            className="p-2 rounded-[14px] bg-[#EFE9E1] border border-[#72383D]/20 hover:bg-[#D1C7BD]/40 text-[#322D29] transition-colors"
            title="Dispatch via Email (includes image & captions)"
          >
            <Mail className="w-3.5 h-3.5 text-[#72383D]" />
          </button>

          {/* Expand/Collapse Button */}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 rounded-[14px] bg-[#EFE9E1] border border-[#72383D]/20 hover:bg-[#D1C7BD]/40 text-[#322D29] transition-colors"
            title={isExpanded ? 'Collapse' : 'Expand'}
          >
            {isExpanded ? <ChevronUp className="w-4 h-4 text-[#72383D]" /> : <ChevronDown className="w-4 h-4 text-[#72383D]" />}
          </button>
        </div>
      </div>

      {/* Card Content Body */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="mt-3 overflow-hidden"
          >
            {isEditing ? (
              /* Dedicated Edit Section */
              <div className="space-y-3 p-4 sm:p-5 rounded-[18px] bg-[#FAF8F5] border-2 border-[#72383D]/30 shadow-soft">
                {/* Edit Header Bar */}
                <div className="flex items-center justify-between border-b border-[#72383D]/15 pb-2.5">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 rounded-[10px] bg-[#72383D]/10 text-[#72383D]">
                      <Pencil className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs font-bold uppercase tracking-wider text-[#322D29]">
                      Edit Section • {title}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-[11px] font-mono text-[#7A6E65]">
                    <span>{draftCharacterCount} chars</span>
                    <span>•</span>
                    <span>{draftWordCount} words</span>
                  </div>
                </div>

                {/* Edit Textarea */}
                <div className="relative">
                  <textarea
                    ref={textareaRef}
                    value={draftContent}
                    onChange={(e) => setDraftContent(e.target.value)}
                    onKeyDown={handleKeyDown}
                    rows={Math.max(4, Math.min(14, (draftContent.split('\n').length + 2)))}
                    placeholder={`Customize your ${title.toLowerCase()}...`}
                    className="w-full p-3.5 rounded-[14px] bg-white border border-[#72383D]/25 text-[#322D29] text-sm leading-relaxed placeholder-[#7A6E65]/50 focus:outline-none focus:border-[#72383D] focus:ring-2 focus:ring-[#72383D]/20 font-sans resize-y transition-all shadow-inner"
                  />
                </div>

                {/* Edit Section Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                  <div className="flex items-center gap-2">
                    {hasBeenEdited && (
                      <button
                        type="button"
                        onClick={handleResetToOriginal}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[12px] bg-white border border-[#72383D]/20 text-[11px] font-bold text-[#7A6E65] hover:text-[#72383D] hover:bg-[#EFE9E1] transition-all"
                        title="Revert back to AI generated content"
                      >
                        <RotateCcw className="w-3 h-3 text-[#72383D]" />
                        <span>Reset to AI Original</span>
                      </button>
                    )}
                    <span className="text-[11px] text-[#7A6E65] hidden sm:inline font-sans">
                      Press <kbd className="px-1.5 py-0.5 rounded bg-white border border-[#72383D]/20 font-mono text-[10px]">Ctrl+Enter</kbd> to save
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="px-3.5 py-1.5 rounded-[12px] bg-white border border-[#72383D]/20 text-xs font-bold text-[#7A6E65] hover:text-[#322D29] hover:bg-[#EFE9E1] transition-all"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveEdit}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-[12px] bg-[#72383D] hover:bg-[#5F2E32] text-white text-xs font-bold shadow-sm transition-all active:scale-95"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Changes</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              /* Normal View Mode */
              <div>
                <div className="p-4 rounded-[18px] bg-[#EFE9E1] border border-[#72383D]/15 text-[#322D29] text-sm whitespace-pre-wrap leading-relaxed font-sans select-text">
                  {activeContent}
                </div>

                {/* Footer bar with word count, edited badge, and quick Edit trigger */}
                <div className="mt-2.5 px-1 flex items-center justify-between text-xs text-[#7A6E65]">
                  <div className="flex items-center gap-2">
                    {hasBeenEdited && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#72383D]/10 text-[#72383D] border border-[#72383D]/20">
                        <CheckCircle2 className="w-3 h-3" />
                        Edited
                      </span>
                    )}
                    <span className="font-mono text-[11px]">{wordCount} words</span>
                  </div>

                  <button
                    type="button"
                    onClick={handleToggleEdit}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#72383D] hover:text-[#5F2E32] hover:underline transition-colors"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Edit this section</span>
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Social Media Publisher Modal */}
      <SocialPublisherModal
        isOpen={isPublisherOpen}
        onClose={() => setIsPublisherOpen(false)}
        initialPlatform={publisherPlatform}
        initialCaption={activeContent}
        initialMediaUrl={activeImageUrl}
        topic={topic || currentOutput?.topic || title}
      />
    </motion.div>
  );
};

