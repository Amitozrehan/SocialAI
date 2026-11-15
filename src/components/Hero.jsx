import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, Hash, CheckCircle2 } from 'lucide-react';
import { FaInstagram, FaFacebook } from 'react-icons/fa6';
import { FeatureCard } from './FeatureCard';

export const Hero = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: FaInstagram,
      title: 'Instagram Caption',
      description: 'Engaging, emoji-rich captions with built-in call to actions tailored for high engagement.',
    },
    {
      icon: FaFacebook,
      title: 'Facebook Post',
      description: 'Community-oriented posts designed to spark discussion and drive audience interaction.',
    },
    {
      icon: Hash,
      title: 'AI Hashtags',
      description: 'High-volume and niche tag suggestions categorized for maximum reach.',
    },
  ];

  return (
    <section className="relative overflow-hidden py-16 sm:py-24 lg:py-28">
      {/* Background Soft Glows (Champagne & Rose Gold) */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[650px] h-[650px] bg-gradient-to-tr from-[#D1C7BD]/60 via-[#D1C7BD]/25 to-[#EFE9E1] blur-3xl rounded-full pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Hero Text */}
        <div className="text-center max-w-4xl mx-auto space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#D1C7BD]/50 border border-[#72383D]/20 text-[#322D29] text-xs sm:text-sm font-semibold shadow-sm"
          >
            <Sparkles className="w-4 h-4 text-[#72383D] animate-pulse" />
            <span>Powered by Next-Gen AI & n8n Automation</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl sm:text-6xl lg:text-7xl font-serif font-bold tracking-tight text-[#322D29] leading-[1.15]"
          >
            Generate Professional{' '}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-[#72383D] via-[#AC9C8D] to-[#D1C7BD]">
              Social Media Content
            </span>{' '}
            with AI
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg sm:text-xl text-[#7A6E65] max-w-2xl mx-auto leading-relaxed font-sans"
          >
            Create Instagram captions, Facebook posts, and hashtags in seconds.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
          >
            {/* Primary Button */}
            <button
              onClick={() => navigate('/generator')}
              className="w-full sm:w-auto flex items-center justify-center gap-2.5 px-8 py-4 rounded-[18px] bg-[#72383D] hover:bg-[#5F2E32] text-white font-semibold text-base shadow-soft hover:shadow-soft-lg transition-all duration-300 transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <span>Generate Content</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            {/* Secondary Button */}
            <a
              href="#features"
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 rounded-[18px] bg-[#AC9C8D] hover:bg-[#99897A] text-white font-semibold text-base shadow-sm transition-all duration-300 transform hover:-translate-y-0.5"
            >
              <span>Learn More</span>
            </a>
          </motion.div>

          {/* Quick trust metrics */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm text-[#7A6E65]"
          >
            <span className="flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-4 h-4 text-[#AC9C8D]" /> Multi-Platform Support
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-4 h-4 text-[#AC9C8D]" /> Instant Copy & Export
            </span>
            <span className="flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="w-4 h-4 text-[#AC9C8D]" /> Zero Credit Card Required
            </span>
          </motion.div>
        </div>

        {/* Features Grid Section */}
        <div id="features" className="mt-24">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#322D29]">
              Multi-Platform AI Engine
            </h2>
            <p className="mt-2 text-[#7A6E65] text-sm sm:text-base font-sans">
              One prompt automatically transforms into 8 specialized social media formats.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {features.map((feat) => (
              <FeatureCard
                key={feat.title}
                icon={feat.icon}
                title={feat.title}
                description={feat.description}
                onClick={() => navigate('/generator')}
              />
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};
