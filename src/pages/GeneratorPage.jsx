import React, { useState } from 'react';
import { GeneratorForm } from '../components/GeneratorForm';
import { OutputCard } from '../components/OutputCard';
import { MediaPreviewCard } from '../components/MediaPreviewCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useContent } from '../context/ContentContext';
import { exportToPDF } from '../utils/pdfExport';
import { Hash, Tag, Zap, MessageSquare, Layers, FileDown, Send } from 'lucide-react';
import { FaInstagram, FaFacebook } from 'react-icons/fa6';
import { buildFallbackContent } from '../services/api';
import { SocialPublisherModal } from '../components/SocialPublisherModal';

export const GeneratorPage = () => {
  const { currentOutput, isGenerating } = useContent();
  const [isPublisherOpen, setIsPublisherOpen] = useState(false);

  const handleExportPDF = () => {
    if (currentOutput) {
      exportToPDF(currentOutput);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">

      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-[#72383D]/15 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D1C7BD]/50 text-[#322D29] text-xs font-bold uppercase tracking-wider mb-2">
            <Zap className="w-3.5 h-3.5 text-[#72383D]" />
            <span>AI Content Studio</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#322D29] tracking-tight">
            Content Generator
          </h1>
          <p className="text-sm text-[#7A6E65] mt-1 font-sans">
            Upload your media, set your parameters, and generate customized social media posts across platforms in seconds.
          </p>
        </div>
      </div>

      {/* Desktop 2-Column Layout / Tablet & Mobile Stacked */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

        {/* Left Column: Generator Form */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <GeneratorForm />
        </div>

        {/* Right Column: Generated Output Cards */}
        <div className="lg:col-span-7 space-y-6">
          {isGenerating ? (
            <LoadingSpinner />
          ) : currentOutput ? (
            <div className="space-y-6">

              {/* Output Overview Banner */}
              <div className="p-5 rounded-[18px] bg-[#72383D] text-white shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-xs uppercase tracking-wider font-semibold opacity-90">Active Topic</span>
                  <h2 className="text-lg font-serif font-bold truncate max-w-md">{currentOutput.topic}</h2>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right text-xs opacity-90 hidden sm:block font-mono">
                    <span>{currentOutput.tone} • {currentOutput.audience}</span>
                  </div>

                  <button
                    onClick={handleExportPDF}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-[14px] bg-[#AC9C8D] hover:bg-[#99897A] text-white text-xs font-bold transition-all active:scale-95 shadow-sm"
                    title="Export full package as PDF"
                  >
                    <FileDown className="w-3.5 h-3.5" />
                    <span>Export PDF</span>
                  </button>

                  <button
                    onClick={() => setIsPublisherOpen(true)}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-[14px] bg-white text-[#72383D] hover:bg-[#EFE9E1] text-xs font-bold transition-all active:scale-95 shadow-sm"
                    title="Open Social Media Publisher with Cloudinary upload"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Publish to Social</span>
                  </button>
                </div>
              </div>

              {/* Uploaded Media Preview Card */}
              <MediaPreviewCard
                mediaUrl={currentOutput.generatedContent?.imageUrl || currentOutput.generatedContent?.mediaUrl}
                mediaType={currentOutput.generatedContent?.mediaType || (currentOutput.generatedContent?.imageUrl ? 'image' : null)}
                topic={currentOutput.topic}
              />

              {/* Output Cards */}
              <div className="space-y-4">
                <OutputCard
                  title="Instagram Caption"
                  icon={FaInstagram}
                  fieldKey="instagramCaption"
                  content={
                    currentOutput.generatedContent.instagramCaption ||
                    currentOutput.generatedContent.instagram ||
                    'Generated Instagram caption for ' + currentOutput.topic
                  }
                  platformTag="Instagram"
                  topic={currentOutput.topic}
                  imageUrl={currentOutput.generatedContent?.imageUrl || currentOutput.generatedContent?.mediaUrl}
                />

                <OutputCard
                  title="Facebook Post"
                  icon={FaFacebook}
                  fieldKey="facebookPost"
                  content={
                    currentOutput.generatedContent.facebookPost ||
                    currentOutput.generatedContent.facebook ||
                    'Generated Facebook post for ' + currentOutput.topic
                  }
                  platformTag="Facebook"
                  topic={currentOutput.topic}
                  imageUrl={currentOutput.generatedContent?.imageUrl || currentOutput.generatedContent?.mediaUrl}
                />

                <OutputCard
                  title="AI Hashtags"
                  icon={Hash}
                  fieldKey="hashtags"
                  content={
                    currentOutput.generatedContent.hashtags ||
                    '#' + currentOutput.topic.replace(/\s+/g, '') + ' #AI #SocialMedia'
                  }
                  platformTag="Hashtags"
                  topic={currentOutput.topic}
                />

                <OutputCard
                  title="SEO Keywords"
                  icon={Tag}
                  fieldKey="seoKeywords"
                  content={
                    currentOutput.generatedContent.seoKeywords ||
                    currentOutput.topic.toLowerCase() + ', AI strategy, content generation'
                  }
                  platformTag="SEO"
                  topic={currentOutput.topic}
                />

                <OutputCard
                  title="Call To Action (CTA)"
                  icon={MessageSquare}
                  fieldKey="cta"
                  content={
                    currentOutput.generatedContent.cta ||
                    '👉 Click the link in bio to discover more about ' + currentOutput.topic + '!'
                  }
                  platformTag="CTA"
                  topic={currentOutput.topic}
                />
              </div>

            </div>
          ) : (
            <div className="p-12 text-center rounded-[18px] bg-white border border-[#72383D]/15 text-[#7A6E65] shadow-sm">
              <Layers className="w-10 h-10 mx-auto mb-3 text-[#72383D]" />
              <h3 className="text-base font-serif font-bold text-[#322D29]">No output generated yet</h3>
              <p className="text-xs text-[#7A6E65] mt-1 max-w-sm mx-auto font-sans">
                Upload your media, fill out the parameters on the left, and click "Generate Content" to view your AI-generated results.
              </p>
            </div>
          )}
        </div>

      </div>

      {/* Social Media Publisher Modal */}
      <SocialPublisherModal
        isOpen={isPublisherOpen}
        onClose={() => setIsPublisherOpen(false)}
        initialPlatform="Instagram"
        initialCaption={
          currentOutput?.generatedContent?.instagramCaption ||
          currentOutput?.generatedContent?.facebookPost ||
          ''
        }
        initialMediaUrl={
          currentOutput?.generatedContent?.imageUrl ||
          currentOutput?.generatedContent?.mediaUrl ||
          ''
        }
        topic={currentOutput?.topic}
      />

    </div>
  );
};
