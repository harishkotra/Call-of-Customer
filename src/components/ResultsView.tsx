import { useEffect, useState } from 'react';
import { Share2, RefreshCw, Trophy, ArrowRight, Clipboard, Check, Sparkles, History, Award } from 'lucide-react';
import Confetti from './Confetti.tsx';
import { Complaint, Player, GameRoom } from '../types.ts';
import { CUSTOMER_ARCHETYPES } from '../constants.ts';

interface ResultsViewProps {
  complaint: Complaint;
  currentPlayer: Player;
  room: GameRoom | null; // null if solo
  onNextRound: () => void;
  onExit: () => void;
  onPlayAgainSolo: () => void;
}

export default function ResultsView({
  complaint,
  currentPlayer,
  room,
  onNextRound,
  onExit,
  onPlayAgainSolo,
}: ResultsViewProps) {
  const [copied, setCopied] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(null);
  const [levelUpAlert, setLevelUpAlert] = useState<string | null>(null);

  // Load current evaluations. If multiplayer, pick our evaluation from room responses.
  const evaluation = room 
    ? room.responses[currentPlayer.id]?.scoreBreakdown 
    : currentPlayer.lastScoreBreakdown;

  // Persistent round history management
  useEffect(() => {
    const saved = localStorage.getItem('call_of_customer_round_history');
    let parsed: any[] = [];
    if (saved) {
      try {
        parsed = JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }

    if (evaluation) {
      // Formulate unique signature for this round/score entry
      const entryId = `${complaint.id || ''}_${evaluation.score}_${evaluation.empathy}`;
      const exists = parsed.some(item => item.id === entryId);

      if (!exists) {
        const newEntry = {
          id: entryId,
          timestamp: Date.now(),
          playerName: currentPlayer.name,
          avatarEmoji: currentPlayer.avatarEmoji,
          category: complaint.category,
          archetypeName: complaint.archetypeName,
          difficulty: complaint.difficulty,
          score: evaluation.score,
          empathy: evaluation.empathy,
          professionalism: evaluation.professionalism,
          clarity: evaluation.clarity,
          resolution: evaluation.resolution,
          retention: evaluation.retention,
          judgeBadge: evaluation.judgeBadge,
          feedback: evaluation.feedback,
          roast: evaluation.roast || null,
          transcript: room 
            ? (room.responses[currentPlayer.id]?.transcript || '') 
            : 'Solo dispatcher direct action.'
        };
        const updated = [newEntry, ...parsed].slice(0, 20); // Pin top 20 recorded rounds
        localStorage.setItem('call_of_customer_round_history', JSON.stringify(updated));
        setHistory(updated);

        // Process XP updates and badges
        import('../utils/gamification.ts').then(({ processGamificationUpdate }) => {
          const result = processGamificationUpdate(
            evaluation.score,
            {
              empathy: evaluation.empathy,
              resolution: evaluation.resolution,
              retention: evaluation.retention
            },
            complaint.difficulty,
            parsed.length
          );
          if (result.didLevelUp) {
            setLevelUpAlert(`🏆 OPERATOR PROMOTED! You reached Level ${result.stats.level}! +${evaluation.score} XP!`);
          } else if (result.newlyUnlocked.length > 0) {
            // Find newly unlocked badge emojis/names
            const newlyBadgeList = result.newlyUnlocked.join(', ').toUpperCase();
            setLevelUpAlert(`🎉 UNLOCKED BADGES: ${newlyBadgeList}! +${evaluation.score} XP!`);
          }
        });

        // TRIGGER PREMIUM GRAPHICS AUDIO / HAPTICS
        if (evaluation.score >= 90) {
          import('../utils/audio.ts').then(({ playSound, triggerHaptic }) => {
            playSound('success');
            triggerHaptic([100, 50, 100, 50, 150]);
          });
        } else if (evaluation.score <= 50) {
          import('../utils/audio.ts').then(({ playSound, triggerHaptic }) => {
            playSound('alert');
            triggerHaptic([200, 100, 250]);
          });
        } else {
          import('../utils/audio.ts').then(({ playSound, triggerHaptic }) => {
            playSound('scoreReveal');
            triggerHaptic([60, 40, 60]);
          });
        }
      } else {
        setHistory(parsed);
      }
    } else {
      setHistory(parsed);
    }
  }, [evaluation, complaint, currentPlayer, room]);

  const handleClearHistory = () => {
    localStorage.removeItem('call_of_customer_round_history');
    setHistory([]);
  };

  const isSolo = !room;
  const isHost = room?.hostId === currentPlayer.id;

  // Trigger high-fidelity confetti on top scores
  const isWinnerConfetti = evaluation && evaluation.score >= 90;

  // Build copyable share string
  const handleCopyShare = () => {
    if (!evaluation) return;
    const text = `🏆 Call of Customer CX Battle Game!
🔥 My Score: ${evaluation.score}/100 
👑 Opponent faced: ${complaint.archetypeName} (Rage Setting: ${complaint.difficulty})
🎖️ CX Status: ${evaluation.judgeBadge}
🎤 Response: "${room?.responses[currentPlayer.id]?.transcript || 'Handled with absolute poise.'}"

Sarcastic AI Roast: "${evaluation.roast}"
Can YOU save the customer? Try here: ${window.location.origin}`;
    
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col items-center justify-between min-h-[82vh] py-3 w-full max-w-md mx-auto relative px-2 animate-fadeIn mb-8">
      
      {/* High score Confetti celebration */}
      <Confetti active={!!isWinnerConfetti} />

      {/* Top Banner Status */}
      <div className="w-full text-center">
        <h2 className="font-display font-black text-2xl tracking-tight text-white mb-1">
          {isSolo ? '🎯 SOLO SCORECARD' : '📊 ROUND LEADERBOARD'}
        </h2>
        <p className="font-mono text-[9px] tracking-widest text-slate-400 uppercase">
          Evaluate Operator Performance
        </p>
      </div>

      {evaluation ? (
        <div className="w-full flex flex-col gap-4 mt-3">

          {levelUpAlert && (
            <div className="w-full bg-[#1e1b4b]/80 border-2 border-indigo-500 text-indigo-300 px-4 py-2.5 rounded-2xl flex items-center justify-center gap-2.5 shadow-[0_0_15px_rgba(99,102,241,0.2)] animate-pulse">
              <span className="text-xl">✨</span>
              <p className="font-display font-black text-xs text-left leading-tight uppercase tracking-tight text-white">
                {levelUpAlert}
              </p>
            </div>
          )}
          
          {/* Main big score board with badge reaction */}
          <div className="sleek-panel border-b-8 border-black/30 p-5 shadow-2xl relative text-center">
            
            <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-brand-purple text-white font-mono text-[9px] font-black tracking-widest px-3.5 py-1 rounded-full uppercase shadow">
              AI JUDGE RATING
            </span>

            {/* Glowing Big Score Ring */}
            <div className="relative w-28 h-28 mx-auto rounded-full bg-slate-900/95 border-4 border-brand-purple flex flex-col items-center justify-center my-3 shadow-2xl">
              <span className="font-display font-black text-white text-5xl tracking-tighter drop-shadow-md font-mono">
                {evaluation.score}
              </span>
              <span className="font-mono text-[8px] text-[#cbd5e1] font-black uppercase tracking-wider">
                out of 100
              </span>
            </div>

            {evaluation.originalScore !== undefined && evaluation.originalScore !== evaluation.score && (
              <p className="font-mono text-[9px] text-slate-400 uppercase font-black tracking-widest mt-0.5 mb-1.5 bg-slate-900/40 py-1.5 px-3 rounded-full inline-block border border-slate-800/40">
                Base Rating: <span className="text-slate-200">{evaluation.originalScore}</span> • Multiplier: <span className="text-amber-400">x{evaluation.difficultyMultiplier}</span>
              </p>
            )}

            <h3 className="font-display font-black text-base text-brand-yellow mt-2 flex items-center justify-center gap-1.5 leading-6 uppercase tracking-wider italic">
              {evaluation.judgeBadge}
            </h3>

            {/* Judge feedback critique */}
            <p className="font-sans text-sm text-slate-100 leading-relaxed font-semibold mt-3.5 px-3 bg-black/40 p-4.5 rounded-xl border border-white/5 shadow-inner">
              "{evaluation.feedback}"
            </p>

            {/* Hilarious AI Roast section */}
            {evaluation.roast && (
              <div className="mt-4 pt-3.5 border-t-2 border-dashed border-slate-700 text-left">
                <span className="font-mono text-[9px] text-brand-orange font-black uppercase tracking-widest block mb-1">
                  🔥 AI SATIRICAL ROAST
                </span>
                <p className="font-sans text-xs italic text-[#ff4b4b] bg-[#ff4b4b]/10 border-2 border-[#ff4b4b]/20 p-3 rounded-xl font-bold leading-relaxed shadow-inner">
                  "{evaluation.roast}"
                </p>
              </div>
            )}
          </div>

          {/* Sub-Metrics Graph */}
          <div className="sleek-panel border-b-8 border-black/30 p-5 shadow-xl">
            <h4 className="font-display font-black text-xs text-slate-300 uppercase tracking-widest mb-4">
              🎯 Performance breakdown
            </h4>

            {/* Difficulty Bonus Tag/Pill */}
            {evaluation.difficultyMultiplier !== undefined && (
              <div className={`mb-4 border rounded-xl p-3 flex items-center justify-between shadow-sm ${
                evaluation.difficultyMultiplier > 1.0 
                  ? 'bg-amber-500/10 border-amber-500/20 text-brand-yellow font-black' 
                  : 'bg-slate-800/40 border-slate-700/50 text-slate-400 font-semibold'
              }`}>
                <div className="flex items-center gap-2.5">
                  <Sparkles className={`w-4 h-4 shrink-0 ${evaluation.difficultyMultiplier > 1.0 ? 'text-amber-400 animate-pulse' : 'text-slate-500'}`} />
                  <div className="text-left font-mono">
                    <span className="text-[10px] uppercase tracking-wider block">
                      Difficulty Bonus {evaluation.difficultyMultiplier > 1.0 ? '▲ Active' : '■ Stable'}
                    </span>
                    <span className="text-[8px] text-slate-400 block mt-0.5 uppercase tracking-tight leading-none">
                      Setting: {evaluation.difficultyApplied?.toUpperCase() || complaint.difficulty?.toUpperCase()} (x{evaluation.difficultyMultiplier})
                    </span>
                  </div>
                </div>
                
                <div>
                  {evaluation.difficultyMultiplier > 1.0 ? (
                    <span className="bg-amber-500 text-slate-950 font-sans px-2.5 py-1.5 rounded-lg text-[9.5px] font-black uppercase shadow">
                      +{Math.round((evaluation.originalScore || evaluation.score) * (evaluation.difficultyMultiplier - 1.0))} PTS
                    </span>
                  ) : (
                    <span className="bg-slate-800 border border-slate-700 text-slate-400 font-sans px-2 py-1 rounded-lg text-[8px] font-black uppercase">
                      x1.0 Base
                    </span>
                  )}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-3">
              
              {/* Empathy Bar */}
              <div>
                <div className="flex justify-between text-xs font-bold font-mono text-slate-300 mb-1 leading-none">
                  <span>Empathy Rate</span>
                  <span>{evaluation.empathy}%</span>
                </div>
                <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-750">
                  <div 
                    className="bg-gradient-to-r from-rose-500 to-pink-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${evaluation.empathy}%` }}
                  />
                </div>
              </div>

              {/* Professionalism Bar */}
              <div>
                <div className="flex justify-between text-xs font-bold font-mono text-slate-300 mb-1 leading-none">
                  <span>Professional Grade</span>
                  <span>{evaluation.professionalism}%</span>
                </div>
                <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-750">
                  <div 
                    className="bg-gradient-to-r from-blue-500 to-cyan-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${evaluation.professionalism}%` }}
                  />
                </div>
              </div>

              {/* Resolution Bar */}
              <div>
                <div className="flex justify-between text-xs font-bold font-mono text-slate-300 mb-1 leading-none">
                  <span>Resolution Strategy</span>
                  <span>{evaluation.resolution}%</span>
                </div>
                <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-750">
                  <div 
                    className="bg-gradient-to-r from-amber-500 to-yellow-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${evaluation.resolution}%` }}
                  />
                </div>
              </div>

              {/* Retention Bar */}
              <div>
                <div className="flex justify-between text-xs font-bold font-mono text-slate-300 mb-1 leading-none">
                  <span>Customer Retention Chance</span>
                  <span>{evaluation.retention}%</span>
                </div>
                <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-750">
                  <div 
                    className="bg-gradient-to-r from-emerald-500 to-green-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${evaluation.retention}%` }}
                  />
                </div>
              </div>

            </div>
          </div>

          {/* Multiplayer Competitor Scores Sync Panel */}
          {!isSolo && room && (
            <div className="sleek-panel border-b-8 border-black/30 p-5 shadow-xl">
              <h4 className="font-display font-black text-xs text-slate-300 uppercase tracking-widest mb-4 flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-brand-yellow animate-bounce" />
                Competitors round scores
              </h4>

              <div className="flex flex-col gap-2.5">
                {Object.values(room.players).map((p) => {
                  const pResp = room.responses[p.id];
                  const pScore = pResp?.scoreBreakdown?.score ?? 'Pending';
                  const isMe = p.id === currentPlayer.id;

                  return (
                    <div 
                      key={p.id} 
                      className={`p-3 rounded-xl flex flex-col gap-1.5 border-2 ${
                        isMe 
                          ? 'bg-slate-900 border-brand-yellow/60' 
                          : 'bg-black/20 border-slate-750/60'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-1.5">
                          <span className="text-base">{p.avatarEmoji}</span>
                          <span className="font-display font-black text-xs text-slate-200 uppercase tracking-wide">
                            {p.name} {isMe && '(You)'}
                          </span>
                        </div>
                        <span className={`font-mono text-xs font-black ${isMe ? 'text-brand-yellow' : 'text-slate-300'}`}>
                          {pScore} pts
                        </span>
                      </div>

                      {pResp?.transcript && (
                        <div className="pl-6 border-l-2 border-slate-700 text-[11px] text-slate-400 italic font-medium">
                          "{pResp.transcript.slice(0, 75)}{pResp.transcript.length > 75 ? '...' : ''}"
                        </div>
                      )}

                      {pResp?.scoreBreakdown?.judgeBadge && (
                        <div className="pl-6 text-[9px] font-mono text-[#a855f7] font-black uppercase">
                          {pResp.scoreBreakdown.judgeBadge}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Virality Share Pop-up Button */}
          <button
            onClick={() => setShowShareModal(true)}
            className="w-full py-4 bg-indigo-600 rounded-2xl border-b-8 border-indigo-900 active:translate-y-1 active:border-b-4 transition-all text-white font-display font-black text-xs tracking-widest uppercase hover:brightness-110 flex items-center justify-center gap-2 shadow-lg cursor-pointer"
          >
            <Share2 className="w-4 h-4 text-brand-yellow" />
            GENERATE CX VIRAL SHARE CARD 🏆✨
          </button>

          {/* Persistent CX Performance Ledger (Round History) */}
          <div className="sleek-panel border-b-8 border-black/30 p-5 shadow-xl text-left">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-display font-black text-xs text-slate-300 uppercase tracking-widest flex items-center gap-1.5">
                <History className="w-4 h-4 text-[#bfdbfe]" />
                📜 Operator Service Record ({history.length})
              </h4>
              {history.length > 0 && (
                <button
                  onClick={handleClearHistory}
                  className="font-mono text-[9px] text-rose-400 hover:text-rose-300 font-extrabold uppercase hover:underline cursor-pointer"
                >
                  Clear Record
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <p className="font-mono text-[10px] text-slate-500 text-center py-4 bg-black/20 rounded-xl uppercase">
                No archived dispatch rounds yet. Save customers to build history!
              </p>
            ) : (
              <div className="flex flex-col gap-2.5 max-h-72 overflow-y-auto pr-1">
                {history.map((item, index) => {
                  const isExpanded = expandedHistoryId === item.id;
                  const borderGlow = item.score >= 90
                    ? 'border-emerald-500/30 hover:border-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.1)]'
                    : item.score >= 70
                    ? 'border-yellow-500/30 hover:border-yellow-500 shadow-none'
                    : 'border-rose-500/30 hover:border-rose-500 shadow-none';

                  const badgeBg = item.score >= 90
                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                    : item.score >= 70
                    ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
                    : 'bg-rose-500/20 text-rose-400 border-rose-500/30';

                  return (
                    <div
                      key={item.id || index}
                      className={`bg-black/35 rounded-xl border ${borderGlow} transition-colors overflow-hidden text-left`}
                    >
                      {/* Accordion Trigger Header */}
                      <button
                        onClick={() => setExpandedHistoryId(isExpanded ? null : item.id)}
                        className="w-full p-3 flex items-center justify-between gap-1 focus:outline-none cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-sm shrink-0">{item.avatarEmoji || '🧑‍💼'}</span>
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="font-display font-black text-xs text-slate-200 uppercase leading-tight tracking-wide">
                                {item.archetypeName || 'Client'}
                              </span>
                              <span className="font-mono text-[8px] bg-slate-800 text-slate-400 px-1 py-0.5 rounded leading-none uppercase shrink-0 font-extrabold">
                                {item.category}
                              </span>
                            </div>
                            <span className="font-mono text-[9px] text-slate-500 leading-none mt-1 block">
                              {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • Rage: {item.difficulty || 'Med'}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className={`font-mono text-[10px] font-black px-2 py-0.5 rounded border ${badgeBg}`}>
                            {item.score}%
                          </span>
                          <span className="text-slate-500 text-[10px] font-mono">
                            {isExpanded ? '▲' : '▼'}
                          </span>
                        </div>
                      </button>

                      {/* Accordion Expanded Detail Body */}
                      {isExpanded && (
                        <div className="px-3 pb-3 pt-1 border-t border-slate-805/60 bg-black/20 flex flex-col gap-2.5 animate-fadeIn">
                          {/* Transcript */}
                          {item.transcript && (
                            <div>
                              <span className="font-mono text-[9px] text-slate-500 font-extrabold uppercase tracking-wider block mb-0.5">
                                🎤 Your Response Action:
                              </span>
                              <p className="font-sans text-xs italic text-slate-300 leading-relaxed font-semibold bg-slate-900/60 p-2 rounded-lg border border-slate-800/40">
                                "{item.transcript}"
                              </p>
                            </div>
                          )}

                          {/* Roast */}
                          {item.roast && (
                            <div>
                              <span className="font-mono text-[9px] text-brand-orange font-extrabold uppercase tracking-wider block mb-0.5">
                                🔥 AI Burns & Roast:
                              </span>
                              <p className="font-sans text-[11px] italic text-[#ff4b4b] bg-rose-500/5 p-2 rounded-lg leading-relaxed font-semibold">
                                "{item.roast}"
                              </p>
                            </div>
                          )}

                          {/* Verdict */}
                          <div>
                            <span className="font-mono text-[9px] text-brand-yellow font-extrabold uppercase tracking-wider block mb-0.5">
                              🎖️ CX Verdict:
                            </span>
                            <p className="font-mono text-[10px] text-slate-350 leading-snug font-extrabold uppercase">
                              {item.judgeBadge}
                            </p>
                            <p className="font-sans text-xs text-slate-400 leading-relaxed mt-1 font-semibold">
                              {item.feedback}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-slate-400 gap-2.5 h-44">
          <RefreshCw className="w-8 h-8 animate-spin text-brand-purple" />
          <p className="font-mono text-xs uppercase font-extrabold tracking-wider">Evaluating Audio transcript...</p>
        </div>
      )}

      {/* Action Buttons Nav */}
      {evaluation && (
        <div className="w-full flex flex-col gap-2.5 mt-5">
          {isSolo ? (
            <div className="flex gap-3 w-full">
              <button
                onClick={onExit}
                className="w-1/3 h-16 chunky-btn-slate text-sm font-display font-black uppercase rounded-2xl text-white cursor-pointer shadow"
              >
                BACK
              </button>
              <button
                onClick={onPlayAgainSolo}
                className="flex-1 h-16 chunky-btn-yellow text-slate-950 font-display font-black text-xs tracking-widest uppercase rounded-2xl flex items-center justify-center gap-1.5 cursor-pointer shadow-lg"
              >
                <RefreshCw className="w-4 h-4 text-slate-950" />
                PLAY ANOTHER SOLO
              </button>
            </div>
          ) : (
            <div className="w-full text-center">
              {isHost ? (
                <button
                  onClick={onNextRound}
                  className="w-full h-16 chunky-btn-yellow text-slate-950 font-display font-black text-xs tracking-widest uppercase rounded-2xl flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                >
                  {room.currentRound >= room.totalRounds ? 'REVEAL GRAND PODIUM' : 'PROCEED TO NEXT ROUND'}
                  <ArrowRight className="w-4 h-4 text-slate-950" />
                </button>
              ) : (
                <div className="bg-black/40 border-2 border-slate-750 p-4.5 rounded-2xl font-mono text-xs text-slate-400 uppercase tracking-widest text-center animate-pulse">
                  ⌛ WAITING FOR DISPATCH HOST TO ADVANCE GAMESTATE...
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Sharing viral Modal */}
      {showShareModal && evaluation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-sm bg-slate-900 border-2 border-brand-yellow rounded-2xl p-5 shadow-2xl relative">
            
            <h3 className="font-display font-black text-lg text-white mb-2 flex items-center gap-1.5">
              <Sparkles className="text-brand-yellow w-4 h-4 fill-current" />
              OFFICIAL CX SAVIOUR CARD
            </h3>

            {/* Simulated Share Preview Card */}
            <div className="p-4 bg-gradient-to-tr from-slate-950 to-slate-800 rounded-xl border border-slate-700 text-center juicy-shadow relative">
              <span className="absolute top-2 right-2 text-xs font-mono text-brand-yellow bg-slate-900/80 border border-brand-yellow/30 px-1.5 py-0.5 rounded font-black">
                LEVEL: ELITE
              </span>
              
              <div className="text-2xl mb-1">🏆</div>
              <h4 className="font-display font-black text-2xl text-transparent bg-clip-text bg-gradient-to-r from-brand-yellow to-brand-orange">
                CALL OF CUSTOMER
              </h4>
              <p className="font-mono text-[9px] text-slate-400 uppercase tracking-wider mb-3">
                CERTIFIED CX CUSTOMER ACQUIESCENCE REPORT
              </p>

              <div className="text-slate-100 font-extrabold text-sm my-1">
                Operator Call Sign: <span className="text-brand-pink">{currentPlayer.name}</span>
              </div>
              <div className="text-slate-100 font-extrabold text-sm my-1">
                Customer Rage Faced: <span className="text-brand-yellow">{complaint.difficulty.toUpperCase()}</span>
              </div>

              {/* Scoring Ring */}
              <div className="w-22 h-22 rounded-full border-3 border-dashed border-brand-pink mx-auto flex flex-col items-center justify-center my-4">
                <span className="font-display font-black text-white text-3xl">{evaluation.score}%</span>
                <span className="font-mono text-[7px] text-slate-400 uppercase tracking-wider">SAVED RATING</span>
              </div>

              <div className="font-mono text-[10px] text-brand-green font-black uppercase mt-1">
                🎖️ {evaluation.judgeBadge.toUpperCase()}
              </div>

              <div className="text-[10px] text-slate-500 font-mono mt-4">
                CallOfCustomer.app • {new Date().toLocaleDateString()}
              </div>
            </div>

            {/* Sharing Toggles */}
            <div className="flex flex-col gap-2.5 mt-4">
              <button
                onClick={handleCopyShare}
                className="w-full h-11 bg-brand-yellow text-slate-950 rounded-xl font-display font-extrabold text-xs active:scale-95 transition-transform flex items-center justify-center gap-1.5 cursor-pointer shadow"
              >
                {copied ? <Check className="w-4 h-4" /> : <Clipboard className="w-4 h-4" />}
                {copied ? '✓ COPIED BADGE CODE!' : 'COPY EMBED CODE TO CLIPBOARD'}
              </button>
              
              <button
                onClick={() => setShowShareModal(false)}
                className="w-full h-10 bg-slate-800 text-slate-400 hover:text-white rounded-xl font-display font-bold text-xs active:scale-95 transition-transform cursor-pointer"
              >
                CLOSE
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
