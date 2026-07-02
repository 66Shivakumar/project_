/**
 * PORTABLE MODULE (MOBILE PORTING READY)
 * Results view screen.
 * 
 * Future Mobile App Implementation Note:
 * Logic for calculating recommended schemes and profile summarisation is 100% pure JS.
 * Reuse translations key lookups and map results directly to native FlatList or ScrollView.
 */

import React, { useEffect, useState } from 'react';
import SchemeCard from '../components/SchemeCard';
import schemeService from '../services/schemeService';
import ttsService from '../services/ttsService';

const LOCALE_MAP = {
  en: 'en-IN',
  te: 'te-IN',
  hi: 'hi-IN'
};

const RESULT_ANNOUNCEMENTS = {
  en: "Based on your answers, we found {{count}} recommended government schemes for you.",
  te: "మీ సమాధానాల ఆధారంగా, మేము మీ కోసం {{count}} ప్రభుత్వ పథకాలను కనుగొన్నాము.",
  hi: "आपके उत्तरों के आधार पर, हमें आपके लिए {{count}} अनुशंसित सरकारी योजनाएं मिली हैं।"
};

export default function Results({ profile, gpsData, currentLanguage, translations, onRestart, onSchemeSelect }) {
  const [recommendedSchemes, setRecommendedSchemes] = useState([]);

  useEffect(() => {
    // Compute recommendations on load
    const userState = gpsData?.state || "Unknown";
    const matches = schemeService.getRecommendedSchemes(profile, userState);
    setRecommendedSchemes(matches);

    // Speak results count announcement in selected language (TTS)
    setTimeout(() => {
      const template = RESULT_ANNOUNCEMENTS[currentLanguage] || RESULT_ANNOUNCEMENTS.en;
      const speechText = template.replace("{{count}}", matches.length);
      const locale = LOCALE_MAP[currentLanguage] || 'en-IN';
      ttsService.speak(speechText, locale);
    }, 400);

    return () => {
      ttsService.cancel();
    };
  }, [profile, currentLanguage]);

  return (
    <div className="content-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
        <h2 style={{ color: 'var(--primary-color)' }}>{translations.resultsTitle || 'Eligible Schemes'}</h2>
        <button 
          type="button" 
          onClick={onRestart}
          className="btn-tts"
          style={{ fontSize: '0.8rem', padding: '0.4rem 0.6rem' }}
        >
          {translations.restart || 'Start Over'}
        </button>
      </div>

      <p>{translations.resultsSubtitle || 'We recommended these schemes based on your profile:'}</p>

      {/* Profile Summary Card */}
      <div className="summary-container">
        <div className="summary-item">
          <span className="summary-item-label">{translations.farmerLabel || 'Farmer'}:</span>
          <span className="summary-item-value">{profile.isFarmer ? (translations.yes || 'Yes') : (translations.no || 'No')}</span>
        </div>
        <div className="summary-item">
          <span className="summary-item-label">{translations.studentLabel || 'Student'}:</span>
          <span className="summary-item-value">{profile.isStudent ? (translations.yes || 'Yes') : (translations.no || 'No')}</span>
        </div>
        <div className="summary-item">
          <span className="summary-item-label">{translations.genderLabel || 'Gender'}:</span>
          <span className="summary-item-value">{profile.gender}</span>
        </div>
        <div className="summary-item">
          <span className="summary-item-label">{translations.ageLabel || 'Age'}:</span>
          <span className="summary-item-value">{profile.age}</span>
        </div>
        <div className="summary-item" style={{ gridColumn: 'span 2' }}>
          <span className="summary-item-label">{translations.incomeLabel || 'Income'}:</span>
          <span className="summary-item-value">₹ {Number(profile.income).toLocaleString('en-IN')}</span>
        </div>
        <div className="summary-item" style={{ gridColumn: 'span 2' }}>
          <span className="summary-item-label">{translations.ownsLandLabel || 'Landowner'}:</span>
          <span className="summary-item-value">{profile.ownsLand ? (translations.yes || 'Yes') : (translations.no || 'No')}</span>
        </div>
      </div>

      {/* Schemes Grid */}
      <div className="scheme-list" style={{ marginTop: '0.5rem' }}>
        {recommendedSchemes.length > 0 ? (
          recommendedSchemes.map(scheme => (
            <SchemeCard
              key={scheme.id}
              scheme={scheme}
              currentLanguage={currentLanguage}
              translations={translations}
              onClick={() => onSchemeSelect(scheme)}
            />
          ))
        ) : (
          <div style={{ textAlign: 'center', padding: '2.5rem 1rem', border: '2px dashed #cbd5e1', borderRadius: '0.5rem' }}>
            <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '0.5rem' }}>😔</span>
            <p style={{ fontWeight: 'bold' }}>{translations.noSchemes || 'No schemes found matching your profile.'}</p>
          </div>
        )}
      </div>

      <button 
        type="button" 
        onClick={onRestart}
        className="btn btn-primary"
        style={{ marginTop: '2rem' }}
      >
        ↩ {translations.restart || 'Start Over'}
      </button>
    </div>
  );
}
