/**
 * PORTABLE MODULE (MOBILE PORTING READY)
 * Questionnaire Screen.
 * 
 * Future Mobile App Implementation Note:
 * This component is structured to separate questionnaire steps and state.
 * You can import this step mapping and profile logic directly into a mobile project.
 * Replace standard HTML tags with React Native <Text>, <View>, <TextInput>
 * or Flutter widgets. Swap browser ttsService with mobile-native packages.
 */

import React, { useState, useEffect } from 'react';
import ttsService from '../services/ttsService';

const STEPS = {
  FARMER: 0,
  STUDENT: 1,
  GENDER: 2,
  AGE: 3,
  INCOME: 4,
  LAND: 5
};

const STEP_COUNT = 6;

// Localized question prompts for Voice synthesis (TTS readout)
const TTS_PROMPTS = {
  en: [
    "Are you a Farmer? Tap Yes or No.",
    "Are you a Student? Tap Yes or No.",
    "What is your gender? Tap Male, Female, or Other.",
    "What is your age in years? Type using the keypad and tap Next.",
    "What is your annual household income in Rupees? Type using the keypad and tap Next.",
    "Do you own agricultural land? Tap Yes or No."
  ],
  te: [
    "మీరు రైతులా? అవును లేదా కాదు అని నొక్కండి.",
    "మీరు విద్యార్థియా? అవును లేదా కాదు అని నొక్కండి.",
    "మీ లింగం ఏమిటి? పురుషుడు, స్త్రీ లేదా ఇతరులు అని నొక్కండి.",
    "మీ వయస్సు సంవత్సరాలలో ఎంత? కింద ఉన్న కీప్యాడ్‌ని ఉపయోగించి టైప్ చేసి, తదుపరి బటన్ నొక్కండి.",
    "మీ వార్షిక కుటుంబ ఆదాయం ఎంత? కింద ఉన్న కీప్యాడ్‌ని ఉపయోగించి టైప్ చేసి, తదుపరి బటన్ నొక్కండి.",
    "మీకు వ్యవసాయ భూమి ఉందా? అవును లేదా కాదు అని నొక్కండి."
  ],
  hi: [
    "क्या आप एक किसान हैं? हाँ या नहीं पर टैप करें।",
    "क्या आप एक छात्र हैं? हाँ या नहीं पर टैप करें।",
    "आपका लिंग क्या है? पुरुष, महिला, या अन्य पर टैप करें।",
    "आपकी उम्र कितने वर्ष है? नीचे दिए गए कीपैड का उपयोग करके दर्ज करें और अगला दबाएं।",
    "आपकी वार्षिक पारिवारिक आय क्या है? नीचे दिए गए कीपैड का उपयोग करके दर्ज करें और अगला दबाएं।",
    "क्या आपके पास कृषि भूमि है? हाँ या नहीं पर टैप करें।"
  ]
};

const LOCALE_MAP = {
  en: 'en-IN',
  te: 'te-IN',
  hi: 'hi-IN'
};

