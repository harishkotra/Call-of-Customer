import { useEffect, useState } from 'react';
import { Users, Copy, Sparkles, LogOut, CheckCircle2, XCircle } from 'lucide-react';
import { GameRoom, Player } from '../types.ts';

interface LobbyViewProps {
  room: GameRoom;
  currentPlayer: Player;
  onToggleReady: (ready: boolean) => void;
  onStartGame: () => void;
  onExitRoom: () => void;
  onTriggerDemoMode: () => void;
}

export default function LobbyView({
  room,
  currentPlayer,
  onToggleReady,
  onStartGame,
  onExitRoom,
  onTriggerDemoMode,
}: LobbyViewProps) {
  const [copied, setCopied] = useState(false);
  const [isDemoTriggered, setIsDemoTriggered] = useState(false);

  // Copy join code
  const copyRoomCode = () => {
    navigator.clipboard.writeText(room.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const playersList = Object.values(room.players);
  const totalPlayers = playersList.length;
  const readyPlayers = playersList.filter(p => p.ready).length;
  const isHost = currentPlayer.isHost;

  return (
    <div className="flex flex-col items-center justify-between min-h-[80vh] py-4 w-full max-w-md mx-auto relative animate-fadeIn">
      
      {/* Lobby Header */}
      <div className="w-full text-center">
        <div className="flex items-center justify-between w-full mb-4 px-1">
          <button 
            onClick={onExitRoom}
            className="p-2 rounded-xl bg-slate-800 text-slate-350 hover:text-white hover:bg-slate-700 active:scale-90 transition-transform cursor-pointer flex items-center justify-center"
            title="Leave Lobby"
          >
            <LogOut className="w-4 h-4 scale-x-[-1]" />
          </button>
          
          <div className="font-display font-black text-slate-300 text-sm tracking-wide">
            MULTIPLAYER LOBBY
          </div>

          <div className="w-8" /> {/* Balance spacer */}
        </div>

        {/* Room Code Display */}
        <div className="sleek-panel border-b-8 border-black/30 p-5 shadow-xl mb-5">
          <div className="text-[10px] font-mono text-slate-400 block uppercase mb-1.5 font-bold">
            Share this invite code with competitors:
          </div>
          <div className="flex items-center justify-center gap-3">
            <span className="font-display font-black text-4xl tracking-widest text-brand-yellow select-all drop-shadow-md">
              {room.id}
            </span>
            <button
              onClick={copyRoomCode}
              className={`p-2.5 rounded-xl transition-all cursor-pointer ${
                copied 
                  ? 'bg-brand-green text-slate-950 scale-105 shadow' 
                  : 'bg-slate-700 hover:bg-slate-600 text-white active:scale-95'
              }`}
            >
              <Copy className="w-4 h-4" />
            </button>
          </div>
          {copied && (
            <div className="text-brand-green font-mono text-[10px] uppercase mt-2.5 animate-pulse font-bold">
              ✓ Invite code copied to clipboard!
            </div>
          )}
        </div>
      </div>
 
      {/* Players List */}
      <div className="w-full flex-1 mb-6">
        <div className="flex items-center justify-between mb-3 px-1">
          <h4 className="font-display font-extrabold text-sm text-slate-350 flex items-center gap-1.5 uppercase tracking-wide">
            <Users className="w-4 h-4 text-brand-pink" />
            Operators Arena ({totalPlayers})
          </h4>
          <span className="font-mono text-xs text-slate-400 bg-slate-900 border border-slate-800 px-2.5 py-0.5 rounded-lg font-bold">
            {readyPlayers}/{totalPlayers} Ready
          </span>
        </div>
 
        <div className="grid grid-cols-1 gap-2.5 max-h-[42vh] overflow-y-auto pr-1">
          {playersList.map((player) => {
            const isMe = player.id === currentPlayer.id;
            return (
              <div
                key={player.id}
                className={`flex items-center justify-between p-3 rounded-2xl border-2 transition-all ${
                  isMe 
                    ? 'bg-slate-900 border-brand-yellow/80' 
                    : 'bg-black/20 border-slate-750'
                }`}
              >
                <div className="flex items-center gap-3">
                  {/* Visual character Avatar */}
                  <div className="w-11 h-11 rounded-xl bg-slate-800 border-2 border-slate-700 flex items-center justify-center text-2xl relative shadow-md">
                    {player.avatarEmoji}
                    {player.isHost && (
                      <span className="absolute -top-1.5 -right-1.5 text-[10px]" title="Host">
                        👑
                      </span>
                    )}
                  </div>
                  <div>
                    <h5 className="font-display font-extrabold text-[#f8fafc] text-sm flex items-center gap-1.5">
                      {player.name}
                      {isMe && (
                        <span className="font-mono text-[9px] bg-brand-yellow text-slate-950 px-1 py-0.2 rounded font-black uppercase">
                          YOU
                        </span>
                      )}
                    </h5>
                    <p className="font-mono text-[9px] text-slate-400 font-bold">
                      {player.isHost ? 'Chief Call Dispatcher' : 'Service Operator Agent'}
                    </p>
                  </div>
                </div>
 
                {/* Readiness status */}
                <div>
                  {player.ready ? (
                    <div className="flex items-center gap-1 bg-green-500/10 border border-green-500/30 text-green-400 rounded-lg py-1 px-2.5 font-mono text-[10px] font-bold uppercase ready-pulse">
                      <CheckCircle2 className="w-3.5 h-3.5 animate-bounce" />
                      READY
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 bg-slate-800 border border-slate-700 text-slate-400 rounded-lg py-1 px-2.5 font-mono text-[10px] uppercase font-bold">
                      <XCircle className="w-3.5 h-3.5" />
                      WAITING
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
 
      {/* Control Buttons */}
      <div className="w-full flex flex-col gap-3">
        
        {/* Guest ready toggle */}
        {!isHost && (
          <button
            onClick={() => onToggleReady(!currentPlayer.ready)}
            className={`w-full py-4 rounded-2xl font-display font-black text-sm tracking-widest uppercase cursor-pointer shadow-lg hover:brightness-110 ${
              currentPlayer.ready
                ? 'chunky-btn-red text-white'
                : 'chunky-btn-green text-slate-950 bg-brand-green'
            }`}
          >
            {currentPlayer.ready ? '❌ UNREADY ME' : 'Ready to Answer! 🗣️'}
          </button>
        )}
 
        {/* Host action layout */}
        {isHost && (
          <div className="flex flex-col gap-3 w-full">
            
            {/* Special Call: TRIGGER JUDGE DEMO MODE */}
            <button
              onClick={() => {
                onTriggerDemoMode();
                setIsDemoTriggered(true);
              }}
              disabled={isDemoTriggered}
              className="w-full py-3.5 rounded-2xl bg-indigo-600 border-b-8 border-indigo-900 active:translate-y-1 active:border-b-4 transition-all hover:brightness-110 text-white font-mono text-xs font-black tracking-widest cursor-pointer shadow-lg disabled:opacity-50 flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-4 h-4 fill-current animate-pulse text-brand-yellow" />
              ONE-CLICK JUDGE DEMO MODE 🤖✨
            </button>
 
            {/* Launch round button */}
            <button
              onClick={onStartGame}
              disabled={totalPlayers < 1}
              className="w-full py-4 rounded-2xl chunky-btn-yellow text-slate-950 font-display font-black text-base tracking-widest hover:brightness-110 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2 shadow-lg"
            >
              🚀 START OLYMPIC ROUND
            </button>
            
            <p className="font-mono text-[9px] text-slate-500 text-center uppercase tracking-normal">
              * DEMO MODE POPULATES MOCK OPERATORS & RESPONSES TO PREVIEW LEADERBOARDS INSTANTLY
            </p>
          </div>
        )}

      </div>

    </div>
  );
}
