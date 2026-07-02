/**
 * PORTABLE MODULE (MOBILE PORTING READY)
 * Language selection screen.
 * 
 * Future Mobile App Implementation Note:
 * This component can be converted directly into a React Native / Flutter screen.
 * Swapping button wrappers for Touchables/Gestures and replacing DOM layout elements
 * with layout primitives (<View> in RN, Center/Column in Flutter) is all that's required.
 */

import React, { useState } from 'react';
import languages from '../data/languages.json';
import ttsService from '../services/ttsService';

const SELECTION_VOICES = {
  en: "English language selected. Tap continue.",
  te: "తెలుగు భాష ఎంచుకోబడింది. కొనసాగించు బటన్ నొక్కండి.",
  hi: "हिंदी भाषा चुनी गई है। आगे बढ़ने के लिए बटन दबाएं।"
};

const PLACEHOLDER_VOICES = {
  en: "Coming soon in this language.",
  te: "ఈ భాష త్వరలో అందుబాటులోకి వస్తుంది.",
  hi: "यह भाषा जल्द ही उपलब्ध होगी।"
};

const LOCALE_MAP = {
  en: 'en-IN',
  te: 'te-IN',
  hi: 'hi-IN'
};

export default function LanguageSelection({ 
  currentLanguage, 
  setCurrentLanguage, 
  translations, 
  onContinue,
  onBack,
  gpsLanguage 
}) {
  const [errorText, setErrorText] = useState('');

  const handleLanguageClick = (lang) => {
    setErrorText('');
    
    if (!lang.active) {
      // Handle Coming Soon placeholder warning
      const warnMsg = translations.comingSoon || "Coming Soon in this language!";
      setErrorText(`${lang.name}: ${warnMsg}`);
      
      const locale = LOCALE_MAP[currentLanguage] || 'en-IN';
      const voiceMsg = PLACEHOLDER_VOICES[currentLanguage] || PLACEHOLDER_VOICES.en;
      ttsService.speak(voiceMsg, locale);
      return;
    }

    setCurrentLanguage(lang.code);
    
    // Announce choice
    const voiceLocale = lang.locale;
    const announceMsg = SELECTION_VOICES[lang.code] || `Welcome. ${lang.name} selected.`;
    ttsService.speak(announceMsg, voiceLocale);
  };

  return (
    <div className="content-container">
      <h2>{translations.selectLangTitle || 'Select Language'}</h2>
      
      {errorText && (
        <div className="status-banner status-banner-error">
          <span>⚠️</span>
          <span>{errorText}</span>
        </div>
      )}

      <div className="options-grid" style={{ margin: '1rem 0' }}>
        {languages.map((lang) => {
          const isSelected = currentLanguage === lang.code;
          const isSuggested = gpsLanguage && gpsLanguage.toLowerCase() === lang.name.toLowerCase();
          
          return (
            <button
              key={lang.code}
              type="button"
              className={`card-option ${isSelected ? 'selected' : ''}`}
              onClick={() => handleLanguageClick(lang)}
              style={{
                opacity: lang.active ? 1 : 0.6,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                <span style={{ fontSize: '1.2rem', fontWeight: '700' }}>{lang.nativeName}</span>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{lang.name}</span>
              </div>
              
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                {isSuggested && (
                  <span style={{ 
                    fontSize: '0.75rem', 
                    backgroundColor: 'var(--primary-color)', 
                    color: '#fff', 
                    padding: '0.15rem 0.4rem', 
                    borderRadius: '4px',
                    fontWeight: '600'
                  }}>
                    GPS
                  </span>
                )}
                {!lang.active && (
                  <span style={{ fontSize: '0.75rem', color: 'var(--accent-orange)' }}>
                    (Placeholder)
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="page-actions">
        <button type="button" onClick={onBack} className="btn btn-secondary">
          {translations.back || 'Back'}
        </button>
        <button 
          type="button" 
          onClick={onContinue} 
          className="btn btn-primary"
          disabled={!currentLanguage}
        >
          {translations.continue || 'Continue'}
        </button>
      </div>
    </div>
  );
}
