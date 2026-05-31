/**
 * Call of Customer - Synthesized Sound Effects Engine
 * Built using native Web Audio API to ensure zero-dependency, zero-network,
 * and high-fidelity retro audio feedback.
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

/**
 * Play a high-fidelity synthetic sound effect
 */
export function playSound(type: 'click' | 'success' | 'alert' | 'tick' | 'scoreReveal') {
  // Check if global sound is muted
  try {
    const isMuted = localStorage.getItem('call_of_customer_mute') === 'true';
    if (isMuted) return;
  } catch (e) {
    // Treat as unmuted if storage is blocked
  }

  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;

    switch (type) {
      case 'click': {
        // Soft analog mechanical click sound
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(150, now + 0.08);

        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

        osc.start(now);
        osc.stop(now + 0.08);
        break;
      }

      case 'success': {
        // Multi-tone golden-state ascending arpeggio for high scores
        const tones = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        tones.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.type = 'triangle';
          osc.frequency.value = freq;

          const start = now + idx * 0.09;
          const duration = 0.25;

          gain.gain.setValueAtTime(0, now);
          gain.gain.setValueAtTime(0.12, start);
          gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

          osc.start(start);
          osc.stop(start + duration + 0.05);
        });
        break;
      }

      case 'alert': {
        // High-salience CX failure horn
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();

        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);

        osc1.type = 'sawtooth';
        osc2.type = 'triangle';

        osc1.frequency.setValueAtTime(150, now);
        osc1.frequency.linearRampToValueAtTime(100, now + 0.45);

        osc2.frequency.setValueAtTime(153, now);
        osc2.frequency.linearRampToValueAtTime(101, now + 0.45);

        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.45);
        osc2.stop(now + 0.45);
        break;
      }

      case 'tick': {
        // High-stress woodblock second tick for warning
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(1200, now);

        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

        osc.start(now);
        osc.stop(now + 0.05);
        break;
      }

      case 'scoreReveal': {
        // Exciting retro point count roll-up swell
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.type = 'sine';
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(900, now + 0.6);

        gain.gain.setValueAtTime(0.01, now);
        gain.gain.linearRampToValueAtTime(0.15, now + 0.25);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.61);

        osc.start(now);
        osc.stop(now + 0.65);
        break;
      }
    }
  } catch (err) {
    console.warn('AudioContext could not run or is suspended by iframe: ', err);
  }
}

/**
 * Mobile Devices Haptic Vibe triggers
 */
export function triggerHaptic(pattern: number | number[]) {
  try {
    const isHapticOff = localStorage.getItem('call_of_customer_haptic') === 'false';
    if (isHapticOff) return;
  } catch (e) {
    // defaults to enabled
  }

  if (typeof navigator !== 'undefined' && navigator.vibrate) {
    try {
      navigator.vibrate(pattern);
    } catch (err) {
      console.warn('Navigator haptics bypassed: iframe might suppress API outside focus state context.', err);
    }
  }
}
