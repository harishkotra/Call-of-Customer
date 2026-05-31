import { Sparkles, Trophy, Home, RotateCcw } from 'lucide-react';
import Confetti from './Confetti.tsx';
import { GameRoom, Player } from '../types.ts';

interface PodiumViewProps {
  room: GameRoom;
  currentPlayer: Player;
  onRestartRoom: () => void;
  onExit: () => void;
}

export default function PodiumView({ room, currentPlayer, onRestartRoom, onExit }: PodiumViewProps) {
  const isHost = room.hostId === currentPlayer.id;

  // Sort players by final descending score
  const sortedPlayers = Object.values(room.players).sort((a, b) => b.score - a.score);

  // Identify top spots
  const gold = sortedPlayers[0];
  const silver = sortedPlayers[1];
  const bronze = sortedPlayers[2];

  return (
    <div className="flex flex-col items-center justify-between min-h-[82vh] py-3 w-full max-w-md mx-auto relative px-2 animate-fadeIn mb-8">
      
      {/* Permanent visual celebration confetti */}
      <Confetti active={true} />

      {/* Title */}
      <div className="w-full text-center">
        <div className="inline-flex items-center gap-1.5 bg-brand-purple/20 border border-brand-purple/40 px-3.5 py-1.5 rounded-full mb-2">
          <Trophy className="w-4 h-4 text-brand-yellow fill-current animate-pulse" />
          <span className="font-mono text-[9px] font-black uppercase text-slate-350 tracking-widest">
            GRAND CX FINALE
          </span>
        </div>
        <h2 className="font-display font-black text-3xl tracking-tight text-white uppercase leading-8">
          CUSTOMER SERVICE Champion🏆
        </h2>
      </div>

      {/* PODIUM VISUAL INTERFACE */}
      <div className="w-full flex items-end justify-center h-48 my-6 relative px-1">
        
        {/* 2nd Place: Silver (Left Side) */}
        {silver ? (
          <div className="flex flex-col items-center w-24">
            <div className="text-3xl mb-1">{silver.avatarEmoji}</div>
            <div className="text-[10px] font-display font-black text-slate-300 truncate w-full text-center uppercase tracking-wide">
              {silver.name}
            </div>
            <div className="text-[10px] font-mono text-brand-pink font-extrabold mb-1">
              {silver.score} pts
            </div>
            
            {/* 2nd Step Block */}
            <div className="w-full h-18 bg-[#334155] border-3 border-black text-slate-200 shadow-[0_4px_0_0_#1e293b] rounded-t-2xl flex items-center justify-center font-display font-black text-sm italic">
              🥈 2ND
            </div>
          </div>
        ) : (
          <div className="w-24 h-5" /> // Spacer
        )}

        {/* 1st Place: Gold (Middle Center) */}
        {gold ? (
          <div className="flex flex-col items-center w-28 -mx-1 z-10 scale-[1.08]">
            {/* Crown element over gold */}
            <span className="text-xl -mb-1 text-yellow-400 animate-bounce">👑</span>
            <div className="text-4xl mb-1">{gold.avatarEmoji}</div>
            <div className="text-xs font-display font-black text-yellow-300 truncate w-full text-center uppercase tracking-wider">
              {gold.name}
            </div>
            <div className="text-[10px] font-mono text-yellow-400 font-black mb-1.5">
              {gold.score} pts
            </div>
            
            {/* 1st Step Block */}
            <div className="w-full h-24 bg-gradient-to-tr from-yellow-400 to-orange-500 border-3 border-black text-slate-950 shadow-[0_6px_0_0_#ca8a04] rounded-t-2xl flex flex-col items-center justify-center font-display font-black text-base italic relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent to-white/20 animate-pulse" />
              🥇 1ST
            </div>
          </div>
        ) : (
          <div className="w-28 h-5" />
        )}

        {/* 3rd Place: Bronze (Right Side) */}
        {bronze ? (
          <div className="flex flex-col items-center w-24">
            <div className="text-3xl mb-1">{bronze.avatarEmoji}</div>
            <div className="text-[10px] font-display font-black text-slate-400 truncate w-full text-center uppercase tracking-wide">
              {bronze.name}
            </div>
            <div className="text-[10px] font-mono text-slate-500 font-bold mb-1">
              {bronze.score} pts
            </div>
            
            {/* 3rd Step Block */}
            <div className="w-full h-14 bg-[#1e293b] border-2 border-black text-amber-750 shadow-[0_4px_0_0_rgba(0,0,0,0.5)] rounded-t-2xl flex items-center justify-center font-display font-black text-xs italic">
              🥉 3RD
            </div>
          </div>
        ) : (
          <div className="w-24 h-5" />
        )}

      </div>

      {/* Climax Winning Moment Sarcastic Quote */}
      <div className="w-full sleek-panel border-b-8 border-black/30 p-5 shadow-xl text-center mb-6">
        <h3 className="font-display font-black text-base text-brand-yellow flex items-center justify-center gap-1.5 uppercase tracking-wide">
          <Sparkles className="w-4 h-4 fill-current text-brand-yellow animate-pulse" />
          AI DISPATCH VERDICT
        </h3>
        <p className="font-sans text-sm font-semibold text-slate-100 italic leading-relaxed mt-2 px-1">
          "Congratulations. You prevented a customer from becoming a Reddit post." 🎉🦁
        </p>
      </div>

      {/* Extended Leaderboard Standings */}
      {sortedPlayers.length > 3 && (
        <div className="w-full sleek-panel border-b-8 border-black/30 p-4 mb-6">
          <h4 className="font-mono text-[9px] text-slate-400 font-extrabold uppercase tracking-widest block mb-1.5 px-1 font-bold">
            ALL DISPATCH OPERATOR SCORES
          </h4>
          <div className="flex flex-col gap-2">
            {sortedPlayers.slice(3).map((p, idx) => (
              <div key={p.id} className="flex justify-between items-center bg-slate-900 border-2 border-slate-800 rounded-xl p-2.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-slate-500">#{idx + 4}</span>
                  <span className="text-sm">{p.avatarEmoji}</span>
                  <span className="font-display font-black text-xs text-slate-200 uppercase tracking-wide">{p.name}</span>
                </div>
                <span className="font-mono text-xs font-black text-yellow-400">{p.score} pts</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Control Navigation */}
      <div className="flex flex-col gap-2.5 w-full">
        {isHost ? (
          <button
            onClick={onRestartRoom}
            className="w-full h-16 chunky-btn-yellow text-slate-950 font-display font-black text-xs tracking-widest uppercase rounded-2xl flex items-center justify-center gap-1.5 cursor-pointer shadow-lg"
          >
            <RotateCcw className="w-4 h-4 text-slate-950" />
            PLAY ANOTHER ROUND WITH PLAYERS
          </button>
        ) : (
          <div className="bg-black/40 border-2 border-slate-755 p-4.5 rounded-2xl font-mono text-xs text-slate-400 uppercase tracking-widest text-center animate-pulse leading-6">
            ⌛ WAITING FOR DISPATCH HOST TO INITIATE REPLAY TO LOBBY...
          </div>
        )}

        <button
          onClick={onExit}
          className="w-full h-16 chunky-btn-slate text-sm font-display font-black uppercase rounded-2xl text-white cursor-pointer shadow"
        >
          <Home className="w-4 h-4 text-white" />
          LEAVE ROOM TO MAIN LANDING
        </button>
      </div>

    </div>
  );
}
