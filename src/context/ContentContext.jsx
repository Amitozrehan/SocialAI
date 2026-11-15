import React, { createContext, useContext, useState, useEffect } from 'react';
import { initialHistory } from '../data/dummyData';
import { apiService, buildFallbackContent } from '../services/api';

const ContentContext = createContext();

export const ContentProvider = ({ children }) => {
  const [history, setHistory] = useState([]);
  const [currentOutput, setCurrentOutput] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [toast, setToast] = useState(null);

  // Load initial history and ensure all records have clean platforms and content
  useEffect(() => {
    const loadData = async () => {
      const data = await apiService.fetchHistory();
      const records = Array.isArray(data) && data.length > 0 ? data : initialHistory;
      const allowedPlatforms = ['Instagram', 'Facebook'];
      const allowedContentKeys = [
        'instagramCaption', 'instagram',
        'facebookPost', 'facebook',
        'hashtags', 'imagePrompt', 'imageUrl',
        'mediaUrl', 'mediaType', 'seoKeywords', 'cta'
      ];
      const migrated = records.map((item) => {
        const platforms = (item.platforms || []).filter((p) => allowedPlatforms.includes(p));
        const cleanContent = {};
        if (item.generatedContent) {
          Object.keys(item.generatedContent).forEach((k) => {
            if (allowedContentKeys.includes(k)) {
              cleanContent[k] = item.generatedContent[k];
            }
          });
        }
        return {
          ...item,
          platforms: platforms.length > 0 ? platforms : allowedPlatforms,
          generatedContent: cleanContent,
        };
      });

      setHistory(migrated);
      await apiService.saveHistory(migrated);
      if (migrated && migrated.length > 0) {
        setCurrentOutput(migrated[0]);
      }
    };
    loadData();
  }, []);

  const showToast = (message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
  };

  const clearToast = () => {
    setToast(null);
  };

  const handleGenerate = async (formData) => {
    setIsGenerating(true);
    try {
      const response = await apiService.generateContent(formData);
      if (response.success) {
        setCurrentOutput(response.data);
        const updatedHistory = [response.data, ...history];
        setHistory(updatedHistory);
        await apiService.saveHistory(updatedHistory);
        showToast(response.message || 'Social media content generated successfully!', 'success');
      } else {
        showToast(response.error || 'n8n backend request failed.', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Failed to generate content. Please check your n8n backend server.', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDeleteHistoryItem = async (id) => {
    const updated = history.filter((item) => item.id !== id);
    setHistory(updated);
    await apiService.saveHistory(updated);
    if (currentOutput && currentOutput.id === id) {
      setCurrentOutput(updated[0] || null);
    }
    showToast('Record deleted from history', 'info');
  };

  const updateCurrentOutputContent = async (fieldKey, newText) => {
    if (!currentOutput || !fieldKey) return;

    // Field alias mappings so both keys stay synchronized
    const aliasMap = {
      instagramCaption: 'instagram',
      instagram: 'instagramCaption',
      facebookPost: 'facebook',
      facebook: 'facebookPost',
      linkedInPost: 'linkedin',
      linkedin: 'linkedInPost',
      twitterThread: 'twitter',
      twitter: 'twitterThread',
    };

    const updatedGeneratedContent = {
      ...currentOutput.generatedContent,
      [fieldKey]: newText,
    };

    if (aliasMap[fieldKey]) {
      updatedGeneratedContent[aliasMap[fieldKey]] = newText;
    }

    const updatedRecord = {
      ...currentOutput,
      generatedContent: updatedGeneratedContent,
    };

    setCurrentOutput(updatedRecord);
    const updatedHistory = history.map((item) => (item.id === currentOutput.id ? updatedRecord : item));
    setHistory(updatedHistory);
    await apiService.saveHistory(updatedHistory);
  };

  return (
    <ContentContext.Provider
      value={{
        history,
        currentOutput,
        setCurrentOutput,
        isGenerating,
        handleGenerate,
        handleDeleteHistoryItem,
        updateCurrentOutputContent,
        toast,
        showToast,
        clearToast,
      }}
    >
      {children}
    </ContentContext.Provider>
  );
};

export const useContent = () => {
  const context = useContext(ContentContext);
  if (!context) {
    throw new Error('useContent must be used within a ContentProvider');
  }
  return context;
};
