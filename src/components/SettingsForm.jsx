import React, { useState } from 'react';
import { Save, Sliders, Globe, Cpu, Bell, Link2, CheckCircle, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { defaultSettings } from '../data/dummyData';
import { useContent } from '../context/ContentContext';
import { useTheme } from '../context/ThemeContext';
import { testCloudinaryConnection } from '../services/cloudinary';

export const SettingsForm = () => {
  const { showToast } = useContent();
  const { setTheme } = useTheme();

  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('user_settings');
    return saved ? JSON.parse(saved) : defaultSettings;
  });

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [testingCloudinary, setTestingCloudinary] = useState(false);
  const [testResult, setTestResult] = useState(null);

  const handleChange = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    localStorage.setItem('user_settings', JSON.stringify(settings));
    if (settings.theme !== 'system') {
      setTheme(settings.theme);
    }
    setSavedSuccess(true);
    showToast('Settings saved successfully!', 'success');
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleTestCloudinary = async () => {
    setTestingCloudinary(true);
    setTestResult(null);
    try {
      const res = await testCloudinaryConnection(settings.cloudinaryCloudName, settings.cloudinaryUploadPreset);
      setTestResult({ success: true, message: res.message || 'Cloudinary credentials verified successfully!' });
      showToast('Cloudinary connection verified!', 'success');
    } catch (err) {
      setTestResult({ success: false, message: err.message });
      showToast('Cloudinary test failed: ' + err.message, 'error');
    } finally {
      setTestingCloudinary(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6 max-w-3xl font-sans">
      
      {/* General Configuration Card */}
      <div className="p-6 sm:p-8 rounded-[18px] bg-white border border-[#72383D]/15 shadow-sm space-y-6">
        <div className="flex items-center gap-2.5 border-b border-[#72383D]/15 pb-4">
          <div className="p-2 rounded-[14px] bg-[#D1C7BD]/50 text-[#72383D]">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-serif font-bold text-[#322D29]">General Preferences</h2>
            <p className="text-xs text-[#7A6E65]">Configure theme, language, and model parameters</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          
          {/* Theme Selector */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#322D29] mb-2">
              Appearance Theme
            </label>
            <select
              value={settings.theme}
              onChange={(e) => handleChange('theme', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-[18px] bg-white border border-[#72383D]/20 text-[#322D29] text-sm focus:outline-none focus:border-[#72383D] focus:ring-2 focus:ring-[#72383D]/20 cursor-pointer"
            >
              <option value="system">Light Theme (Default)</option>
              <option value="light">Light Theme</option>
            </select>
          </div>

          {/* Language Selector */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#322D29] mb-2">
              <Globe className="w-3.5 h-3.5 text-[#AC9C8D]" />
              <span>Language</span>
            </label>
            <select
              value={settings.language}
              onChange={(e) => handleChange('language', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-[18px] bg-white border border-[#72383D]/20 text-[#322D29] text-sm focus:outline-none focus:border-[#72383D] focus:ring-2 focus:ring-[#72383D]/20 cursor-pointer"
            >
              <option value="English (US)">English (US)</option>
              <option value="Spanish">Spanish (Español)</option>
              <option value="French">French (Français)</option>
              <option value="German">German (Deutsch)</option>
              <option value="Japanese">Japanese (日本語)</option>
            </select>
          </div>

          {/* Preferred AI Model */}
          <div className="sm:col-span-2">
            <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#322D29] mb-2">
              <Cpu className="w-3.5 h-3.5 text-[#72383D]" />
              <span>Preferred AI Model</span>
            </label>
            <select
              value={settings.preferredModel}
              onChange={(e) => handleChange('preferredModel', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-[18px] bg-white border border-[#72383D]/20 text-[#322D29] text-sm focus:outline-none focus:border-[#72383D] focus:ring-2 focus:ring-[#72383D]/20 cursor-pointer"
            >
              <option value="GPT-4o (Recommended)">GPT-4o (Recommended - Best Speed & Quality)</option>
              <option value="Claude 3.5 Sonnet">Claude 3.5 Sonnet (Best Creative Writing)</option>
              <option value="Gemini 1.5 Pro">Gemini 1.5 Pro (Multimodal Support)</option>
              <option value="Llama 3 70B">Llama 3 70B (Open Weights Engine)</option>
            </select>
          </div>

        </div>
      </div>

      {/* Integration & Notification Card */}
      <div className="p-6 sm:p-8 rounded-[18px] bg-white border border-[#72383D]/15 shadow-sm space-y-6">
        <div className="flex items-center gap-2.5 border-b border-[#72383D]/15 pb-4">
          <div className="p-2 rounded-[14px] bg-[#AC9C8D]/20 text-[#AC9C8D]">
            <Link2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-serif font-bold text-[#322D29]">Integration & Notifications</h2>
            <p className="text-xs text-[#7A6E65]">Manage n8n webhook connection and email triggers</p>
          </div>
        </div>

        {/* n8n Content Generation Webhook URL */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#322D29] mb-2">
            n8n Content Generation Webhook URL
          </label>
          <input
            type="url"
            value={settings.webhookUrl || ''}
            onChange={(e) => handleChange('webhookUrl', e.target.value)}
            placeholder="http://localhost:5678/webhook-test/AI-Social-Media-Content-Generator"
            className="w-full px-4 py-2.5 rounded-[18px] bg-white border border-[#72383D]/20 text-[#322D29] text-sm font-mono focus:outline-none focus:border-[#72383D] focus:ring-2 focus:ring-[#72383D]/20"
          />
          <p className="mt-1 text-[11px] text-[#7A6E65]">
            Main endpoint called when clicking "Generate Content" to craft captions & social updates.
          </p>
        </div>

        {/* n8n Social Publishing Webhook URL */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-[#322D29] mb-2">
            n8n Social Publishing Webhook URL (FB & IG)
          </label>
          <input
            type="url"
            value={settings.publishWebhookUrl || ''}
            onChange={(e) => handleChange('publishWebhookUrl', e.target.value)}
            placeholder="http://localhost:5678/webhook-test/content%20publisher"
            className="w-full px-4 py-2.5 rounded-[18px] bg-white border border-[#72383D]/20 text-[#322D29] text-sm font-mono focus:outline-none focus:border-[#72383D] focus:ring-2 focus:ring-[#72383D]/20"
          />
          <p className="mt-1 text-[11px] text-[#7A6E65]">
            Endpoint called when auto-posting or clicking "Post to Instagram" / "Post to Facebook".
          </p>
        </div>

        {/* Cloudinary Media Storage Configuration */}
        <div className="pt-4 border-t border-[#72383D]/15 space-y-3">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#322D29]">
              Cloudinary Media Upload (Optional - for Meta Auto-Posting)
            </h3>
            <p className="text-[11px] text-[#7A6E65] mt-0.5">
              Local image uploads work automatically without any setup! If you want public URLs for direct Instagram/Facebook publishing via n8n, configure an <strong>Unsigned Upload Preset</strong> below.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#322D29] mb-1.5">
                Cloud Name
              </label>
              <input
                type="text"
                value={settings.cloudinaryCloudName || ''}
                onChange={(e) => {
                  handleChange('cloudinaryCloudName', e.target.value);
                  setTestResult(null);
                }}
                placeholder="e.g. my-cloud-name"
                className="w-full px-3.5 py-2.5 rounded-[18px] bg-white border border-[#72383D]/20 text-[#322D29] text-sm font-mono focus:outline-none focus:border-[#72383D] focus:ring-2 focus:ring-[#72383D]/20"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#322D29] mb-1.5">
                Unsigned Upload Preset
              </label>
              <input
                type="text"
                value={settings.cloudinaryUploadPreset || ''}
                onChange={(e) => {
                  handleChange('cloudinaryUploadPreset', e.target.value);
                  setTestResult(null);
                }}
                placeholder="e.g. my_unsigned_preset"
                className="w-full px-3.5 py-2.5 rounded-[18px] bg-white border border-[#72383D]/20 text-[#322D29] text-sm font-mono focus:outline-none focus:border-[#72383D] focus:ring-2 focus:ring-[#72383D]/20"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={handleTestCloudinary}
              disabled={testingCloudinary || !settings.cloudinaryCloudName || !settings.cloudinaryUploadPreset}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[14px] bg-[#EFE9E1] hover:bg-[#D1C7BD]/50 text-[#72383D] text-xs font-bold border border-[#72383D]/20 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {testingCloudinary && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{testingCloudinary ? 'Testing Connection...' : 'Test Cloudinary Connection'}</span>
            </button>
            <p className="text-[11px] text-[#7A6E65]">
              Important: In Cloudinary Dashboard, ensure <strong>Signing Mode = Unsigned</strong>.
            </p>
          </div>

          {testResult && (
            <div className={`flex items-start gap-2 p-3 rounded-[14px] text-xs ${
              testResult.success
                ? 'bg-[#4CAF50]/15 border border-[#4CAF50]/30 text-[#2E7D32]'
                : 'bg-[#E53935]/10 border border-[#E53935]/30 text-[#E53935]'
            }`}>
              {testResult.success ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span className="leading-relaxed">{testResult.message}</span>
            </div>
          )}
        </div>

        {/* Notification Toggles */}
        <div className="space-y-3 pt-2">
          <label className="flex items-center justify-between p-3.5 rounded-[18px] bg-[#EFE9E1] border border-[#72383D]/15 cursor-pointer">
            <div className="flex items-center gap-2.5">
              <Bell className="w-4 h-4 text-[#72383D]" />
              <div>
                <span className="text-xs font-bold text-[#322D29]">Email Notifications</span>
                <p className="text-[11px] text-[#7A6E65]">Receive copy of generated content via email</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.emailNotifications}
              onChange={(e) => handleChange('emailNotifications', e.target.checked)}
              className="w-4 h-4 rounded border-[#72383D]/30 text-[#72383D] focus:ring-[#72383D]"
            />
          </label>
        </div>

      </div>

      {/* Connected Social Publishing Channels Card */}
      <div className="p-6 sm:p-8 rounded-[18px] bg-white border border-[#72383D]/15 shadow-sm space-y-6">
        <div className="flex items-center gap-2.5 border-b border-[#72383D]/15 pb-4">
          <div className="p-2 rounded-[14px] bg-[#D1C7BD]/50 text-[#72383D]">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-serif font-bold text-[#322D29]">Connected Social Accounts</h2>
            <p className="text-xs text-[#7A6E65]">Manage Meta API connections for Instagram & Facebook auto-posting</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-[18px] bg-[#EFE9E1] border border-[#72383D]/15 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-[12px] bg-gradient-to-tr from-[#f89b29] via-[#ff0f7b] to-[#833ab4] text-white font-bold text-xs">
                IG
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#322D29]">Instagram Business</h4>
                <p className="text-[11px] font-mono text-[#AC9C8D]">Connected via n8n</p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#AC9C8D]/20 text-[#322D29] border border-[#AC9C8D]/30">
              Active
            </span>
          </div>

          <div className="p-4 rounded-[18px] bg-[#EFE9E1] border border-[#72383D]/15 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-[12px] bg-[#1877F2] text-white font-bold text-xs">
                FB
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#322D29]">Facebook Page</h4>
                <p className="text-[11px] font-mono text-[#AC9C8D]">Connected via n8n</p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#AC9C8D]/20 text-[#322D29] border border-[#AC9C8D]/30">
              Active
            </span>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          type="submit"
          className="flex items-center gap-2 px-8 py-3.5 rounded-[18px] bg-[#72383D] hover:bg-[#5F2E32] text-white font-bold text-sm shadow-soft hover:shadow-soft-lg transition-all"
        >
          {savedSuccess ? <CheckCircle className="w-4 h-4 text-white" /> : <Save className="w-4 h-4" />}
          <span>{savedSuccess ? 'Saved!' : 'Save Settings'}</span>
        </button>
      </div>

    </form>
  );
};
