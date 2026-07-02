import React, { useState, useEffect, useRef } from 'react';
import ttsService from '../services/ttsService';

// Multi-lingual speech parsing dictionaries
const PARSE_MAPS = {
  yes: [
    'yes', 'yeah', 'yep', 'correct', 'true', 'right',
    'అవును', 'ఆవును', 'అవును',
    'हाँ', 'हा', 'जी हाँ', 'जी',
    'ஆம்', 'ஆமாம்',
    'ಹೌದು',
    'हो', 'होय',
    'হ্যাঁ', 'হ্যা',
    'അതെ'
  ],
  no: [
    'no', 'nope', 'not', 'false', 'wrong',
    'కాదు', 'లేదు',
    'नहीं', 'नही', 'ना',
    'இல்லை', 'இல்ல',
    'ಇಲ್ಲ',
    'नाही', 'नको',
    'না', 'নয়',
    'അല്ല', 'അല്ല'
  ],
  occupations: {
    Farmer: [
      'farmer', 'agriculture', 'farming', 'cultivator',
      'రైతు', 'వ్యవసాయం', 'రైతును',
      'किसान', 'खेती', 'कृषक',
      'விவசாயி', 'விவசாயம்',
      'ರೈತ', 'ಕೃಷಿ',
      'शेतकरी', 'शेती',
      'কৃষক', 'চাষী', 'কৃষি',
      'കർഷകൻ', 'കൃഷി'
    ],
    Student: [
      'student', 'study', 'school', 'college',
      'విద్యార్థి', 'చదువుకుంటున్నాను',
      'छात्र', 'छात्रा', 'विद्यार्थी', 'पढ़ाई',
      'மாணவன்', 'மாணவி', 'படிப்பு',
      'ವಿದ್ಯಾರ್ಥಿ', 'ಓದುತ್ತಿದ್ದೇನೆ',
      'विद्यार्थी', 'शिक्षण',
      'ছাত্র', 'ছাত্রী', 'পড়াশোনা',
      'വിദ്യാർത്ഥി', 'പഠനം'
    ],
    Laborer: [
      'laborer', 'labour', 'worker', 'construction', 'daily wage',
      'కార్మికుడు', 'కూలి', 'పనిమనిషి',
      'मजदूर', 'मजदूरी', 'कामगार',
      'தொழிலாளி', 'கூலி',
      'ಕಾರ್ಮಿಕ', 'ಕೂಲಿ',
      'मजूर', 'कामगार',
      'শ্রমিক', 'মজুর',
      'തൊഴിലാളി', 'കൂലിവേല'
    ],
    Artisan: [
      'artisan', 'weaver', 'potter', 'craftsman', 'carpenter',
      'చేతివృత్తి', 'వడ్రంగి', 'నేతన్న',
      'कारीगर', 'बुनकर', 'शिल्पकार',
      'கைவினைஞர்', 'நெசவாளர்',
      'ಕುಶಲಕರ್ಮಿ', 'ನೇಯ್ಗೆ',
      'कारागीर', 'विणकर',
      'কারিগর', 'তাঁতি',
      'കരകൗശല വിദഗ്ധൻ', 'നെയ്ത്തുകാരൻ'
    ],
    Other: [
      'other', 'business', 'job', 'unemployed', 'housewife', 'service',
      'ఇతర', 'ఉద్యోగం', 'వ్యాపారం',
      'अन्य', 'नौकरी', 'व्यवसाय', 'व्यापार',
      'மற்றவை', 'வேலை', 'வியாபாரம்',
      'ಇತರೆ', 'ಕೆಲಸ', 'ವ್ಯವಹಾರ',
      'इतर', 'नोकरी', 'व्यवसाय',
      'অন্যান্য', 'চাকরি', 'ব্যবসা',
      'മറ്റുള്ളവ', 'ജോലി', 'വ്യാപാരം'
    ]
  }
};