export default function Questionnaire({ currentLanguage, translations, onSubmit, onBack }) {
  const [currentStep, setCurrentStep] = useState(STEPS.FARMER);
  const [profile, setProfile] = useState({
    isFarmer: null,
    isStudent: null,
    gender: '',
    age: '',
    income: '',
    ownsLand: null
  });

  // Speak prompt automatically on step change
  useEffect(() => {
    const locale = LOCALE_MAP[currentLanguage] || 'en-IN';
    const prompts = TTS_PROMPTS[currentLanguage] || TTS_PROMPTS.en;
    const promptText = prompts[currentStep];
    
    if (promptText) {
      ttsService.speak(promptText, locale);
    }

    return () => {
      ttsService.cancel();
    };
  }, [currentStep, currentLanguage]);

  const handleNext = () => {
    if (currentStep < STEPS.LAND) {
      setCurrentStep(currentStep + 1);
    } else {
      onSubmit(profile);
    }
  };

  const handleBack = () => {
    if (currentStep > STEPS.FARMER) {
      setCurrentStep(currentStep - 1);
    } else {
      onBack();
    }
  };

  const updateProfile = (key, value) => {
    setProfile(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // Select handlers for Boolean questions (Farmer, Student, Land)
  const handleBooleanSelect = (key, value) => {
    updateProfile(key, value);
    // Visual pause so the user sees selected state before auto-advancing
    setTimeout(() => {
      if (currentStep < STEPS.LAND) {
        setCurrentStep(currentStep + 1);
      } else {
        onSubmit({ ...profile, [key]: value });
      }
    }, 600);
  };

  // Custom keypress handler for Age & Income numeric entry
  const handleKeypadPress = (val) => {
    const key = currentStep === STEPS.AGE ? 'age' : 'income';
    const currentVal = profile[key];

    if (val === 'backspace') {
      updateProfile(key, currentVal.slice(0, -1));
    } else if (val === 'clear') {
      updateProfile(key, '');
    } else {
      // Prevent entering extremely large numbers
      if (currentVal.length < (key === 'age' ? 3 : 9)) {
        updateProfile(key, currentVal + val);
      }
    }
  };

  const isStepValid = () => {
    switch (currentStep) {
      case STEPS.FARMER:
        return profile.isFarmer !== null;
      case STEPS.STUDENT:
        return profile.isStudent !== null;
      case STEPS.GENDER:
        return profile.gender !== '';
      case STEPS.AGE:
        return profile.age !== '' && !isNaN(profile.age) && Number(profile.age) > 0 && Number(profile.age) < 120;
      case STEPS.INCOME:
        return profile.income !== '' && !isNaN(profile.income) && Number(profile.income) >= 0;
      case STEPS.LAND:
        return profile.ownsLand !== null;
      default:
        return false;
    }
  };

  const progressPercentage = ((currentStep) / STEP_COUNT) * 100;

  return (
    <div className="content-container">
      {/* Step Progress bar */}
      <div>
        <div className="progress-bar-container">
          <div className="progress-bar-fill" style={{ width: `${progressPercentage || 5}%` }}></div>
        </div>
        <p style={{ fontSize: '0.8rem', textAlign: 'right', fontWeight: 'bold' }}>
          Step {currentStep + 1} of {STEP_COUNT}
        </p>
      </div>

      <div style={{ marginTop: '0.5rem' }}>
        {/* Step 1: Farmer */}
        {currentStep === STEPS.FARMER && (
          <div>
            <h2 style={{ marginBottom: '1.5rem' }}>{translations.qFarmer || 'Are you a Farmer?'}</h2>
            <div className="options-grid">
              <button 
                type="button"
                className={`card-option ${profile.isFarmer === true ? 'selected' : ''}`}
                onClick={() => handleBooleanSelect('isFarmer', true)}
              >
                <span>{translations.yes || 'Yes'}</span>
                <span>👍</span>
              </button>
              <button 
                type="button"
                className={`card-option ${profile.isFarmer === false ? 'selected' : ''}`}
                onClick={() => handleBooleanSelect('isFarmer', false)}
              >
                <span>{translations.no || 'No'}</span>
                <span>👎</span>
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Student */}
        {currentStep === STEPS.STUDENT && (
          <div>
            <h2 style={{ marginBottom: '1.5rem' }}>{translations.qStudent || 'Are you a Student?'}</h2>
            <div className="options-grid">
              <button 
                type="button"
                className={`card-option ${profile.isStudent === true ? 'selected' : ''}`}
                onClick={() => handleBooleanSelect('isStudent', true)}
              >
                <span>{translations.yes || 'Yes'}</span>
                <span>🎓</span>
              </button>
              <button 
                type="button"
                className={`card-option ${profile.isStudent === false ? 'selected' : ''}`}
                onClick={() => handleBooleanSelect('isStudent', false)}
              >
                <span>{translations.no || 'No'}</span>
                <span>💼</span>
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Gender */}
        {currentStep === STEPS.GENDER && (
          <div>
            <h2 style={{ marginBottom: '1.5rem' }}>{translations.qGender || 'What is your gender?'}</h2>
            <div className="options-grid">
              <button 
                type="button"
                className={`card-option ${profile.gender === 'Male' ? 'selected' : ''}`}
                onClick={() => {
                  updateProfile('gender', 'Male');
                  setTimeout(handleNext, 600);
                }}
              >
                <span>{translations.male || 'Male'} / పురుషుడు</span>
                <span>👨</span>
              </button>
              <button 
                type="button"
                className={`card-option ${profile.gender === 'Female' ? 'selected' : ''}`}
                onClick={() => {
                  updateProfile('gender', 'Female');
                  setTimeout(handleNext, 600);
                }}
              >
                <span>{translations.female || 'Female'} / స్త్రీ</span>
                <span>👩</span>
              </button>
              <button 
                type="button"
                className={`card-option ${profile.gender === 'Other' ? 'selected' : ''}`}
                onClick={() => {
                  updateProfile('gender', 'Other');
                  setTimeout(handleNext, 600);
                }}
              >
                <span>{translations.other || 'Other'}</span>
                <span>👤</span>
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Age (Touch Keypad) */}
        {currentStep === STEPS.AGE && (
          <div>
            <h2 style={{ marginBottom: '1rem' }}>{translations.qAge || 'What is your age?'}</h2>
            
            <div className="keypad-container">
              <div className="keypad-display">
                {profile.age ? `${profile.age} Yrs` : '0'}
              </div>
              
              <div className="keypad-grid">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
                  <button 
                    key={num} 
                    type="button" 
                    className="keypad-btn" 
                    onClick={() => handleKeypadPress(num)}
                  >
                    {num}
                  </button>
                ))}
                <button 
                  type="button" 
                  className="keypad-btn action-clear" 
                  onClick={() => handleKeypadPress('clear')}
                >
                  Clear
                </button>
                <button 
                  type="button" 
                  className="keypad-btn" 
                  onClick={() => handleKeypadPress('0')}
                >
                  0
                </button>
                <button 
                  type="button" 
                  className="keypad-btn action-delete" 
                  onClick={() => handleKeypadPress('backspace')}
                >
                  ⌫
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 5: Annual Income (Touch Keypad) */}
        {currentStep === STEPS.INCOME && (
          <div>
            <h2 style={{ marginBottom: '1rem' }}>{translations.qIncome || 'What is your Annual Income?'}</h2>
            
            <div className="keypad-container">
              <div className="keypad-display">
                ₹ {profile.income ? Number(profile.income).toLocaleString('en-IN') : '0'}
              </div>
              
              <div className="keypad-grid">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
                  <button 
                    key={num} 
                    type="button" 
                    className="keypad-btn" 
                    onClick={() => handleKeypadPress(num)}
                  >
                    {num}
                  </button>
                ))}
                <button 
                  type="button" 
                  className="keypad-btn action-clear" 
                  onClick={() => handleKeypadPress('clear')}
                >
                  Clear
                </button>
                <button 
                  type="button" 
                  className="keypad-btn" 
                  onClick={() => handleKeypadPress('0')}
                >
                  0
                </button>
                <button 
                  type="button" 
                  className="keypad-btn action-delete" 
                  onClick={() => handleKeypadPress('backspace')}
                >
                  ⌫
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Step 6: Owns Land */}
        {currentStep === STEPS.LAND && (
          <div>
            <h2 style={{ marginBottom: '1.5rem' }}>{translations.qLand || 'Do you own agricultural land?'}</h2>
            <div className="options-grid">
              <button 
                type="button"
                className={`card-option ${profile.ownsLand === true ? 'selected' : ''}`}
                onClick={() => handleBooleanSelect('ownsLand', true)}
              >
                <span>{translations.yes || 'Yes'}</span>
                <span>🌾</span>
              </button>
              <button 
                type="button"
                className={`card-option ${profile.ownsLand === false ? 'selected' : ''}`}
                onClick={() => handleBooleanSelect('ownsLand', false)}
              >
                <span>{translations.no || 'No'}</span>
                <span>🏢</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Manual Back & Next controls */}
      <div className="page-actions" style={{ marginTop: '2.5rem' }}>
        <button type="button" onClick={handleBack} className="btn btn-secondary">
          {translations.back || 'Back'}
        </button>
        
        {/* Only show Next button for text inputs (Age & Income) where users type multiple keys */}
        {(currentStep === STEPS.AGE || currentStep === STEPS.INCOME) && (
          <button 
            type="button" 
            onClick={handleNext} 
            className="btn btn-primary"
            disabled={!isStepValid()}
          >
            {translations.next || 'Next'} →
          </button>
        )}
      </div>
    </div>
  );
}
