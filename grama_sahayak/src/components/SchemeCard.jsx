/**
 * PORTABLE MODULE (MOBILE PORTING READY)
 * Scheme card element.
 * 
 * Future Mobile App Implementation Note:
 * On React Native / Flutter, keep translations lookup and logic identical.
 * Swap buttons to native buttons/gestures, and wrap inline SVGs in custom 
 * icon assets (e.g. react-native-svg or custom SVG widgets in Flutter).
 */

import React, { useState, useEffect } from 'react';
import ttsService from '../services/ttsService';

const LOCALE_MAP = {
  en: 'en-IN',
  te: 'te-IN',
  hi: 'hi-IN'
};

export default function SchemeCard({ scheme, currentLanguage, translations, onClick }) {
  const [isSpeaking, setIsSpeaking] = useState(false);

  // Stop speaking when language or scheme changes
  useEffect(() => {
    return () => {
      ttsService.cancel();
      setIsSpeaking(false);
    };
  }, [currentLanguage, scheme]);

  const schemeDetails = scheme.translations[currentLanguage] || scheme.translations.en || {};
  const name = schemeDetails.name || 'Scheme Name';
  const description = schemeDetails.description || 'Description';
  const benefit = schemeDetails.benefit || 'Benefit';

  const handleSpeech = (e) => {
    e.stopPropagation(); // Prevent card body toggle expansion
    
    if (isSpeaking) {
      ttsService.cancel();
      setIsSpeaking(false);
    } else {
      setIsSpeaking(true);
      const textToSpeak = `${name}. ${description}. Benefit is: ${benefit}.`;
      const locale = LOCALE_MAP[currentLanguage] || 'en-IN';
      
      ttsService.speak(textToSpeak, locale, {
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false)
      });
    }
  };

  return (
    <div 
      className="scheme-card" 
      onClick={onClick}
      style={{ cursor: 'pointer', border: '2px solid #e2e8f0' }}
    >
      <div className="scheme-card-header">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="scheme-category-badge">{scheme.category}</span>
            {scheme.schemeType && (
              <span style={{
                fontSize: '0.75rem',
                border: scheme.schemeType === 'Central' ? '1px solid #94a3b8' : '1px solid #22c55e',
                color: scheme.schemeType === 'Central' ? '#475569' : '#16a34a',
                padding: '0.15rem 0.4rem',
                borderRadius: '1rem',
                fontWeight: 'bold'
              }}>
                {scheme.schemeType === 'Central' ? 'Central Scheme' : `${scheme.state} Scheme`}
              </span>
            )}
          </div>
          <h3 style={{ marginTop: '0.25rem', color: 'var(--primary-color)' }}>{name}</h3>
        </div>
        <span style={{ 
          fontSize: '0.8rem', 
          backgroundColor: '#dcfce7', 
          color: 'var(--primary-color)', 
          padding: '0.2rem 0.5rem', 
          borderRadius: '4px',
          fontWeight: '700'
        }}>
          {translations.eligible || 'Eligible'}
        </span>
      </div>

      <p style={{ marginTop: '0.5rem' }}>{description}</p>

      <div className="scheme-benefit-box" style={{ marginTop: '0.5rem' }}>
        <div className="benefit-label">{translations.benefitLabel || 'Benefit'}</div>
        <div className="benefit-value">{benefit}</div>

        <button 
          type="button" 
          onClick={handleSpeech}
          className={`btn-tts ${isSpeaking ? 'speaking' : ''}`}
        >
          <svg viewBox="0 0 24 24" style={{ width: '1rem', height: '1rem', fill: 'currentColor' }}>
            {isSpeaking ? (
              <path d="M4 9h4v6H4zm12 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM13.5 2v4.88l3.72-3.72zm-8.8 8.8L3 12.5v1.27l1.7-.85zm12.3-5l-.7.7 2.2 2.2.7-.7zm1.1 5c0 3.31-2.69 6-6 6h-.5v1.5H18c4.14 0 7.5-3.36 7.5-7.5zm-5 5v1.5h-1.5v-1.5z"/>
            ) : (
              <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
            )}
          </svg>
          <span>
            {isSpeaking ? (translations.stop || 'Stop') : (translations.listenDetails || 'Listen to Details')}
          </span>
        </button>
      </div>
    </div>
  );
}
