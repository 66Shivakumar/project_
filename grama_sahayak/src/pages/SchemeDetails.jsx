import React, { useState, useEffect } from 'react';
import ttsService from '../services/ttsService';

const LOCALE_MAP = {
  en: 'en-IN',
  te: 'te-IN',
  hi: 'hi-IN'
};

export default function SchemeDetails({ scheme, currentLanguage, translations, onBack }) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    return () => {
      ttsService.cancel();
    };
  }, []);

  if (!scheme) return null;

  const schemeDetails = scheme.translations[currentLanguage] || scheme.translations.en || {};
  const name = schemeDetails.name || 'Scheme Name';
  const description = schemeDetails.description || 'Description';
  const benefit = schemeDetails.benefit || 'Benefit';
  const requiredDocuments = schemeDetails.requiredDocuments || [];
  const stepsToApply = schemeDetails.stepsToApply || [];
  const screenshots = scheme.applicationScreenshots || [];

  const handleSpeech = () => {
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

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % screenshots.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + screenshots.length) % screenshots.length);
  };

  return (
    <div className="content-container" style={{ paddingBottom: '2rem' }}>
      <button 
        type="button" 
        onClick={() => { ttsService.cancel(); onBack(); }}
        className="btn-tts"
        style={{ marginBottom: '1rem' }}
      >
        ← {translations.back || 'Back'}
      </button>

      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap', marginBottom: '0.5rem' }}>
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

      <h2 style={{ color: 'var(--primary-color)', marginBottom: '0.5rem' }}>{name}</h2>
      
      <button 
        type="button" 
        onClick={handleSpeech}
        className={`btn-tts ${isSpeaking ? 'speaking' : ''}`}
        style={{ marginBottom: '1rem' }}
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

      <p style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>{description}</p>

      <div className="scheme-benefit-box" style={{ marginBottom: '1.5rem' }}>
        <div className="benefit-label">{translations.benefitLabel || 'Benefit'}</div>
        <div className="benefit-value" style={{ fontSize: '1.2rem' }}>{benefit}</div>
      </div>

      {scheme.reasons && scheme.reasons.length > 0 && (
        <div style={{ marginBottom: '1.5rem', padding: '1rem', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '0.5rem' }}>
          <h4 style={{ color: '#166534', marginBottom: '0.5rem' }}>{translations.reasonsLabel || 'Why you match:'}</h4>
          <ul style={{ paddingLeft: '1.5rem', color: '#15803d' }}>
            {scheme.reasons.map((reason, idx) => (
              <li key={idx} style={{ marginBottom: '0.25rem' }}>
                {reason.text[currentLanguage] || reason.text.en}
              </li>
            ))}
          </ul>
        </div>
      )}

      {requiredDocuments.length > 0 && (
        <div style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ color: 'var(--primary-color)', marginBottom: '0.5rem' }}>Required Documents</h3>
          <ul style={{ paddingLeft: '1.5rem' }}>
            {requiredDocuments.map((doc, idx) => (
              <li key={idx} style={{ marginBottom: '0.25rem' }}>{doc}</li>
            ))}
          </ul>
        </div>
      )}

      {stepsToApply.length > 0 && (
        <div style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ color: 'var(--primary-color)', marginBottom: '0.5rem' }}>Steps to Apply</h3>
          <ol style={{ paddingLeft: '1.5rem' }}>
            {stepsToApply.map((step, idx) => (
              <li key={idx} style={{ marginBottom: '0.5rem' }}>{step}</li>
            ))}
          </ol>
        </div>
      )}

      {(scheme.officialWebsite || scheme.helplineNumber) && (
        <div style={{ marginBottom: '1.5rem', padding: '1rem', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '0.5rem' }}>
          <h3 style={{ color: 'var(--primary-color)', marginBottom: '0.5rem' }}>Contact & Links</h3>
          {scheme.officialWebsite && (
            <p style={{ marginBottom: '0.5rem' }}>
              <strong>Website:</strong> <a href={scheme.officialWebsite} target="_blank" rel="noreferrer" style={{ color: '#2563eb' }}>{scheme.officialWebsite}</a>
            </p>
          )}
          {scheme.helplineNumber && (
            <p>
              <strong>Helpline:</strong> <a href={`tel:${scheme.helplineNumber}`} style={{ color: '#2563eb' }}>{scheme.helplineNumber}</a>
            </p>
          )}
        </div>
      )}

      {screenshots.length > 0 && (
        <div style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ color: 'var(--primary-color)', marginBottom: '0.5rem' }}>Application Screenshots</h3>
          <div style={{ position: 'relative', width: '100%', maxWidth: '400px', margin: '0 auto', border: '1px solid #e2e8f0', borderRadius: '0.5rem', overflow: 'hidden' }}>
            <img src={screenshots[currentImageIndex]} alt={`Screenshot ${currentImageIndex + 1}`} style={{ width: '100%', display: 'block' }} />
            {screenshots.length > 1 && (
              <>
                <button 
                  onClick={prevImage}
                  style={{ position: 'absolute', left: '0', top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.5)', color: 'white', border: 'none', padding: '0.5rem', cursor: 'pointer' }}
                >
                  ◀
                </button>
                <button 
                  onClick={nextImage}
                  style={{ position: 'absolute', right: '0', top: '50%', transform: 'translateY(-50%)', background: 'rgba(0,0,0,0.5)', color: 'white', border: 'none', padding: '0.5rem', cursor: 'pointer' }}
                >
                  ▶
                </button>
                <div style={{ position: 'absolute', bottom: '0.5rem', left: '50%', transform: 'translateX(-50%)', background: 'rgba(0,0,0,0.5)', color: 'white', padding: '0.2rem 0.5rem', borderRadius: '1rem', fontSize: '0.8rem' }}>
                  {currentImageIndex + 1} / {screenshots.length}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
