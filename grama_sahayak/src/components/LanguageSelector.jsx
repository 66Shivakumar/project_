import React from 'react';
import languages from '../data/languages.json';
import ttsService from '../services/ttsService';

const WELCOME_VOICES = {
  en: "Welcome to Grama Sahayak. English selected.",
  te: "గ్రామ సహాయక్‌కు స్వాగతం. తెలుగు భాష ఎంచుకోబడింది.",
  hi: "ग्राम सहायक में आपका स्वागत है। हिंदी भाषा चुनी गई है।",
  ta: "கிராம உதவிக்கு வரவேற்கிறோம். தமிழ் மொழி தேர்ந்தெடுக்கப்பட்டது.",
  kn: "ಗ್ರಾಮ ಸಹಾಯಕಕ್ಕೆ ಸುಸ್ವಾಗತ. ಕನ್ನಡ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡಲಾಗಿದೆ.",
  mr: "ग्राम सहाय्यकमध्ये आपले स्वागत आहे. मराठी भाषा निवडली आहे.",
  bn: "গ্রাম সহায়ক-এ আপনাকে স্বাগত। বাংলা ভাষা নির্বাচন করা হয়েছে।",
  ml: "ഗ്രാമ സഹായകിലേക്ക് സ്വാഗതം. മലയാളം ഭാഷ തിരഞ്ഞെടുത്തിരിക്കുന്നു."
};

export default function LanguageSelector({ currentLanguage, onLanguageChange, gpsState, gpsLanguage }) {
  const handleSelect = (lang) => {
    onLanguageChange(lang.code);
    
    // Announce language change
    const greeting = WELCOME_VOICES[lang.code] || `Welcome. ${lang.name} selected.`;
    ttsService.speak(greeting, lang.locale);
  };

  return (
    <div className="language-selector-container">
      <h3 className="scheme-reasons-header" style={{ marginBottom: '0.75rem' }}>Select Language / భాషను ఎంచుకోండి</h3>
      <div className="language-grid">
        {languages.map((lang) => {
          const isSelected = currentLanguage === lang.code;
          const isSuggested = gpsLanguage && gpsLanguage.toLowerCase() === lang.name.toLowerCase();
          
          return (
            <button
              key={lang.code}
              type="button"
              className={`language-tile ${isSelected ? 'selected' : ''} ${isSuggested ? 'suggested' : ''}`}
              onClick={() => handleSelect(lang)}
              aria-label={`Select ${lang.name}`}
            >
              <span className="language-native">{lang.nativeName}</span>
              <span className="language-english">{lang.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
