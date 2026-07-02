import React, { useState, useEffect } from 'react';
import Home from './pages/Home';
import LanguageSelection from './pages/LanguageSelection';
import Questionnaire from './pages/Questionnaire';
import Results from './pages/Results';
import SchemeDetails from './pages/SchemeDetails';
import translationsData from './data/translations.json';
import ttsService from './services/ttsService';

export default function App() {
  const [currentPage, setCurrentPage] = useState('home'); // home, language, questionnaire, results
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const [gpsData, setGpsData] = useState(null); // { state, language, langCode }
  const [userProfile, setUserProfile] = useState({
    isFarmer: null,
    isStudent: null,
    gender: '',
    age: '',
    income: '',
    ownsLand: null
  });
  const [selectedScheme, setSelectedScheme] = useState(null);

  // TTS warning banner state
  const [ttsWarning, setTtsWarning] = useState('');
  // COLLAPSIBLE DIAGNOSTICS LOGS
  const [devDrawerOpen, setDevDrawerOpen] = useState(false);
  const [diagnosticLogs, setDiagnosticLogs] = useState([]);

  // Fetch updated logs from service
  const refreshLogs = () => {
    setDiagnosticLogs([...ttsService.getDiagnosticLogs()]);
  };

  useEffect(() => {
    // Register callback in TTS Service to intercept voice fallbacks
    ttsService.registerWarningListener((msg) => {
      setTtsWarning(msg);
      refreshLogs();
    });

    // Populate initial constructor logs
    refreshLogs();

    // Setup an interval or trigger to capture voices-changed events
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      const handleVoiceChange = () => {
        refreshLogs();
      };
      window.speechSynthesis.addEventListener('voiceschanged', handleVoiceChange);
      return () => {
        window.speechSynthesis.removeEventListener('voiceschanged', handleVoiceChange);
      };
    }
  }, []);

  // Whenever page or language changes, we can log the action and refresh logs
  const handlePageChange = (newPage) => {
    ttsService.logDiagnostic("Navigation", `Transitioned to screen: "${newPage}"`);
    setCurrentPage(newPage);
    refreshLogs();
  };

  const handleLanguageChange = (newLang) => {
    // Clear previous TTS warnings when changing language, as speech might succeed
    setTtsWarning('');
    setCurrentLanguage(newLang);
    ttsService.logDiagnostic("Language Select", `Active language swapped to: "${newLang}"`);
    refreshLogs();
  };

  const translations = translationsData[currentLanguage] || translationsData.en;

  const handleStartHome = () => {
    handlePageChange('language');
  };

  const handleSelectLanguage = () => {
    handlePageChange('questionnaire');
  };

  const handleFormSubmit = (profile) => {
    setUserProfile(profile);
    handlePageChange('results');
  };

  const handleRestart = () => {
    setUserProfile({
      isFarmer: null,
      isStudent: null,
      gender: '',
      age: '',
      income: '',
      ownsLand: null
    });
    setTtsWarning('');
    handlePageChange('home');
  };

  const handleBackToHome = () => {
    handlePageChange('home');
  };

  const handleBackToLanguage = () => {
    handlePageChange('language');
  };

  const handleSchemeSelect = (scheme) => {
    setSelectedScheme(scheme);
    handlePageChange('schemeDetails');
  };

  const handleBackToResults = () => {
    setSelectedScheme(null);
    handlePageChange('results');
  };

  return (
    <div className="mobile-wrapper">
      <header className="app-header">
        <a href="#" className="brand" onClick={handleRestart}>
          <svg viewBox="0 0 24 24">
            <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z" />
          </svg>
          <span>{translations.appName || 'Grama Sahayak'}</span>
        </a>
        
        {/* Language tag badge */}
        <div style={{ fontSize: '0.9rem', fontWeight: 'bold', background: 'rgba(255, 255, 255, 0.15)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
          {currentLanguage.toUpperCase()}
        </div>
      </header>

      {/* TTS Warning Banner (displayed if selected language voice is unavailable) */}
      {ttsWarning && (
        <div className="status-banner status-banner-error" style={{ borderRadius: '0', borderLeft: 'none', borderRight: 'none', flexShrink: 0 }}>
          <span>🔊</span>
          <span style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>{ttsWarning}</span>
          <button 
            type="button" 
            onClick={() => setTtsWarning('')}
            style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#b91c1c', cursor: 'pointer', fontWeight: 'bold', fontSize: '1rem' }}
          >
            ✕
          </button>
        </div>
      )}

      {/* Active Screen View */}
      {currentPage === 'home' && (
        <Home
          currentLanguage={currentLanguage}
          setCurrentLanguage={handleLanguageChange}
          translations={translations}
          onStart={handleStartHome}
          gpsData={gpsData}
          setGpsData={setGpsData}
        />
      )}

      {currentPage === 'language' && (
        <LanguageSelection
          currentLanguage={currentLanguage}
          setCurrentLanguage={handleLanguageChange}
          translations={translations}
          onContinue={handleSelectLanguage}
          onBack={handleBackToHome}
          gpsLanguage={gpsData?.language}
        />
      )}

      {currentPage === 'questionnaire' && (
        <Questionnaire
          currentLanguage={currentLanguage}
          translations={translations}
          onSubmit={handleFormSubmit}
          onBack={handleBackToLanguage}
        />
      )}

      {currentPage === 'results' && (
        <Results
          profile={userProfile}
          gpsData={gpsData}
          currentLanguage={currentLanguage}
          translations={translations}
          onRestart={handleRestart}
          onSchemeSelect={handleSchemeSelect}
        />
      )}

      {currentPage === 'schemeDetails' && selectedScheme && (
        <SchemeDetails
          scheme={selectedScheme}
          currentLanguage={currentLanguage}
          translations={translations}
          onBack={handleBackToResults}
        />
      )}

      {/* COLLAPSIBLE DEV DIAGNOSTICS DRAWER */}
      <div className="dev-diagnostics-drawer">
        <div 
          className="dev-diagnostics-header" 
          onClick={() => setDevDrawerOpen(!devDrawerOpen)}
        >
          <span>🛠️ DIAGNOSTICS: TTS ENGINE {devDrawerOpen ? '▲' : '▼'}</span>
          <span>{diagnosticLogs.length} logs</span>
        </div>
        
        {devDrawerOpen && (
          <div className="dev-diagnostics-content">
            {diagnosticLogs.map((log, index) => (
              <div key={index} className="dev-diagnostic-line">
                <span style={{ color: '#15803d', marginRight: '0.25rem' }}>[{log.timestamp}]</span>
                <span style={{ fontWeight: 'bold', color: '#0f172a' }}>{log.action}:</span> {log.details}
              </div>
            ))}
            {diagnosticLogs.length === 0 && (
              <div style={{ color: 'var(--text-muted)' }}>No logs captured yet.</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
