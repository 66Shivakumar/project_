/**
 * PORTABLE MODULE (MOBILE PORTING READY)
 * Text-to-Speech (TTS) Service with voice diagnostics and fallback alerts.
 * 
 * Future Mobile App Implementation Note:
 * Swapping window.speechSynthesis for React Native TTS / Flutter TTS is simple.
 * The warning callback structure and logs array are pure JS and fully portable.
 */

class TTSService {
  constructor() {
    this.synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
    this.activeUtterance = null;
    this.voices = [];
    this.diagnosticsLogs = [];
    this.warningListener = null;

    // Load initial voices list
    if (this.synth) {
      this.voices = this.synth.getVoices();
      this.logDiagnostic("Constructor", `Loaded ${this.voices.length} voices initially.`);
      
      if (this.synth.onvoiceschanged !== undefined) {
        this.synth.onvoiceschanged = () => {
          this.voices = this.synth.getVoices();
          this.logDiagnostic("voiceschanged Event", `Reloaded list: ${this.voices.length} voices available.`);
        };
      }
    } else {
      this.logDiagnostic("Constructor", "SpeechSynthesis not supported on this device/browser.");
    }
  }

  logDiagnostic(action, details) {
    const logEntry = {
      timestamp: new Date().toLocaleTimeString(),
      action,
      details
    };
    this.diagnosticsLogs.unshift(logEntry); // Keep newest logs at the top
    console.log(`[TTS Diagnostics] [${logEntry.action}] ${logEntry.details}`);
  }

  registerWarningListener(callback) {
    this.warningListener = callback;
  }

  getDiagnosticLogs() {
    return this.diagnosticsLogs;
  }

  /**
   * Selects the best voice for a language locale.
   * Lang tags: te-IN, hi-IN, en-IN, en-US
   */
  getBestVoice(localeCode) {
    if (!this.synth) return null;
    
    // Refresh voices if list is empty
    if (!this.voices || this.voices.length === 0) {
      this.voices = this.synth.getVoices();
    }

    const target = localeCode.toLowerCase();
    
    // 1. Try exact match (e.g. te-in)
    let voice = this.voices.find(v => v.lang.toLowerCase() === target);
    if (voice) {
      this.logDiagnostic("getBestVoice", `Exact match found for ${localeCode}: "${voice.name}" (${voice.lang})`);
      return voice;
    }

    // 2. Try partial match on language code prefix (e.g. te)
    const prefix = target.split('-')[0];
    voice = this.voices.find(v => v.lang.toLowerCase().startsWith(prefix));
    if (voice) {
      this.logDiagnostic("getBestVoice", `Prefix match found for ${localeCode}: "${voice.name}" (${voice.lang})`);
      return voice;
    }

    this.logDiagnostic("getBestVoice", `No matching voice found in system for language locale: ${localeCode}`);
    return null;
  }

  speak(text, langLocale = 'en-IN', callbacks = {}) {
    if (!this.synth) {
      this.logDiagnostic("speak", "Cannot speak: SpeechSynthesis is missing.");
      if (callbacks.onEnd) callbacks.onEnd();
      return;
    }

    this.cancel();

    setTimeout(() => {
      try {
        let voiceLocale = langLocale;
        let textToSpeak = text;
        let voice = this.getBestVoice(voiceLocale);
        let fallbackApplied = false;
        let warningMsg = '';

        // Handle case where voice is not found (specifically Telugu or Hindi)
        if (!voice) {
          fallbackApplied = true;
          
          if (langLocale.startsWith('te')) {
            warningMsg = "Telugu voice is not available on this device/browser. Falling back to English audio.";
            voiceLocale = 'en-IN'; // Fallback locale
            
            // Optionally convert the text to English fallback warning so the user hears SOMETHING
            textToSpeak = `(Telugu voice unavailable) ${text}`; 
          } else if (langLocale.startsWith('hi')) {
            warningMsg = "Hindi voice is not available on this device/browser. Falling back to English audio.";
            voiceLocale = 'en-IN';
            textToSpeak = `(Hindi voice unavailable) ${text}`;
          } else {
            warningMsg = `Voice for ${langLocale} not found. Falling back to default English voice.`;
            voiceLocale = 'en-IN';
          }

          this.logDiagnostic("speak [Fallback]", `Voice missing for ${langLocale}. Reason: Not installed on device. Fallback applied: ${voiceLocale}`);
          
          // Trigger the warning to UI
          if (this.warningListener) {
            this.warningListener(warningMsg);
          }
          
          // Find fallback voice
          voice = this.getBestVoice(voiceLocale);
        }

        const utterance = new SpeechSynthesisUtterance(textToSpeak);
        this.activeUtterance = utterance;

        if (voice) {
          utterance.voice = voice;
          this.logDiagnostic("speak", `Speaking: "${textToSpeak.slice(0, 30)}..." using Voice: "${voice.name}"`);
        } else {
          this.logDiagnostic("speak", `Speaking: "${textToSpeak.slice(0, 30)}..." using Default Browser Voice`);
        }

        utterance.lang = voiceLocale;
        utterance.rate = 0.95;
        utterance.pitch = 1.0;

        utterance.onstart = () => {
          if (callbacks.onStart) callbacks.onStart();
        };

        utterance.onend = () => {
          this.activeUtterance = null;
          if (callbacks.onEnd) callbacks.onEnd();
        };

        utterance.onerror = (e) => {
          this.logDiagnostic("SpeechSynthesis Error", e.error || "Unknown error during playback.");
          this.activeUtterance = null;
          if (callbacks.onEnd) callbacks.onEnd();
        };

        this.synth.speak(utterance);
      } catch (err) {
        this.logDiagnostic("speak [Exception]", err.message);
        if (callbacks.onEnd) callbacks.onEnd();
      }
    }, 80);
  }

  cancel() {
    if (this.synth) {
      this.synth.cancel();
      this.logDiagnostic("cancel", "Speech playback stopped.");
    }
    this.activeUtterance = null;
  }

  isSpeaking() {
    return this.synth ? this.synth.speaking : false;
  }
}

export const ttsService = new TTSService();
export default ttsService;
