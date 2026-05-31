import { useEffect, useState, useRef } from 'react';
import { Mic, MicOff, Send, HelpCircle, ShieldAlert, Sparkles } from 'lucide-react';
import Waveform from './Waveform.tsx';
import { Complaint, Player, Powerup } from '../types.ts';
import { POWERUPS } from '../constants.ts';

// Add Typescript declarations for Web Speech API
declare global {
  interface Window {
    SpeechRecognition?: any;
    webkitSpeechRecognition?: any;
  }
}

const CATEGORY_SUGGESTIONS: Record<string, string[]> = {
  Airline: [
    "I apologize for the flight delay. Since we value you, I am booking you on the next flight and issuing free lounge tickets.",
    "Baggage delays are unacceptable. I am dispatching a quick courier with your luggage and a complimentary premium flight voucher."
  ],
  Restaurant: [
    "I am truly sorry for the hair/undercooked dish. We have voided your entire bill and our chef is personally making a gourmet replacement.",
    "I understand the service wait was long. Let me bring you draft drinks and our signature artisan desserts on the house."
  ],
  Telecom: [
    "I recognize that slow internet disrupts your work. We are applying a 50% waiver on this bill and upgrading your bandwidth instantly.",
    "Let me perform a remote booster signal reset. Rest assured, your broadband latency will be corrected by high-priority technicians."
  ],
  Banking: [
    "We treat fraud with absolute urgency. I have locked your credentials, reversed the pending charges, and dispatched a premium titanium card.",
    "This check hold was due to standard clearing security regulations, but I have bypassed the queue to unlock your cash instantly."
  ],
  Ecommerce: [
    "Your package shows delivered but is missing. I have processed an immediate high-speed priority dispatch replacement with zero fee.",
    "We sent the wrong item in error. Keep that current item, and I've initiated a full refund back to your cards immediately."
  ],
  Healthcare: [
    "I am sorry for the clinic double-booking. I have scheduled you with our lead medical director tomorrow morning with priority care.",
    "We apologize for the prescription catalog delay. I have sent a digital coupon to your account and prioritized your order processing."
  ],
  Hotel: [
    "I hear your complaint about the noisy floor. Let me move you to our exclusive quiet suite and credit free elite double points.",
    "We apologize for the late room check-in. Hot breakfast is on us, and I have set a late checkout standard automatically."
  ],
  Retail: [
    "I'm sorry for the defective product. Please bring it back for an absolute double-value store exchange credit, no receipt required.",
    "We are currently out of stock on your favorite fit. I've placed a premium order back-delivery with free express courier shipping."
  ]
};

const GENERIC_SUGGESTIONS = [
  "I understand how frustrating this is. I will coordinate with high priority support immediately to process your full refund.",
  "I hear you loud and clear. Let me apply our maximum discount waiver and personally escalate this back to our dispatch supervisor."
];

const DIFFICULTY_PRO_TIPS: Record<string, string> = {
  easy: "Empathy Check: Mention the customer's name and say a warm 'I am truly sorry' to score high Empathy!",
  medium: "Resolution Check: Give a concrete upgrade or specific refund voucher details to score high Resolution!",
  hard: "Control Check: Apologize clearly first, and immediately guarantee that a supervisor is reviewing this with high priority!",
  nightmare: "Retention Check: Guarantee a 100% refund, keep your tone corporate/calm, and offer a premium upgrade to satisfy their rage!"
};

interface RecordingViewProps {
  complaint: Complaint;
  currentPlayer: Player;
  onSubmit: (transcript: string, powerupId: string) => void;
  roomDuration?: number; // fallback seconds
}

