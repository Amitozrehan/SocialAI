import React from 'react';
import { Hero } from '../components/Hero';
import { GeneratorForm } from '../components/GeneratorForm';
import { OutputCard } from '../components/OutputCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useContent } from '../context/ContentContext';
import { Hash, Sparkles, Tag, MessageSquare } from 'lucide-react';
import { FaInstagram, FaFacebook } from 'react-icons/fa6';
import { buildFallbackContent } from '../services/api';

export const HomePage = () => {
  const { currentOutput, isGenerating } = useContent();


  return (
    <div className="space-y-20 pb-20">
      
      {/* Hero Section with Feature Cards */}
      <Hero />

      {/* Divider */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-[1px] bg-[#72383D]/15" />
      </div>

      {/* Embedded Live Generator Workspace Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#D1C7BD]/50 text-[#322D29] uppercase tracking-wider">
            Interactive Workspace
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-[#322D29] mt-3">
            Try the Content Generator Live
          </h2>
          <p className="text-sm text-[#7A6E65] mt-2 font-sans">
            Input a topic below and watch AI transform it into platform-optimized posts.
          </p>
        </div>

        {/* 2-Column Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Form */}
          <div className="lg:col-span-5">
            <GeneratorForm />
          </div>

          {/* Right Column: Output Showcase */}
          <div className="lg:col-span-7 space-y-5">
            {isGenerating ? (
              <LoadingSpinner />
            ) : currentOutput ? (
              <>
                <div className="flex items-center justify-between px-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#72383D]" />
                    <h3 className="text-base font-bold text-[#322D29]">
                      Generated Output for "{currentOutput.topic}"
                    </h3>
                  </div>
                  <span className="text-xs text-[#7A6E65] font-mono">
                    {currentOutput.date}
                  </span>
                </div>

                <div className="space-y-4 max-h-[720px] overflow-y-auto pr-1">
                  <OutputCard
                    title="Instagram Caption"
                    icon={FaInstagram}
                    fieldKey="instagramCaption"
                    content={
                      currentOutput.generatedContent.instagramCaption ||
                      currentOutput.generatedContent.instagram ||
                      "Generated Instagram caption for " + currentOutput.topic
                    }
                    platformTag="Instagram"
                  />

                  <OutputCard
                    title="Facebook Post"
                    icon={FaFacebook}
                    fieldKey="facebookPost"
                    content={
                      currentOutput.generatedContent.facebookPost ||
                      currentOutput.generatedContent.facebook ||
                      "Generated Facebook post for " + currentOutput.topic
                    }
                    platformTag="Facebook"
                  />

                  <OutputCard
                    title="AI Hashtags"
                    icon={Hash}
                    fieldKey="hashtags"
                    content={
                      currentOutput.generatedContent.hashtags ||
                      "#" + currentOutput.topic.replace(/\s+/g, '') + " #AI #SocialMedia"
                    }
                    platformTag="Hashtags"
                  />

                  <OutputCard
                    title="Call To Action (CTA)"
                    icon={MessageSquare}
                    fieldKey="cta"
                    content={
                      currentOutput.generatedContent.cta ||
                      "👉 Click the link in bio to discover more about " + currentOutput.topic + "!"
                    }
                    platformTag="CTA"
                  />

                  <OutputCard
                    title="SEO Keywords"
                    icon={Tag}
                    fieldKey="seoKeywords"
                    content={
                      currentOutput.generatedContent.seoKeywords ||
                      currentOutput.topic.toLowerCase() + ", AI strategy, content generation"
                    }
                    platformTag="SEO"
                  />
                </div>
              </>
            ) : (
              <div className="p-12 text-center rounded-[18px] bg-white border border-[#72383D]/15 shadow-sm text-[#7A6E65]">
                <p className="text-sm">Fill out the parameters on the left and click "Generate Content" to view AI outputs.</p>
              </div>
            )}
          </div>

        </div>
      </section>
    </div>
  );
};