export default function VoiceAssistant({ 
  currentLanguage, 
  langLocale = 'en-IN', 
  questionType = 'text', // 'text', 'choice', 'number', 'boolean'
  onSpeechResult, // Callback when speech is processed
  promptText // Text prompt we want TTS to speak out
}) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [status, setStatus] = useState('idle'); // idle, listening, processing, speaking
  const recognitionRef = useRef(null);

  // Stop TTS and Stt on unmount
  useEffect(() => {
    return () => {
      ttsService.cancel();
      stopListening();
    };
  }, []);

  // Trigger TTS voice instructions whenever promptText or language changes
  useEffect(() => {
    if (promptText) {
      setIsSpeaking(true);
      setStatus('speaking');
      ttsService.speak(promptText, langLocale, {
        onStart: () => {
          setIsSpeaking(true);
          setStatus('speaking');
        },
        onEnd: () => {
          setIsSpeaking(false);
          setStatus('idle');
          // Automatically start listening after instruction ends (for voice-first flow)
          startListening();
        }
      });
    }
  }, [promptText, langLocale]);

  // Setup Web Speech Recognition
  const startListening = () => {
    ttsService.cancel(); // Stop speaking first
    setIsSpeaking(false);

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition not supported in this browser. Please use Google Chrome or Microsoft Edge.");
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognitionRef.current = recognition;
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = langLocale;

      recognition.onstart = () => {
        setIsListening(true);
        setStatus('listening');
        setTranscript('');
      };

      recognition.onresult = (event) => {
        const resultText = event.results[0][0].transcript;
        setTranscript(resultText);
        setStatus('processing');
        processSpeech(resultText);
      };

      recognition.onerror = (event) => {
        console.error("Speech Recognition Error:", event.error);
        setIsListening(false);
        setStatus('idle');
      };

      recognition.onend = () => {
        setIsListening(false);
        // If we processed, state will change. If we just timed out:
        setStatus(prev => prev === 'processing' ? 'processing' : 'idle');
      };

      recognition.start();
    } catch (e) {
      console.error(e);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
    setStatus('idle');
  };

  const handleMicClick = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  // Local matching and parsing logic
  const processSpeech = (text) => {
    const cleanedText = text.toLowerCase().trim();
    
    // 1. Parse Boolean (Yes/No questions)
    if (questionType === 'boolean') {
      const matchedYes = PARSE_MAPS.yes.some(word => cleanedText.includes(word.toLowerCase()));
      const matchedNo = PARSE_MAPS.no.some(word => cleanedText.includes(word.toLowerCase()));
      
      if (matchedYes) {
        onSpeechResult(true, text);
        setStatus('idle');
        return;
      } else if (matchedNo) {
        onSpeechResult(false, text);
        setStatus('idle');
        return;
      }
    }

    // 2. Parse Number (Age/Income questions)
    if (questionType === 'number') {
      // Find standard digits
      const digitsMatch = cleanedText.match(/\d+/);
      if (digitsMatch) {
        onSpeechResult(Number(digitsMatch[0]), text);
        setStatus('idle');
        return;
      }

      // Fallback: Check word numbers (limited English)
      const numberWords = { 'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5, 'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10, 'zero': 0 };
      for (const [word, num] of Object.entries(numberWords)) {
        if (cleanedText.includes(word)) {
          onSpeechResult(num, text);
          setStatus('idle');
          return;
        }
      }
    }

    // 3. Parse Choice (Occupation options)
    if (questionType === 'choice') {
      for (const [key, aliases] of Object.entries(PARSE_MAPS.occupations)) {
        const matchesAlias = aliases.some(alias => cleanedText.includes(alias.toLowerCase()));
        if (matchesAlias) {
          onSpeechResult(key, text);
          setStatus('idle');
          return;
        }
      }
    }

    // Default: return raw string
    onSpeechResult(text, text);
    setStatus('idle');
  };

  return (
    <div className={`voice-assistant-bar ${status === 'listening' ? 'listening' : ''} ${status === 'speaking' ? 'speaking' : ''}`}>
      <div className="mic-container">
        <button 
          type="button"
          onClick={handleMicClick}
          className={`mic-button ${isListening ? 'listening' : ''} ${isSpeaking ? 'speaking' : ''}`}
          aria-label="Toggle voice assistant microphone"
        >
          {isListening ? (
            // Stop Icon
            <svg viewBox="0 0 24 24">
              <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
            </svg>
          ) : (
            // Microphone Icon
            <svg viewBox="0 0 24 24">
              <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"/>
            </svg>
          )}
        </button>
        <div className="mic-wave mic-wave-1"></div>
        <div className="mic-wave mic-wave-2"></div>
      </div>
      
      <div className="assistant-status-text">
        {status === 'speaking' && "Assistant is Speaking..."}
        {status === 'listening' && "Listening... Speak now"}
        {status === 'processing' && "Analyzing speech..."}
        {status === 'idle' && "Click microphone to speak"}
      </div>

      {transcript && (
        <div className="assistant-transcript">
          &ldquo;{transcript}&rdquo;
        </div>
      )}
    </div>
  );
}
