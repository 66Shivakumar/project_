/**
 * PORTABLE MODULE (MOBILE PORTING READY)
 * Home Screen.
 * 
 * Future Mobile App Implementation Note:
 * On React Native / Flutter, swap browser Geolocation API with 'react-native-geolocation-service'
 * or 'geolocator' package. Keep logic for mapping coordinates to local capitals identical.
 */

import React, { useState, useEffect } from 'react';
import stateLanguageMap from '../data/stateLanguageMap.json';

const STATE_CAPITALS = [
  { name: "Telangana", lat: 17.3850, lon: 78.4867, lang: "Telugu" },
  { name: "Andhra Pradesh", lat: 16.5062, lon: 80.6480, lang: "Telugu" },
  { name: "Uttar Pradesh", lat: 26.8467, lon: 80.9462, lang: "Hindi" },
  { name: "Delhi", lat: 28.6139, lon: 77.2090, lang: "Hindi" },
  { name: "Maharashtra", lat: 19.0760, lon: 72.8777, lang: "Marathi" },
  { name: "Tamil Nadu", lat: 13.0827, lon: 80.2707, lang: "Tamil" },
  { name: "West Bengal", lat: 22.5726, lon: 88.3639, lang: "Bengali" },
  { name: "Kerala", lat: 8.5241, lon: 76.9366, lang: "Malayalam" },
  { name: "Karnataka", lat: 12.9716, lon: 77.5946, lang: "Kannada" }
];

const LANGUAGE_TO_CODE = {
  "English": "en",
  "Telugu": "te",
  "Hindi": "hi",
  "Tamil": "ta",
  "Kannada": "kn",
  "Marathi": "mr",
  "Bengali": "bn",
  "Malayalam": "ml"
};

export default function Home({ 
  currentLanguage, 
  setCurrentLanguage, 
  translations, 
  onStart, 
  gpsData, 
  setGpsData 
}) {
  const [gpsStatus, setGpsStatus] = useState('idle'); // idle, loading, success, denied
  const [selectedState, setSelectedState] = useState('');

  useEffect(() => {
    // Attempt offline GPS mapping on mount
    detectLocationOffline();
  }, []);

  const detectLocationOffline = () => {
    if (!navigator.geolocation) {
      setGpsStatus('denied');
      return;
    }

    setGpsStatus('loading');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        
        // Match closest capital city using basic distance (100% offline)
        let closest = null;
        let minDist = Infinity;
        for (const cap of STATE_CAPITALS) {
          const dist = Math.sqrt(Math.pow(cap.lat - lat, 2) + Math.pow(cap.lon - lon, 2));
          if (dist < minDist) {
            minDist = dist;
            closest = cap;
          }
        }

        if (closest) {
          const matchedLangCode = LANGUAGE_TO_CODE[closest.lang] || 'en';
          setGpsData({
            state: closest.name,
            language: closest.lang,
            langCode: matchedLangCode
          });
          setGpsStatus('success');
          // Auto set default matching language
          setCurrentLanguage(matchedLangCode);
          setSelectedState(closest.name);
        } else {
          setGpsStatus('denied');
        }
      },
      (error) => {
        console.warn("Geolocation denied or failed, falling back to manual entry:", error);
        setGpsStatus('denied');
      },
      { timeout: 4000 }
    );
  };

  const handleStateChange = (e) => {
    const stateName = e.target.value;
    setSelectedState(stateName);
    const suggestedLang = stateLanguageMap[stateName];
    if (suggestedLang) {
      const code = LANGUAGE_TO_CODE[suggestedLang] || 'en';
      setCurrentLanguage(code);
      setGpsData({
        state: stateName,
        language: suggestedLang,
        langCode: code
      });
    }
  };

  return (
    <div className="content-container">
      <div style={{ textAlign: 'center', margin: '1.5rem 0' }}>
        <h1 style={{ fontSize: '2.2rem', marginBottom: '0.5rem' }}>{translations.welcomeTitle || 'Welcome to Grama Sahayak'}</h1>
        <p style={{ fontSize: '1.1rem' }}>{translations.welcomeSubtitle || 'Assistant for Government Schemes'}</p>
      </div>

      {/* GPS Status Indicator Banner */}
      <div style={{ margin: '0.5rem 0' }}>
        {gpsStatus === 'loading' && (
          <div className="status-banner status-banner-loading">
            <span>⌛</span>
            <span>{translations.gpsDetecting || 'Checking location...'}</span>
          </div>
        )}
        {gpsStatus === 'success' && gpsData && (
          <div className="status-banner status-banner-success">
            <span>📍</span>
            <span>
              {translations.gpsSuccess 
                ? translations.gpsSuccess.replace('{{language}}', gpsData.language).replace('{{state}}', gpsData.state)
                : `Suggested language: ${gpsData.language} (Location: ${gpsData.state})`
              }
            </span>
          </div>
        )}
        {gpsStatus === 'denied' && (
          <div className="status-banner status-banner-error">
            <span>⚠️</span>
            <span>{translations.gpsDenied || 'GPS disabled. Please choose your state & language below.'}</span>
          </div>
        )}
      </div>

      {/* Manual Dropdowns for State & Language selection */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '0.5rem' }}>
        <div className="form-group">
          <label className="form-label">{translations.selectState || 'Select State'}</label>
          <select 
            className="dropdown-select"
            value={selectedState}
            onChange={handleStateChange}
          >
            <option value="">-- Choose State --</option>
            {Object.keys(stateLanguageMap).map(state => (
              <option key={state} value={state}>{state}</option>
            ))}
          </select>
        </div>
      </div>

      <button 
        type="button" 
        onClick={onStart}
        className="btn btn-primary"
        style={{ marginTop: '2rem', minHeight: '52px' }}
      >
        {translations.startBtn || 'Start Guide'}
      </button>
    </div>
  );
}
