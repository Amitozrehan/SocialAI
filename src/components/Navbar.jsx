import React, { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { Sparkles, Menu, X, Home, LayoutDashboard, History, Settings, Zap } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { motion, AnimatePresence } from 'framer-motion';

export const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const navLinks = [
    { name: 'Home', path: '/', icon: Home },
    { name: 'Generator', path: '/generator', icon: Zap },
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'History', path: '/history', icon: History },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  const handleGenerateClick = () => {
    setMobileMenuOpen(false);
    navigate('/generator');
  };

  return (
    <header className="sticky top-0 z-40 w-full glass-nav transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Logo */}
          <NavLink to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-[14px] bg-[#72383D] flex items-center justify-center shadow-md shadow-[#72383D]/25 group-hover:bg-[#5F2E32] transition-all duration-200">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold font-serif text-[#322D29] tracking-tight">
                Social<span className="text-[#72383D] font-sans">AI</span>
              </span>
              <span className="text-[10px] uppercase tracking-widest font-semibold text-[#7A6E65] -mt-1">
                Content Engine
              </span>
            </div>
          </NavLink>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 bg-white/80 p-1.5 rounded-[18px] border border-[#72383D]/15 shadow-sm backdrop-blur-md">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <NavLink
                  key={link.path}
                  to={link.path}
                  className={`relative flex items-center gap-2 px-4 py-2 rounded-[14px] text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'text-[#322D29] font-bold'
                      : 'text-[#7A6E65] hover:text-[#322D29] hover:bg-[#D1C7BD]/40'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeNavTab"
                      className="absolute inset-0 bg-[#72383D]/12 border border-[#72383D]/25 rounded-[14px] -z-0"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    />
                  )}
                  <Icon className={`w-4 h-4 z-10 ${isActive ? 'text-[#72383D]' : 'text-[#7A6E65]'}`} />
                  <span className="z-10">{link.name}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Right Action Controls */}
          <div className="hidden md:flex items-center gap-3">
            <ThemeToggle />
            <button
              onClick={handleGenerateClick}
              className="flex items-center gap-2 px-5 py-2.5 rounded-[18px] bg-[#72383D] hover:bg-[#5F2E32] text-white font-semibold text-sm shadow-soft hover:shadow-soft-lg transition-all duration-200 active:scale-[0.98]"
            >
              <Zap className="w-4 h-4 fill-current text-white" />
              <span>Generate Content</span>
            </button>
          </div>

          {/* Mobile Hamburger Toggle */}
          <div className="flex md:hidden items-center gap-2">
            <ThemeToggle />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2.5 rounded-[18px] bg-white border border-[#72383D]/20 text-[#322D29] focus:outline-none shadow-sm"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6 text-[#72383D]" /> : <Menu className="w-6 h-6 text-[#72383D]" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Slide-Out Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-b border-[#72383D]/15 bg-[#EFE9E1]/95 backdrop-blur-xl px-4 pt-3 pb-6 space-y-3"
          >
            <div className="flex flex-col space-y-1">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = location.pathname === link.path;
                return (
                  <NavLink
                    key={link.path}
                    to={link.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-[18px] text-base font-medium transition-colors ${
                      isActive
                        ? 'bg-[#72383D] text-white font-bold shadow-sm'
                        : 'text-[#322D29] hover:bg-[#D1C7BD]/40'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{link.name}</span>
                  </NavLink>
                );
              })}
            </div>

            <div className="pt-2">
              <button
                onClick={handleGenerateClick}
                className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-[18px] bg-[#72383D] hover:bg-[#5F2E32] text-white font-semibold shadow-soft active:scale-[0.98]"
              >
                <Zap className="w-5 h-5 fill-current" />
                <span>Generate Content Now</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
