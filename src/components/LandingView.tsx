import { useState, useEffect } from 'react';
import { RefreshCw, Play, Users, Landmark, Award, Trophy, Sparkles, TrendingUp, Volume2, VolumeX, Smartphone, Settings } from 'lucide-react';
import { AVATAR_EMOJIS_LIST, CATEGORIES } from '../constants.ts';
import { Difficulty, Category } from '../types.ts';
import { ACCOMPANYING_BADGES } from '../utils/gamification.ts';
import AnalyticsChart from './AnalyticsChart.tsx';

interface LandingViewProps {
  onStartSolo: (name: string, avatar: string, difficulty: Difficulty, category: Category) => void;
  onStartMultiplayer: (name: string, avatar: string) => void;
  onJoinRoom: (name: string, avatar: string, roomId: string) => void;
}

const FLOATING_TICKERS = [
  "My luggage disappeared! ✈️💀",
  "I've called five times already! 😤☎️",
  "Where is my refund?! 💸😡",
  "My hot soup spilled everywhere! 🍜🔥",
  "I've been on hold for two hours! 👵🏼⏳",
  "This hotel bed is dirty! 🛌😱",
  "The manager was extremely rude! 👑👿",
  "You charged my credit card twice! 💳💥"
];

export default function LandingView({ onStartSolo, onStartMultiplayer, onJoinRoom }: LandingViewProps) {
  const [name, setName] = useState('');
  const [avatarIndex, setAvatarIndex] = useState(0);
  const [roomId, setRoomId] = useState('');
  
  // Custom Solo settings
  const [soloDifficulty, setSoloDifficulty] = useState<Difficulty>('medium');
  const [soloCategory, setSoloCategory] = useState<Category>('Ecommerce');
  const [tabMode, setTabMode] = useState<'solo' | 'multi'>('solo');
  const [showAnalytics, setShowAnalytics] = useState(false);

  // Random placeholder name on load
  useEffect(() => {
    const randomFirst = ['Helpdesk', 'Agent', 'Saviour', 'CX_God', 'Service', 'Account', 'Support'];
    const randomLast = ['Hero', 'Ninja', 'Master', 'Star', 'Champion', 'Pro', 'Guru'];
    const seedName = `${randomFirst[Math.floor(Math.random() * randomFirst.length)]} ${randomLast[Math.floor(Math.random() * randomLast.length)]}`;
    setName(seedName);
    setAvatarIndex(Math.floor(Math.random() * AVATAR_EMOJIS_LIST.length));
  }, []);

  const randomizeAvatar = () => {
    setAvatarIndex(Math.floor(Math.random() * AVATAR_EMOJIS_LIST.length));
  };

  const selectedAvatar = AVATAR_EMOJIS_LIST[avatarIndex];

  const [stats, setStats] = useState({ xp: 0, level: 1, unlockedBadges: [] as string[] });
  const [progress, setProgress] = useState({ currentLevelXp: 0, nextLevelThreshold: 200, percentage: 0 });

  useEffect(() => {
    import('../utils/gamification.ts').then(({ getSavedStats }) => {
      setStats(getSavedStats());
    });
  }, []);

  useEffect(() => {
    import('../utils/gamification.ts').then(({ getLevelProgress }) => {
      setProgress(getLevelProgress(stats.xp, stats.level));
    });
  }, [stats]);

  const [hapticsOn, setHapticsOn] = useState(() => {
    try {
      return localStorage.getItem('call_of_customer_haptic') !== 'false';
    } catch (_) {
      return true;
    }
  });

  const [soundMuted, setSoundMuted] = useState(() => {
    try {
      return localStorage.getItem('call_of_customer_mute') === 'true';
    } catch (_) {
      return false;
    }
  });

  const toggleHaptics = () => {
    const next = !hapticsOn;
    setHapticsOn(next);
    try {
      localStorage.setItem('call_of_customer_haptic', String(next));
    } catch (_) {}
  };

  const toggleSound = () => {
    const next = !soundMuted;
    setSoundMuted(next);
    try {
      localStorage.setItem('call_of_customer_mute', String(next));
    } catch (_) {}
  };

  return (
    <div className="relative flex flex-col items-center justify-between min-h-[85vh] py-4 w-full max-w-md mx-auto">
      
      {/* Floating background statements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 opacity-20">
        {FLOATING_TICKERS.map((text, i) => {
          const delay = i * 2;
          const top = 10 + (i * 11);
          const rightToLeft = i % 2 === 0;
          return (
            <div
              key={i}
              className={`absolute text-sm font-semibold whitespace-nowrap bg-slate-800/80 border border-slate-700/50 px-3 py-1.5 rounded-full shadow-lg ${
                rightToLeft ? 'animate-marquee-left' : 'animate-marquee-right'
              }`}
              style={{
                top: `${top}%`,
                animationDelay: `${delay}s`,
                animationDuration: '24s',
              }}
            >
              {text}
            </div>
          );
        })}
      </div>

      {/* Main container */}
      <div className="w-full z-10 flex flex-col gap-6">
        
        {/* GAME-SHOW STAGE ANNOUNCEMENT TICKER */}
        <div className="w-full bg-brand-orange text-slate-900 border-2 border-black font-mono text-[9.5px] font-black tracking-widest text-center py-1 uppercase rounded-lg shadow-md -mt-3 select-none flex items-center justify-center gap-1.5 animate-pulse">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-rose-600 animate-ping"></span>
          📺 CALL OF CUSTOMER • RETRO GAMESHOW CX • SEASON 1 LIVE
        </div>

        {/* Title logo block */}
        <div className="text-center mt-1">
          <div className="inline-flex items-center justify-center bg-gradient-to-tr from-brand-orange to-brand-amber text-slate-900 rounded-2xl w-14 h-14 p-2 font-display text-3xl font-extrabold shadow-lg juicy-shadow select-none mb-3 animate-bounce">
            🏆
          </div>
          <h1 className="font-display font-black text-4xl tracking-tight text-white drop-shadow-md">
            CALL OF
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-brand-yellow to-brand-orange">
              CUSTOMER
            </span>
          </h1>
          <div className="text-slate-200 text-sm font-medium italic mt-2 px-6">
            "Can YOU save the customer before they rage quit?" 😤🔥
          </div>
        </div>

        {/* Player Profile Box */}
        <div className="sleek-panel border-b-8 border-black/30 p-5 shadow-xl mt-1">
          <h3 className="font-display font-black text-xs text-slate-300 uppercase tracking-widest mb-3.5 flex items-center justify-between">
            <span>🎭 Craft Your Persona</span>
            {stats.level > 1 && (
              <span className="font-mono text-[9px] bg-brand-yellow/15 text-brand-yellow px-1.5 py-0.5 rounded border border-brand-yellow/20 font-bold">
                ⭐ LVL {stats.level} AGENT
              </span>
            )}
          </h3>
          <div className="flex flex-col gap-3.5">
            <div className="flex items-center gap-4">
              
              {/* Avatar Select */}
              <div className="relative group">
                <button 
                  onClick={randomizeAvatar}
                  className="w-16 h-16 rounded-2xl bg-slate-900 border-4 border-yellow-400 flex items-center justify-center text-3xl active:scale-95 transition-transform shadow-md cursor-pointer"
                  title="Randomize Avatar"
                >
                  {selectedAvatar}
                </button>
                <button 
                  onClick={randomizeAvatar}
                  className="absolute -bottom-1 -right-1 bg-brand-orange p-1 rounded-full text-slate-950 active:scale-90 transition-transform cursor-pointer shadow"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Custom Nickname */}
              <div className="flex-1">
                <label className="text-[10px] font-mono text-slate-400 block uppercase mb-1 font-bold">
                  Operator Call Sign
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value.slice(0, 18))}
                  placeholder="Enter Nickname..."
                  className="w-full bg-slate-900 border-2 border-slate-700 rounded-xl px-3 py-2 text-white placeholder-slate-500 text-sm font-bold focus:outline-none focus:border-brand-orange shadow-inner"
                />
              </div>
            </div>

            {/* Operator Rank & Level Progress Bar */}
            <div className="bg-black/35 border border-slate-800/80 rounded-xl p-3">
              <div className="flex items-center justify-between mb-1.5 font-mono text-[10px]">
                <span className="text-[#38bdf8] font-extrabold flex items-center gap-0.5">
                  ⭐ LEVEL {stats.level}
                </span>
                <span className="text-slate-400 font-extrabold text-[9px]">
                  {stats.xp} XP total • {Math.round(progress.currentLevelXp)}/{progress.nextLevelThreshold} XP to Level {stats.level + 1}
                </span>
              </div>
              
              {/* ProgressBar container */}
              <div className="w-full bg-slate-900 rounded-full h-2.5 border border-slate-800 relative overflow-hidden shadow-inner flex items-center">
                <div 
                  className="bg-gradient-to-r from-yellow-400 via-brand-orange to-red-500 h-full rounded-full transition-all duration-700 shadow-[0_0_8px_rgba(234,179,8,0.25)]"
                  style={{ width: `${progress.percentage}%` }}
                />
              </div>
            </div>

            {/* DEVICE CALIBRATION SETTINGS SECTION */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3 flex flex-col gap-2.5">
              <span className="font-mono text-[9px] text-[#a855f7] font-black uppercase tracking-wider block">
                ⚙️ DEVICE CALIBRATION SETTINGS
              </span>
              <div className="grid grid-cols-2 gap-2 mt-0.5">
                {/* Sound effect switch */}
                <button
                  id="btn-toggle-sound"
                  onClick={toggleSound}
                  className={`py-2 rounded-lg border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    soundMuted 
                      ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' 
                      : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                  }`}
                >
                  {soundMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span className="font-mono text-[9.5px] font-black uppercase tracking-wider">
                    SOUNDS: {soundMuted ? 'MUTE' : 'LIVE'}
                  </span>
                </button>

                {/* Haptic vibe switch */}
                <button
                  id="btn-toggle-haptic"
                  onClick={toggleHaptics}
                  className={`py-2 rounded-lg border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    !hapticsOn 
                      ? 'bg-slate-800/50 border-slate-700/50 text-slate-500' 
                      : 'bg-[#a855f7]/10 border-[#a855f7]/20 text-[#c084fc]'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span className="font-mono text-[9.5px] font-black uppercase tracking-wider">
                    HAPTIC: {hapticsOn ? 'ACTIVE' : 'OFF'}
                  </span>
                </button>
              </div>
            </div>

            {/* Toggle insights dossier */}
            <button
              id="btn-toggle-analytics"
              onClick={() => setShowAnalytics(!showAnalytics)}
              className="w-full py-2.5 bg-[#0f172a] hover:bg-[#1e293b] border-2 border-slate-800 text-slate-300 rounded-xl text-[9.5px] font-mono font-black tracking-widest uppercase transition-all duration-150 cursor-pointer flex items-center justify-center gap-1.5 shadow-md active:translate-y-0.5"
            >
              <TrendingUp className="w-3.5 h-3.5 text-brand-orange" />
              {showAnalytics ? 'SECURE CALIBRATION DOSSIER ▲' : 'DECRYPT PERFORMANCE DOSSIER ▼'}
            </button>

            {showAnalytics && (
              <div className="w-full animate-fadeIn">
                <AnalyticsChart />
              </div>
            )}
          </div>
        </div>

        {/* Tab Selection */}
        <div className="grid grid-cols-2 bg-black/40 p-1.5 rounded-2xl border-2 border-white/5 shadow-inner">
          <button
            onClick={() => setTabMode('solo')}
            className={`py-2.5 rounded-xl font-display font-black text-xs tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              tabMode === 'solo' 
                ? 'bg-[#1E293B] text-yellow-400 shadow-[0_3px_0_0_rgba(0,0,0,0.25)] border border-white/10' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            SOLO ARENA
          </button>
          <button
            onClick={() => setTabMode('multi')}
            className={`py-2.5 rounded-xl font-display font-black text-xs tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              tabMode === 'multi' 
                ? 'bg-[#1E293B] text-pink-500 shadow-[0_3px_0_0_rgba(0,0,0,0.25)] border border-white/10' 
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            MULTI BATTLE
          </button>
        </div>

        {/* Tab Contents: SOLO */}
        {tabMode === 'solo' && (
          <div className="flex flex-col gap-4 animate-fadeIn">
            
            <div className="sleek-panel border-b-8 border-black/30 p-5 shadow-xl">
              <h4 className="font-display font-black text-xs text-slate-300 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                <span>🎮 Setup Challenge</span>
                <span className="text-[10px] bg-yellow-400/10 text-yellow-400 px-2 py-0.5 rounded border border-yellow-400/20 font-mono tracking-normal ml-auto">PRACTICE</span>
              </h4>
              
              <div className="grid grid-cols-2 gap-3 mb-4">
                
                {/* Category Selector */}
                <div>
                  <label className="text-[10px] font-mono text-slate-400 block uppercase mb-1 font-bold font-mono">
                    Department
                  </label>
                  <select
                    value={soloCategory}
                    onChange={(e) => setSoloCategory(e.target.value as Category)}
                    className="w-full bg-slate-900 border-2 border-slate-700 rounded-xl text-xs py-2 px-2.5 text-white font-bold focus:outline-none focus:border-brand-orange shadow-inner"
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                {/* Difficulty Selector */}
                <div>
                  <label className="text-[10px] font-mono text-slate-400 block uppercase mb-1 font-bold font-mono">
                    Rage Level
                  </label>
                  <select
                    value={soloDifficulty}
                    onChange={(e) => setSoloDifficulty(e.target.value as Difficulty)}
                    className="w-full bg-slate-900 border-2 border-slate-700 rounded-xl text-xs py-2 px-2.5 text-white font-bold focus:outline-none focus:border-brand-orange shadow-inner"
                  >
                    <option value="easy">🟢 Easy (Frustrated)</option>
                    <option value="medium">🟡 Medium (Angry)</option>
                    <option value="hard">🟠 Hard (Extremely Mad)</option>
                    <option value="nightmare">🔴 Karen Mode (Total Chaos)</option>
                  </select>
                </div>

              </div>

              <div className="bg-black/30 border border-white/5 p-3 rounded-xl">
                <p className="text-[11.5px] text-slate-300 leading-relaxed italic font-medium">
                  {soloDifficulty === 'easy' && "Customer is slightly upset. Perfect for a quick warm-up!"}
                  {soloDifficulty === 'medium' && "Customer is raised-voice angry. Stand your ground!"}
                  {soloDifficulty === 'hard' && "Aggressive, passive-aggressive threats. Handle with care!"}
                  {soloDifficulty === 'nightmare' && "You've crossed Karen the Conqueror. Maximum damage control!"}
                </p>
              </div>
            </div>

            <button
              onClick={() => onStartSolo(name, selectedAvatar, soloDifficulty, soloCategory)}
              disabled={!name.trim()}
              className="w-full py-4 rounded-2xl chunky-btn-yellow text-slate-950 font-display font-black text-base tracking-widest hover:brightness-110 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 shadow-lg"
            >
              <Landmark className="w-5 h-5 fill-current" />
              LAUNCH SOLO ARENA
            </button>
          </div>
        )}

        {/* Tab Contents: MULTIPLAYER */}
        {tabMode === 'multi' && (
          <div className="flex flex-col gap-4 animate-fadeIn">
            
            {/* Create Room CTA */}
            <button
              onClick={() => onStartMultiplayer(name, selectedAvatar)}
              disabled={!name.trim()}
              className="w-full py-4 rounded-2xl chunky-btn-purple text-white font-display font-black text-base tracking-widest hover:brightness-110 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 shadow-lg"
            >
              <Users className="w-5 h-5" />
              CREATE BATTLE ROOM
            </button>

            {/* Joining Section */}
            <div className="sleek-panel border-b-8 border-black/30 p-5 shadow-xl flex flex-col gap-3">
              <h4 className="font-display font-black text-xs text-slate-300 uppercase tracking-widest">
                ⚔️ Join Existing Battle
              </h4>
              
              <div className="flex gap-3">
                <input
                  type="text"
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value.toUpperCase().slice(0, 4))}
                  placeholder="ROOM"
                  className="bg-slate-900 border-2 border-slate-750 rounded-xl px-4 py-2.5 text-center text-xl font-display font-black tracking-widest text-brand-yellow placeholder-slate-600 focus:outline-none w-28 shadow-inner"
                />

                <button
                  onClick={() => onJoinRoom(name, selectedAvatar, roomId)}
                  disabled={!name.trim() || roomId.length !== 4}
                  className="flex-1 chunky-btn-slate text-white font-display font-black text-sm rounded-xl hover:brightness-110 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5 shadow"
                >
                  JOIN GAME
                </button>
              </div>
            </div>

          </div>
        )}

        {/* OPERATOR ACHIEVEMENT CABINET OF HONOR */}
        <div className="sleek-panel border-b-8 border-black/30 p-5 shadow-xl">
          <h3 className="font-display font-black text-xs text-slate-300 uppercase tracking-widest mb-3 flex items-center gap-1.5 justify-between">
            <span className="flex items-center gap-1.5">
              <Award className="w-4 h-4 text-brand-yellow" />
              🎖️ Cabinet of CX Honor
            </span>
            <span className="font-mono text-[10px] text-yellow-400 font-extrabold bg-yellow-400/10 px-2 py-0.5 rounded border border-yellow-400/20">
              {stats.unlockedBadges.length} / 8 BADGES
            </span>
          </h3>
          
          <div className="grid grid-cols-4 gap-2">
            {ACCOMPANYING_BADGES.map((badge) => {
              const isUnlocked = stats.unlockedBadges.includes(badge.id);
              return (
                <div 
                  key={badge.id}
                  className={`group relative rounded-xl p-2 flex flex-col items-center justify-center text-center transition-all bg-black/40 border ${
                    isUnlocked 
                      ? 'border-brand-orange text-brand-orange bg-[radial-gradient(ellipse_at_top,rgba(234,179,8,0.1),transparent)]' 
                      : 'border-slate-800 text-slate-600 grayscale brightness-75'
                  }`}
                >
                  <span className="text-xl mb-1 filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">{badge.emoji}</span>
                  <span className="font-mono text-[8.5px] leading-tight font-black uppercase truncate w-full select-none">
                    {badge.name.split(' ')[0]}
                  </span>

                  {/* High Quality Tooltip Popup on Hover/Click with Criteria details */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 p-3 bg-slate-950 border border-slate-800 text-white text-left text-[10px] rounded-xl w-48 shadow-2xl scale-0 group-hover:scale-100 transition-all origin-bottom pointer-events-none z-50">
                    <p className="font-display font-black text-slate-200 uppercase tracking-wider mb-1 flex items-center gap-1">
                      <span>{badge.emoji}</span> {badge.name}
                    </p>
                    <p className="font-sans text-slate-400 font-bold mb-1.5 leading-snug">
                      {badge.description}
                    </p>
                    <div className="font-mono text-[8px] bg-slate-900 border border-white/5 py-0.5 px-2 rounded text-brand-yellow font-bold text-center">
                      CRITERIA: {badge.criteria}
                    </div>
                    {isUnlocked ? (
                      <p className="font-mono text-[8px] text-emerald-400 font-extrabold text-center mt-1 uppercase">✓ UNLOCKED HERO</p>
                    ) : (
                      <p className="font-mono text-[8px] text-rose-400 font-extrabold text-center mt-1 uppercase">🔒 LOCKED / CLOCKED</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Footer */}
      <div className="text-center font-mono text-[9.5px] text-slate-500 mt-6 z-10 p-2 flex flex-col gap-1.5 items-center select-none">
        <div>
          Call of Customer © 2026 • Real-Time Voice CX Trainer
        </div>
        <div className="flex items-center gap-2 text-[10px]">
          <span className="text-slate-600">Built By</span>
          <a
            href="https://harishkotra.me"
            target="_blank"
            rel="noopener noreferrer"
            className="text-amber-400 hover:text-amber-300 font-extrabold hover:underline transition-all"
          >
            Harish Kotra
          </a>
          <span className="text-slate-600">•</span>
          <a
            href="https://dailybuild.xyz"
            target="_blank"
            rel="noopener noreferrer"
            className="text-purple-400 hover:text-purple-300 font-extrabold hover:underline flex items-center gap-1 transition-all"
          >
            <Sparkles className="w-3 h-3 text-[#c084fc] animate-pulse" /> Checkout my other builds
          </a>
        </div>
      </div>
    </div>
  );
}
