import React from 'react';
import { NavLink } from 'react-router-dom';
import { Sparkles, Shield, FileText } from 'lucide-react';
import { FaGithub } from 'react-icons/fa6';

export const Footer = () => {
  return (
    <footer className="border-t border-[#72383D]/15 bg-[#EFE9E1]/90 backdrop-blur-md transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 lg:gap-12">
          
          {/* Column 1: Brand Info */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-[14px] bg-[#72383D] flex items-center justify-center shadow-md shadow-[#72383D]/20">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold font-serif text-[#322D29]">
                Social<span className="text-[#72383D] font-sans">AI</span>
              </span>
            </div>
            <p className="text-sm text-[#7A6E65] leading-relaxed">
              Empowering creators, marketers, and businesses to generate high-converting social media content across all platforms in seconds with AI.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub Repository"
                className="p-2.5 rounded-[14px] bg-white border border-[#72383D]/15 text-[#181717] hover:border-[#72383D] transition-all shadow-sm"
              >
                <FaGithub className="w-4 h-4 text-[#181717]" />
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#322D29] mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm text-[#7A6E65]">
              <li>
                <NavLink to="/" className="hover:text-[#72383D] transition-colors">
                  Home
                </NavLink>
              </li>
              <li>
                <NavLink to="/generator" className="hover:text-[#72383D] transition-colors">
                  Content Generator
                </NavLink>
              </li>
              <li>
                <NavLink to="/dashboard" className="hover:text-[#72383D] transition-colors">
                  Analytics Dashboard
                </NavLink>
              </li>
              <li>
                <NavLink to="/history" className="hover:text-[#72383D] transition-colors">
                  Generation History
                </NavLink>
              </li>
              <li>
                <NavLink to="/settings" className="hover:text-[#72383D] transition-colors">
                  Settings & API Webhook
                </NavLink>
              </li>
            </ul>
          </div>

          {/* Column 3: Features */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#322D29] mb-4">
              AI Features
            </h3>
            <ul className="space-y-2.5 text-sm text-[#7A6E65]">
              <li>Instagram Captions</li>
              <li>Facebook Announcements</li>
              <li>AI Hashtag Generator</li>
              <li>Midjourney & DALL-E Image Prompts</li>
            </ul>
          </div>

          {/* Column 4: Legal & System Status */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#322D29] mb-4">
              Legal & Compliance
            </h3>
            <ul className="space-y-2.5 text-sm text-[#7A6E65] mb-6">
              <li className="flex items-center gap-2 cursor-pointer hover:text-[#72383D] transition-colors">
                <Shield className="w-4 h-4 text-[#AC9C8D]" />
                <span>Privacy Policy</span>
              </li>
              <li className="flex items-center gap-2 cursor-pointer hover:text-[#72383D] transition-colors">
                <FileText className="w-4 h-4 text-[#72383D]" />
                <span>Terms of Service</span>
              </li>
            </ul>
            <div className="p-3.5 rounded-[18px] bg-white border border-[#72383D]/15 shadow-sm">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#4CAF50] animate-pulse" />
                <span className="text-xs font-bold text-[#322D29]">
                  n8n API Integration Ready
                </span>
              </div>
            </div>
          </div>

        </div>

        <div className="mt-12 pt-8 border-t border-[#72383D]/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#7A6E65]">
          <p>© {new Date().getFullYear()} SocialAI Content Generator. All rights reserved.</p>
          <div className="flex items-center gap-1">
            <span>Built with precision for modern SaaS teams</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
