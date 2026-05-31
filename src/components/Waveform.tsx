import { useEffect, useState } from 'react';

interface WaveformProps {
  isRecording: boolean;
}

export default function Waveform({ isRecording }: WaveformProps) {
  const [heights, setHeights] = useState<number[]>([20, 15, 30, 25, 45, 15, 35, 50, 25, 40, 20]);

  useEffect(() => {
    if (!isRecording) {
      setHeights([10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10]);
      return;
    }

    const interval = setInterval(() => {
      setHeights(prev =>
        prev.map(() => Math.floor(Math.random() * 55) + 12)
      );
    }, 110);

    return () => clearInterval(interval);
  }, [isRecording]);

  return (
    <div className="flex items-center justify-center gap-1.5 h-24 my-3 px-4">
      {heights.map((h, i) => (
        <div
          key={i}
          className={`w-2.5 rounded-full transition-all duration-150 ${
            isRecording 
              ? 'bg-gradient-to-t from-brand-pink to-brand-orange shadow-[0_0_12px_rgba(236,72,153,0.5)]' 
              : 'bg-slate-700'
          }`}
          style={{ height: `${h}px` }}
        />
      ))}
    </div>
  );
}