export default function RecordingView({
  complaint,
  currentPlayer,
  onSubmit,
  roomDuration = 45,
}: RecordingViewProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [timer, setTimer] = useState(roomDuration);
  const [isSupported, setIsSupported] = useState(true);
  const [selectedPowerup, setSelectedPowerup] = useState<string>('');
  const [validationError, setValidationError] = useState<string | null>(null);

  // Auto-clear validation error if criteria are met
  useEffect(() => {
    const cleanText = transcript.trim();
    if (cleanText.length >= 12 && cleanText.split(/\s+/).filter(Boolean).length >= 3) {
      setValidationError(null);
    }
  }, [transcript]);

  // Robust mic status and assistance messages
  const [micStatus, setMicStatus] = useState<'idle' | 'listening' | 'blocked' | 'error' | 'ended'>('idle');
  const [micErrorMessage, setMicErrorMessage] = useState<string | null>(null);

  const recognitionRef = useRef<any>(null);
  const isRecordingActiveRef = useRef(false);
  const hasErrorRef = useRef(false);

  // Initialize Speech Recognition on Mount
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    const rec = new SpeechRecognition();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-US';

    rec.onstart = () => {
      setMicStatus('listening');
      setMicErrorMessage(null);
    };

    rec.onresult = (event: any) => {
      let interim = '';
      let final = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          final += event.results[i][0].transcript + ' ';
        } else {
          interim += event.results[i][0].transcript;
        }
      }

      setTranscript(prev => {
        const combined = (final || interim).trim();
        return combined || prev;
      });
    };

    rec.onerror = (err: any) => {
      console.warn('Speech Recognition Error: ', err.error);
      
      if (err.error === 'no-speech') {
        console.log('Voice signal silent gap.');
        return;
      }

      hasErrorRef.current = true;
      setIsRecording(false);
      isRecordingActiveRef.current = false;

      if (err.error === 'not-allowed' || err.error === 'permission-denied') {
        setMicStatus('blocked');
        setMicErrorMessage('Microphone access blocked. Because the game is running inside an iframe, your browser might require you to open the application in a custom standard tab first! Or simply type/select your response below.');
      } else if (err.error === 'network') {
        setMicStatus('error');
        setMicErrorMessage('Voice network error: Chrome Speech Recognition requires a live backend connection, which failed or was interrupted in this iframe context. Don\'t worry! Please type your answer or select a pre-written corporate script from the suggestions below!');
      } else {
        setMicStatus('error');
        setMicErrorMessage(`Voice error (${err.error}). No problem; please type your response or select a template script below!`);
      }
    };

    rec.onend = () => {
      // If the user expects to be recording and we have no blocking error, try to keep listening
      if (isRecordingActiveRef.current && !hasErrorRef.current) {
        try {
          rec.start();
        } catch (e) {
          console.warn('Auto-restart SpeechRecognition failed:', e);
          setIsRecording(false);
          isRecordingActiveRef.current = false;
          setMicStatus('ended');
        }
      } else {
        setIsRecording(false);
        if (micStatus === 'listening') {
          setMicStatus('ended');
        }
      }
    };

    recognitionRef.current = rec;

    return () => {
      isRecordingActiveRef.current = false;
      try {
        rec.abort();
      } catch (e) {}
    };
  }, [micStatus]);

  // Timer Countdown loop
  useEffect(() => {
    if (timer <= 0) {
      handleSubmit(true);
      return;
    }

    if (timer <= 10 && timer > 0) {
      import('../utils/audio.ts').then(({ playSound, triggerHaptic }) => {
        playSound('tick');
        triggerHaptic(40);
      });
    }

    const interval = setInterval(() => {
      setTimer(prev => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timer]);

  // Toggle capturing
  const toggleRecording = () => {
    if (!isSupported) return;

    if (isRecording) {
      isRecordingActiveRef.current = false;
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsRecording(false);
      setMicStatus('ended');
    } else {
      setTranscript('');
      hasErrorRef.current = false;
      setMicErrorMessage(null);
      setMicStatus('listening');
      isRecordingActiveRef.current = true;
      setIsRecording(true);
      try {
        if (recognitionRef.current) {
          recognitionRef.current.start();
        }
      } catch (err) {
        console.error('Mic start failure: ', err);
        setMicStatus('error');
        setMicErrorMessage('Could not initiate audio stream. Try typing your response below!');
        setIsRecording(false);
        isRecordingActiveRef.current = false;
      }
    }
  };

  const handleSelectPowerup = (powerupId: string) => {
    if (selectedPowerup === powerupId) {
      setSelectedPowerup(''); // toggle off
    } else {
      setSelectedPowerup(powerupId);
    }
  };

  const handleSubmit = (force = false) => {
    const cleanTranscript = transcript.trim();
    
    if (!force) {
      if (!cleanTranscript) {
        setValidationError("Quality Assurance Alert: Response is empty! Please write or record a customer resolution before submitting.");
        return;
      }

      const words = cleanTranscript.split(/\s+/).filter(Boolean);
      if (words.length < 3) {
        setValidationError("Quality Assurance Alert: Resolution is too brief! Professional operators must write at least 3 words to address customer rage.");
        return;
      }

      if (cleanTranscript.length < 12) {
        setValidationError("Quality Assurance Alert: Operator response lacks detail! A valid response must be at least 12 characters long.");
        return;
      }
    }

    setValidationError(null);

    if (isRecording && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }
    
    // Fallback if completely empty on force submit
    const finalTranscript = cleanTranscript || "I understand your issue and am looking into it immediately.";
    onSubmit(finalTranscript, selectedPowerup);
  };

  // Get difficulty styling
  const timerColor = timer > 10 ? 'text-slate-200' : 'text-brand-pink animate-pulse';
  const suggestions = CATEGORY_SUGGESTIONS[complaint.category] || GENERIC_SUGGESTIONS;

  return (
    <div className="flex flex-col items-center justify-between min-h-[82vh] py-3 w-full max-w-md mx-auto relative px-2 animate-fadeIn">
      
      {/* Top Details & Timer */}
      <div className="w-full flex items-center justify-between px-1">
        <div className="flex items-center gap-1.5 bg-slate-900 border border-slate-750 px-3 py-1.5 rounded-full">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
          <span className="font-mono text-[10px] font-black uppercase text-slate-400">
            RECORDING LIVE
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="font-mono text-[10px] text-slate-400 uppercase font-extrabold">
            TIME LEFT:
          </span>
          <span className={`font-display font-black text-2xl tracking-tighter ${timerColor}`}>
            {timer}s
          </span>
        </div>
      </div>

      {/* Target Complaint Anchor Box */}
      <div className="w-full sleek-panel border-b-8 border-black/30 p-4 shadow-xl mt-3">
        <div className="flex items-center gap-2 mb-1.5">
          <div className="text-xl">{complaint.avatarEmoji}</div>
          <div className="font-display font-black text-xs text-slate-300 uppercase tracking-widest">
            {complaint.archetypeName} says:
          </div>
        </div>
        <p className="text-slate-100 font-semibold text-sm leading-relaxed px-1">
          "{complaint.text}"
        </p>
      </div>

      {/* Pro Tip Overlay Pin */}
      <div className="w-full mt-2.5 bg-brand-yellow/10 border border-brand-yellow/30 text-brand-yellow px-3.5 py-2.5 rounded-xl flex items-start gap-2.5 animate-fadeIn relative overflow-hidden select-none">
        <HelpCircle className="w-4 h-4 shrink-0 text-brand-yellow mt-0.5 animate-pulse" />
        <div className="text-left">
          <span className="font-mono text-[8px] font-black uppercase tracking-wider block leading-none mb-1">
            💡 GAME-SHOW PRO TIP • {complaint.difficulty.toUpperCase()} MODE ACTIVATED
          </span>
          <p className="font-sans text-[11px] leading-snug font-bold text-slate-300">
            {DIFFICULTY_PRO_TIPS[complaint.difficulty.toLowerCase()] || DIFFICULTY_PRO_TIPS.medium}
          </p>
        </div>
      </div>

      {/* WAVE & TRANSCRIPT MONITOR */}
      <div className="w-full py-1.5 flex flex-col items-center justify-center flex-1">
        
        {/* Animated dynamic wave */}
        <Waveform isRecording={isRecording} />

        {/* Real-Time Transcript Display */}
        <div className="w-full h-28 bg-slate-900/90 border-2 border-slate-800 rounded-2xl p-4 overflow-y-auto mb-4 relative flex flex-col justify-between shadow-inner">
          {transcript ? (
            <p className="font-sans text-[#f8fafc] text-sm font-semibold select-none leading-relaxed leading-6">
              {transcript}
            </p>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-slate-500 text-center text-xs italic font-semibold">
              {isRecording 
                ? "Listening to your headset... Start speaking!" 
                : isSupported
                  ? "Tap the massive microphone below to record your response."
                  : "Web Speech not supported in this iframe. Please TYPE your response below!"
              }
            </div>
          )}

          {/* Quick Clear option */}
          {transcript && (
            <button
              onClick={() => setTranscript('')}
              className="absolute bottom-1.5 right-2 px-1 text-[10px] font-mono text-slate-500 hover:text-slate-350 active:scale-95 cursor-pointer uppercase font-bold"
            >
              Clear
            </button>
          )}
        </div>

        {/* Active Microphone Notification Panel */}
        {micErrorMessage && (
          <div className="w-full bg-red-500/10 border-2 border-red-500/20 rounded-xl p-3 mb-3.5 text-left animate-fadeIn">
            <div className="flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-mono text-[9px] text-rose-400 font-extrabold uppercase tracking-wider block leading-none mb-1">
                  System Notification
                </span>
                <p className="text-slate-200 text-xs leading-relaxed font-semibold">
                  {micErrorMessage}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Quality Assurance Warning Panel */}
        {validationError && (
          <div className="w-full bg-red-500/10 border-2 border-red-500/20 rounded-xl p-3 mb-3.5 text-left animate-fadeIn">
            <div className="flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-mono text-[9px] text-rose-400 font-bold uppercase tracking-wider block leading-none mb-1">
                  Quality Assurance Warning
                </span>
                <p className="text-slate-200 text-xs leading-relaxed font-semibold">
                  {validationError}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Dictation Scripts Suggestions & Traditional Input Fallback */}
        {!isRecording && (
          <div className="w-full flex flex-col gap-3.5 mt-1 animate-fadeIn">
            {/* Custom Suggested Scripts Selection */}
            {suggestions && suggestions.length > 0 && (
              <div className="w-full">
                <span className="font-mono text-[9px] text-[#ca8a04] font-black uppercase tracking-wider block mb-1.5 px-0.5">
                  💡 SUGGESTED DISPATCH SCRIPTS (TAP TO WORK OVER AT END)
                </span>
                <div className="flex flex-col gap-1.5 max-h-40 overflow-y-auto pr-1">
                  {suggestions.map((sug, idx) => (
                    <button
                      key={idx}
                      onClick={() => setTranscript(sug)}
                      className="w-full text-left bg-slate-900 hover:bg-slate-850 text-slate-350 hover:text-white border-2 border-slate-800 hover:border-yellow-500 rounded-xl px-3 py-2 text-xs font-semibold leading-relaxed transition-all cursor-pointer shadow-sm focus:outline-none"
                    >
                      {sug}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Editable Response Area */}
            <div>
              <span className="font-mono text-[9px] text-slate-400 font-extrabold uppercase tracking-wider block mb-1 px-0.5">
                🖊️ COMPILING RESPONSE (OR MANUALLY TWEAK HERE)
              </span>
              <textarea
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder="Click a corporate script suggestion above or type your own resolution here..."
                rows={3}
                className="w-full bg-slate-900 border-2 border-slate-750 rounded-xl px-4 py-2.5 text-white text-sm font-semibold focus:outline-none focus:border-yellow-400 placeholder-slate-500 shadow-inner resize-none transition-colors"
              />
            </div>
          </div>
        )}

      </div>

      {/* CUSTOM POWERUP SECTION */}
      <div className="w-full sleek-panel border-b-8 border-black/30 p-4 mb-4.5 shadow-xl">
        <h4 className="font-display font-black text-[10px] text-slate-300 tracking-widest uppercase mb-3 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-brand-yellow fill-current" />
          ACTIVATE BOOSTING POWERUP (OPTIONAL)
        </h4>

        <div className="grid grid-cols-4 gap-2">
          {POWERUPS.map((pu) => {
            const isSelected = selectedPowerup === pu.id;
            return (
              <button
                key={pu.id}
                onClick={() => handleSelectPowerup(pu.id)}
                className={`flex flex-col items-center justify-center gap-1 p-2 rounded-xl border transition-all cursor-pointer ${
                  isSelected 
                    ? `${pu.color} border-white scale-[1.05] ring-2 ring-brand-yellow shadow-md` 
                    : 'bg-slate-900 border-2 border-slate-750 hover:border-slate-500'
                }`}
                title={pu.description}
              >
                <span className="text-xl">{pu.emoji}</span>
                <span className="text-[8px] font-display font-black text-center truncate w-full uppercase">
                  {pu.name.split(' ')[0]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* HUGE MICROPHONE CONTROLS */}
      <div className="w-full flex items-center gap-4">
        
        {/* Toggle recording circle */}
        {isSupported ? (
          <div className="relative">
            {isRecording && (
              <div className="absolute -inset-2 bg-red-500 opacity-20 rounded-full animate-pulse" />
            )}
            <button
              onClick={toggleRecording}
              className={`w-20 h-20 rounded-full flex items-center justify-center cursor-pointer shadow-2xl transition-all duration-150 relative border-b-8 ${
                isRecording 
                  ? 'bg-rose-600 border-rose-800 text-white animate-pulse' 
                  : 'bg-green-500 border-green-700 text-white'
              }`}
            >
              {isRecording ? <MicOff className="w-7 h-7" /> : <Mic className="w-7 h-7 animate-bounce" />}
              
              {/* Pulsating trigger boundary */}
              {isRecording && (
                <span className="absolute inset-0 rounded-full border-2 border-rose-500 animate-ping opacity-70" />
              )}
            </button>
          </div>
        ) : (
          <div className="w-20 h-20 bg-slate-900 border-b-8 border-slate-950 rounded-full flex items-center justify-center text-slate-500">
            <MicOff className="w-7 h-7" />
          </div>
        )}

        {/* Action button submit */}
        <button
          onClick={handleSubmit}
          disabled={!transcript.trim()}
          className="flex-1 h-16 chunky-btn-yellow text-slate-950 font-display font-black text-xs tracking-widest uppercase rounded-2xl flex items-center justify-center gap-2 cursor-pointer shadow-lg disabled:opacity-55"
        >
          <Send className="w-4 h-4 fill-current" />
          SUBMIT CX ANSWER
        </button>

      </div>

    </div>
  );
}
