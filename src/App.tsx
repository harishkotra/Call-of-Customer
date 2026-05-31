/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Headphones, ShieldAlert, WifiOff, Volume2, VolumeX } from 'lucide-react';
import LandingView from './components/LandingView.tsx';
import LobbyView from './components/LobbyView.tsx';
import RevealView from './components/RevealView.tsx';
import RecordingView from './components/RecordingView.tsx';
import ResultsView from './components/ResultsView.tsx';
import PodiumView from './components/PodiumView.tsx';
import { GameRoom, Player, Complaint, Difficulty, Category } from './types.ts';

export default function App() {
  const [view, setView] = useState<'landing' | 'lobby' | 'reveal' | 'recording' | 'results' | 'podium'>('landing');
  const [roomId, setRoomId] = useState('');
  const [currentPlayer, setCurrentPlayer] = useState<Player | null>(null);
  const [room, setRoom] = useState<GameRoom | null>(null);
  const [soloComplaint, setSoloComplaint] = useState<Complaint | null>(null);
  const [networkError, setNetworkError] = useState<string | null>(null);

  const [muted, setMuted] = useState(() => {
    try {
      return localStorage.getItem('call_of_customer_mute') === 'true';
    } catch (_) {
      return false;
    }
  });

  // Track storage updates if modified by nested child components
  useEffect(() => {
    const handleStorageChange = () => {
      try {
        setMuted(localStorage.getItem('call_of_customer_mute') === 'true');
      } catch (_) {}
    };
    window.addEventListener('storage', handleStorageChange);
    // Periodically sync configuration parameters safely
    const interval = setInterval(handleStorageChange, 1000);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, []);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    try {
      localStorage.setItem('call_of_customer_mute', String(next));
    } catch (_) {}
  };

  // Global click & interaction feedback capture
  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target) return;
      
      if (
        target.closest('button') || 
        target.closest('a') || 
        target.getAttribute('role') === 'button' ||
        target.classList.contains('cursor-pointer') ||
        target.closest('.cursor-pointer')
      ) {
        import('./utils/audio.ts').then(({ playSound, triggerHaptic }) => {
          playSound('click');
          triggerHaptic(15);
        });
      }
    };

    window.addEventListener('click', handleGlobalClick, { capture: true });
    return () => window.removeEventListener('click', handleGlobalClick, { capture: true });
  }, []);

  // REAL-TIME ROOM POLLING SYNC
  useEffect(() => {
    if (!room || !currentPlayer) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/rooms/${room.id}`);
        if (!res.ok) {
          throw new Error('Sync failed');
        }
        const updatedRoom: GameRoom = await res.json();
        
        // Update states
        setRoom(updatedRoom);
        
        // Sync current player data (e.g. state modifications, scores)
        if (updatedRoom.players[currentPlayer.id]) {
          setCurrentPlayer(updatedRoom.players[currentPlayer.id]);
        }

        // Auto-Shift Views for guests in sync with host status triggers
        if (updatedRoom.status === 'lobby' && view !== 'lobby') {
          setView('lobby');
        } else if (updatedRoom.status === 'reveal' && view !== 'reveal') {
          setView('reveal');
        } else if (updatedRoom.status === 'recording' && view !== 'recording') {
          // If already submitted this round, jump directly to results loading rather than writing again
          const hasSubmitted = updatedRoom.responses[currentPlayer.id]?.submitted;
          if (hasSubmitted) {
            setView('results');
          } else {
            setView('recording');
          }
        } else if (updatedRoom.status === 'results' && view !== 'results') {
          setView('results');
        } else if (updatedRoom.status === 'podium' && view !== 'podium') {
          setView('podium');
        }

      } catch (err) {
        console.warn('Network sync warning: ', err);
      }
    }, 1500);

    return () => clearInterval(interval);
  }, [room, currentPlayer, view]);

  // ---------------- OPERATIONS AND API BOUNDARIES ----------------

  // Solo Mode: Launch Challenge
  const handleStartSolo = async (name: string, avatarEmoji: string, difficulty: Difficulty, category: Category) => {
    setNetworkError(null);
    const selfPlayer: Player = {
      id: 'p_solo_' + Math.random().toString(36).substring(3, 8),
      name,
      avatarEmoji,
      score: 0,
      ready: true,
      isHost: true,
    };
    setCurrentPlayer(selfPlayer);
    setRoom(null); // Clear room context

    try {
      const res = await fetch('/api/generate-complaint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category, difficulty }),
      });
      if (!res.ok) throw new Error('Failed to reach AI dispatch');
      const data: Complaint = await res.json();
      setSoloComplaint(data);
      setView('reveal');
    } catch (err) {
      setNetworkError('Gemini API is calibrating! Please check your console.');
      console.error(err);
    }
  };

  // Multiplayer: Create Battle Room
  const handleStartMultiplayer = async (name: string, avatarEmoji: string) => {
    setNetworkError(null);
    try {
      const res = await fetch('/api/rooms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hostName: name, hostAvatarEmoji: avatarEmoji }),
      });
      if (!res.ok) throw new Error('Lobby dispatch failed');
      const data = await res.json();
      
      setCurrentPlayer(data.player);
      setRoom(data.room);
      setRoomId(data.roomId);
      setView('lobby');
    } catch (err) {
      setNetworkError('Communication dispatch failed. Retry again.');
      console.error(err);
    }
  };

  // Multiplayer: Join Existing Room
  const handleJoinRoom = async (name: string, avatarEmoji: string, joinCode: string) => {
    setNetworkError(null);
    try {
      const res = await fetch('/api/rooms/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ roomId: joinCode, playerName: name, playerAvatarEmoji: avatarEmoji }),
      });
      if (!res.ok) {
        const payload = await res.json();
        throw new Error(payload.error || 'Failed to join');
      }
      const data = await res.json();
      
      setCurrentPlayer(data.player);
      setRoom(data.room);
      setRoomId(joinCode);
      setView('lobby');
    } catch (err: any) {
      setNetworkError(err.message || 'Lobby not found. Double check join code.');
      console.error(err);
    }
  };

  // Lobby: Toggle ready state (guest only)
  const handleToggleReady = async (ready: boolean) => {
    if (!room || !currentPlayer) return;
    try {
      const res = await fetch(`/api/rooms/${room.id}/ready`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: currentPlayer.id, ready }),
      });
      if (res.ok) {
        const updated = await res.json();
        setRoom(updated);
        setCurrentPlayer(prev => prev ? { ...prev, ready } : null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Lobby: Host Starts Multiplayer Game
  const handleHostStartGame = async () => {
    if (!room) return;
    try {
      const res = await fetch(`/api/rooms/${room.id}/start`, { method: 'POST' });
      if (res.ok) {
        const updated = await res.json();
        setRoom(updated);
        setView('reveal');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Lobby: One-Click Multiplayer Judge Demo Spawn (Saves Judges 30s)
  const handleTriggerDemoMode = async () => {
    if (!room) return;
    try {
      const res = await fetch(`/api/rooms/${room.id}/trigger-demo-players`, { method: 'POST' });
      if (res.ok) {
        const updated = await res.json();
        setRoom(updated);
        // Force starts round immediately for epic visual trigger
        await handleHostStartGame();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Reveal countdown triggers transition to speaking phase
  const handleCountdownComplete = async () => {
    if (room) {
      // For room, only host changes server state, guest waits for sync
      if (currentPlayer?.isHost) {
        try {
          await fetch(`/api/rooms/${room.id}/recording`, { method: 'POST' });
          setView('recording');
        } catch (err) {
          console.error(err);
        }
      }
    } else {
      setView('recording');
    }
  };

  // Recording Submission Evaluation Trigger
  const handleResponseSubmit = async (transcriptText: string, powerupId: string) => {
    if (!currentPlayer) return;
    setView('results'); // show results loader right away

    if (room) {
      try {
        await fetch(`/api/rooms/${room.id}/submit-response`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            playerId: currentPlayer.id, 
            transcript: transcriptText, 
            powerup: powerupId 
          }),
        });
      } catch (err) {
        console.error(err);
      }
    } else if (soloComplaint) {
      // Solo Mode Client evaluation loop
      try {
        const res = await fetch('/api/evaluate-response', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            complaint: soloComplaint,
            transcript: transcriptText,
            powerup: powerupId,
          }),
        });
        if (res.ok) {
          const scoreResult = await res.json();
          setCurrentPlayer(prev => prev ? { ...prev, lastScoreBreakdown: scoreResult } : null);
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Results: Go to Next Round
  const handleHostNextRound = async () => {
    if (!room) return;
    try {
      const res = await fetch(`/api/rooms/${room.id}/next-round`, { method: 'POST' });
      if (res.ok) {
        const updated = await res.json();
        setRoom(updated);
        if (updated.status === 'reveal') {
          setView('reveal');
        } else {
          setView('podium');
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Results: Restart Solo
  const handlePlayAgainSolo = () => {
    if (currentPlayer) {
      handleStartSolo(currentPlayer.name, currentPlayer.avatarEmoji, 'medium', 'Ecommerce');
    }
  };

  // Reset Multiplayer Room
  const handleRestartRoom = async () => {
    if (!room) return;
    try {
      const res = await fetch(`/api/rooms/${room.id}/reset`, { method: 'POST' });
      if (res.ok) {
        const updated = await res.json();
        setRoom(updated);
        setView('lobby');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleExit = () => {
    setView('landing');
    setCurrentPlayer(null);
    setRoom(null);
    setSoloComplaint(null);
  };

  // Read active target complaint
  const activeComplaint = room ? room.complaint : soloComplaint;

  return (
    <div className="min-h-screen bg-[#0F172A] text-white flex flex-col justify-between py-2 px-4 md:px-8 font-sans antialiased">
      
      {/* Navigation Header */}
      <header className="w-full max-w-md mx-auto flex items-center justify-between bg-[#1E293B] border-b-4 border-black/20 rounded-2xl px-4 py-3 mt-2 shadow-lg">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center shadow-[0_4px_0_0_#ca8a04]">
            <span className="text-xl">🏆</span>
          </div>
          <div>
            <span className="font-display font-black text-sm tracking-tight uppercase italic text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-white select-none">
              Call of Customer
            </span>
            <div className="font-mono text-[8px] text-brand-orange uppercase leading-none tracking-widest font-extrabold block">
              REAL-TIME VOICE CX TRAINER
            </div>
          </div>
        </div>

        {/* Dynamic game info indicators & settings triggers */}
        <div className="flex items-center gap-2">
          {/* Audio toggle in Header */}
          <button
            id="btn-header-mute"
            onClick={toggleMute}
            className={`w-8 h-8 rounded-full flex items-center justify-center border transition-all cursor-pointer ${
              muted 
                ? 'bg-rose-500/15 border-rose-500/30 text-rose-400 hover:bg-rose-500/30' 
                : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/30'
            }`}
            title={muted ? "Unmute Retro Sounds" : "Mute Retro Sounds"}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <div className="flex items-center gap-1.5 bg-black/40 border border-white/10 px-3 py-1.5 rounded-full">
            <Headphones className="w-3.5 h-3.5 text-pink-500 fill-current animate-pulse" />
            <span className="font-mono text-[9.5px] uppercase font-black text-slate-200">
              {room ? `${room.id} (${room.currentRound}/${room.totalRounds})` : 'SOLO'}
            </span>
          </div>
        </div>
      </header>

      {/* Network notifications */}
      {networkError && (
        <div className="max-w-md mx-auto w-full bg-rose-950/40 border-2 border-rose-800 rounded-2xl p-3.5 my-2 flex items-start gap-2 animate-fadeIn">
          <ShieldAlert className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
          <div>
            <h5 className="text-xs font-bold text-rose-400 font-mono uppercase tracking-wider">ERROR</h5>
            <p className="text-xs text-rose-300 font-medium leading-relaxed mt-0.5">{networkError}</p>
          </div>
        </div>
      )}

      {/* RENDER DYNAMIC SCENARIO VIEWS */}
      <main className="flex-1 flex flex-col items-center justify-center py-2">
        
        {view === 'landing' && (
          <LandingView
            onStartSolo={handleStartSolo}
            onStartMultiplayer={handleStartMultiplayer}
            onJoinRoom={handleJoinRoom}
          />
        )}

        {view === 'lobby' && room && currentPlayer && (
          <LobbyView
            room={room}
            currentPlayer={currentPlayer}
            onToggleReady={handleToggleReady}
            onStartGame={handleHostStartGame}
            onExitRoom={handleExit}
            onTriggerDemoMode={handleTriggerDemoMode}
          />
        )}

        {view === 'reveal' && activeComplaint && (
          <RevealView
            complaint={activeComplaint}
            onCountdownComplete={handleCountdownComplete}
          />
        )}

        {view === 'recording' && activeComplaint && currentPlayer && (
          <RecordingView
            complaint={activeComplaint}
            currentPlayer={currentPlayer}
            onSubmit={handleResponseSubmit}
            roomDuration={room ? room.roundDuration : 45}
          />
        )}

        {view === 'results' && activeComplaint && currentPlayer && (
          <ResultsView
            complaint={activeComplaint}
            currentPlayer={currentPlayer}
            room={room}
            onNextRound={handleHostNextRound}
            onExit={handleExit}
            onPlayAgainSolo={handlePlayAgainSolo}
          />
        )}

        {view === 'podium' && room && currentPlayer && (
          <PodiumView
            room={room}
            currentPlayer={currentPlayer}
            onRestartRoom={handleRestartRoom}
            onExit={handleExit}
          />
        )}

      </main>

    </div>
  );
}
