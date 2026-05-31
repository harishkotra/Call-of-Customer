import { useEffect, useState } from 'react';
import { AlertCircle, ShieldAlert, Zap, Flame, Compass } from 'lucide-react';
import { Complaint, MOODS_COLORS } from '../types.ts';
import { CUSTOMER_ARCHETYPES } from '../constants.ts';

interface RevealViewProps {
  complaint: Complaint;
  onCountdownComplete: () => void;
}

export default function RevealView({ complaint, onCountdownComplete }: RevealViewProps) {
  const [secLeft, setSecLeft] = useState(5);
  const [shaken, setShaken] = useState(false);

  useEffect(() => {
    // Pulse-shake the frame to convey rage on Nightmare difficulty
    if (complaint.difficulty === 'nightmare' || complaint.difficulty === 'hard') {
      const shakeInterval = setInterval(() => {
        setShaken(true);
        setTimeout(() => setShaken(false), 200);
      }, 1500);
      return () => clearInterval(shakeInterval);
    }
  }, [complaint.difficulty]);

  useEffect(() => {
    if (secLeft <= 0) {
      onCountdownComplete();
      return;
    }

    const timer = setTimeout(() => {
      setSecLeft(prev => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [secLeft, onCountdownComplete]);

  // Load Archetype details
  const archetype = CUSTOMER_ARCHETYPES.find(a => a.id === complaint.archetypeId);

  return (
    <div className={`flex flex-col items-center justify-between min-h-[80vh] py-3 w-full max-w-md mx-auto relative px-2 transition-all duration-150 ${shaken ? 'translate-x-1.5' : ''}`}>
      
      {/* Target Category Header */}
      <div className="w-full flex items-center justify-center gap-1.5 pt-2">
        <span className="font-mono text-[10px] tracking-widest text-[#94a3b8] uppercase font-bold">
          DEPARTMENT REVEALED
        </span>
        <div className="bg-slate-800 border border-slate-700 font-display font-black text-xs text-brand-yellow px-3 py-1 rounded-full uppercase tracking-wider">
          💼 {complaint.category}
        </div>
      </div>

      {/* Mascot & Complaint Card */}
      <div className="w-full flex flex-col items-center justify-center flex-1 my-4">
        
        {/* Animated Mascot Container */}
        <div className="w-full sleek-panel border-b-8 border-black/30 p-5 flex flex-col items-center relative overflow-hidden mb-6 shadow-xl">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-red-500 animate-pulse"></div>
          {complaint.difficulty === 'nightmare' && (
            <span className="absolute top-3.5 right-3.5 bg-red-600 text-white text-[9px] px-2 py-0.5 rounded font-black tracking-widest animate-pulse">BOSS LEVEL</span>
          )}
          
          <div className="relative w-24 h-24 my-2">
            <div className={`absolute inset-0 rounded-full blur-2xl ${complaint.difficulty === 'nightmare' ? 'bg-red-500/30' : 'bg-brand-pink/20'}`}></div>
            <div className="relative z-10 w-full h-full rounded-xl bg-slate-900 border-4 border-white/10 flex items-center justify-center text-5xl shadow-inner select-none">
              {complaint.avatarEmoji}
              
              {complaint.difficulty === 'nightmare' && (
                <span className="absolute -top-2 -right-2 text-2xl rotate-12 animate-bounce">👑</span>
              )}
            </div>
          </div>

          <h2 className="text-xl font-black text-white uppercase italic tracking-tight">{complaint.archetypeName}</h2>
          <p className="text-red-400 text-[10px] font-black uppercase tracking-widest mt-1">
            {complaint.difficulty === 'nightmare' ? 'Status: Extremely Aggressive' : 'Status: Emotional Distress'}
          </p>
        </div>

        {/* Complaint Text Bubble */}
        <div className="relative w-full z-10 sleek-speech-bubble p-6 shadow-2xl mb-5 text-center">
          
          {/* Sarcastic speech bubble tip */}
          <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 w-7 h-7 bg-white rotate-45 border-l-8 border-t-8 border-[#cbd5e1]" />
          
          <h4 className="font-mono text-[10px] text-[#EF4444] font-black uppercase tracking-widest mb-2.5 flex items-center justify-center gap-1.5 relative z-10 drop-shadow-sm">
            {complaint.difficulty === 'nightmare' && <ShieldAlert className="w-3.5 h-3.5 animate-spin" />}
            RAGE SETTING: {complaint.difficulty}
          </h4>

          <p className="font-display font-black text-slate-950 text-base md:text-lg leading-relaxed select-none relative z-10">
            "{complaint.text}"
          </p>

          {archetype && (
            <div className="mt-4 pt-3 border-t border-slate-200 font-sans text-xs text-slate-600 italic font-bold relative z-10">
              🚨 Behavior: {archetype.description}
            </div>
          )}
        </div>

      </div>

      {/* Dynamic Count down Circle */}
      <div className="w-full flex flex-col items-center justify-center mb-4">
        <div className="relative w-24 h-24 rounded-full border-4 border-slate-800 flex items-center justify-center shadow-lg bg-slate-900/60 transition-all duration-300">
          
          {/* Inner pulsating circle */}
          <div className="absolute inset-2 bg-gradient-to-tr from-brand-orange to-brand-amber rounded-full opacity-10 animate-ping" />
          
          <span className="font-display font-black text-slate-100 text-5xl animate-scaleIn select-none">
            {secLeft > 0 ? secLeft : '🎤'}
          </span>
        </div>

        <p className="font-mono text-[10px] text-slate-400 uppercase tracking-widest mt-3 text-center">
          {secLeft > 0 ? 'CALIBRATING AUDIO OPERATOR HEADSET...' : 'START SPEAKING NOW!'}
        </p>
      </div>

    </div>
  );
}
