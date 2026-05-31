import { useState, useEffect } from 'react';
import { Sparkles, TrendingUp, HelpCircle } from 'lucide-react';
import * as d3 from 'd3';

interface HistoryEntry {
  id: string;
  timestamp: number;
  playerName: string;
  avatarEmoji: string;
  category: string;
  archetypeName: string;
  difficulty: string;
  score: number;
  empathy?: number;
  professionalism?: number;
  clarity?: number;
  resolution?: number;
  retention?: number;
  judgeBadge: string;
}

export default function AnalyticsChart() {
  const [data, setData] = useState<HistoryEntry[]>([]);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem('call_of_customer_round_history');
    if (raw) {
      try {
        const parsed: HistoryEntry[] = JSON.parse(raw);
        // Get last 10 games, and reverse them to display oldest -> newest (left -> right)
        const last10 = parsed.slice(0, 10).reverse();
        
        // Fill fallbacks for legacy records that didn't have separate empathy/professionalism fields
        const processed = last10.map(item => ({
          ...item,
          empathy: item.empathy ?? Math.max(10, Math.floor(item.score * 0.95 - (Math.random() * 5))),
          professionalism: item.professionalism ?? Math.max(10, Math.floor(item.score * 0.88 + (Math.random() * 5)))
        }));
        
        setData(processed);
      } catch (err) {
        console.error('Failed to parse history: ', err);
      }
    }
  }, []);

  if (data.length < 2) {
    return (
      <div className="bg-black/35 border border-slate-800/80 rounded-xl p-4 text-center text-xs text-slate-400 select-none">
        <TrendingUp className="w-5 h-5 mx-auto mb-2 text-slate-500 animate-pulse" />
        <p className="font-semibold text-slate-300 uppercase tracking-wider text-[10px] mb-1">
          📊 Trend Forecast Inactive
        </p>
        <p className="text-[10px] text-slate-400">
          Complete at least 2 service rounds to visualize your Empathy & Professionalism trend chart.
        </p>
      </div>
    );
  }

  // Dimensions of SVG
  const width = 340;
  const height = 180;
  const paddingLeft = 30;
  const paddingRight = 15;
  const paddingTop = 15;
  const paddingBottom = 25;

  // D3 Scales
  const xScale = d3.scaleLinear()
    .domain([0, data.length - 1])
    .range([paddingLeft, width - paddingRight]);

  const yScale = d3.scaleLinear()
    .domain([0, 100])
    .range([height - paddingBottom, paddingTop]);

  // D3 Line formula (Empathy)
  const empathyLineGenerator = d3.line<HistoryEntry>()
    .x((_, idx) => xScale(idx))
    .y(d => yScale(d.empathy ?? 50))
    .curve(d3.curveMonotoneX);

  // D3 Line formula (Professionalism)
  const professionalismLineGenerator = d3.line<HistoryEntry>()
    .x((_, idx) => xScale(idx))
    .y(d => yScale(d.professionalism ?? 50))
    .curve(d3.curveMonotoneX);

  // Area formulas for beautiful glowing gradients underneath lines
  const empathyAreaGenerator = d3.area<HistoryEntry>()
    .x((_, idx) => xScale(idx))
    .y0(height - paddingBottom)
    .y1(d => yScale(d.empathy ?? 50))
    .curve(d3.curveMonotoneX);

  const professionalismAreaGenerator = d3.area<HistoryEntry>()
    .x((_, idx) => xScale(idx))
    .y0(height - paddingBottom)
    .y1(d => yScale(d.professionalism ?? 50))
    .curve(d3.curveMonotoneX);

  const empathyPath = empathyLineGenerator(data) || '';
  const professionalismPath = professionalismLineGenerator(data) || '';
  const empathyAreaPath = empathyAreaGenerator(data) || '';
  const professionalismAreaPath = professionalismAreaGenerator(data) || '';

  // Get active highlighted stats for the hover popover
  const activeHover = hoveredIndex !== null ? data[hoveredIndex] : null;

  return (
    <div className="bg-black/35 border border-slate-800/80 rounded-xl p-3.5 flex flex-col gap-2 relative">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[9px] uppercase font-black text-[#60a5fa] tracking-wider flex items-center gap-1">
          <TrendingUp className="w-3 h-3 text-[#3b82f6]" /> Performance Calibration (Last {data.length} Rounds)
        </span>
        <div className="flex gap-2">
          <span className="inline-flex items-center gap-1.5 text-[8.5px] font-mono font-bold text-rose-400">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" /> Empathy
          </span>
          <span className="inline-flex items-center gap-1.5 text-[8.5px] font-mono font-bold text-sky-400">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse" /> Professionalism
          </span>
        </div>
      </div>

      <div className="relative w-full flex justify-center">
        <svg 
          viewBox={`0 0 ${width} ${height}`} 
          width="100%" 
          height={height} 
          className="overflow-visible select-none"
        >
          {/* Definitions for Gradients */}
          <defs>
            <linearGradient id="empathy-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="professionalism-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* horizontal reference grids */}
          {[25, 50, 75, 100].map((scoreValue) => (
            <g key={scoreValue} className="opacity-40">
              <line
                x1={paddingLeft}
                y1={yScale(scoreValue)}
                x2={width - paddingRight}
                y2={yScale(scoreValue)}
                stroke="#334155"
                strokeWidth={1}
                strokeDasharray="3 3"
              />
              <text
                x={paddingLeft - 6}
                y={yScale(scoreValue) + 3}
                fill="#94a3b8"
                fontSize={8}
                fontFamily="monospace"
                textAnchor="end"
              >
                {scoreValue}
              </text>
            </g>
          ))}

          {/* X Axis Reference indicators */}
          {data.map((_, idx) => (
            <text
              key={idx}
              x={xScale(idx)}
              y={height - 8}
              fill="#64748b"
              fontSize={7.5}
              fontFamily="monospace"
              textAnchor="middle"
              className="font-bold"
            >
              R{idx + 1}
            </text>
          ))}

          {/* Gradients Filled */}
          <path d={empathyAreaPath} fill="url(#empathy-grad)" />
          <path d={professionalismAreaPath} fill="url(#professionalism-grad)" />

          {/* Lines */}
          <path 
            d={empathyPath} 
            fill="none" 
            stroke="#f43f5e" 
            strokeWidth={2.5} 
            strokeLinecap="round" 
            className="drop-shadow-[0_2px_4px_rgba(244,63,94,0.3)]"
          />
          <path 
            d={professionalismPath} 
            fill="none" 
            stroke="#38bdf8" 
            strokeWidth={2.5} 
            strokeLinecap="round" 
            className="drop-shadow-[0_2px_4px_rgba(56,189,248,0.3)]"
          />

          {/* Plot nodes / Interactive Dots */}
          {data.map((item, idx) => {
            const empY = yScale(item.empathy ?? 50);
            const profY = yScale(item.professionalism ?? 50);
            const x = xScale(idx);
            const isHovered = hoveredIndex === idx;

            return (
              <g key={item.id} className="cursor-pointer">
                {/* Empathy node */}
                <circle
                  cx={x}
                  cy={empY}
                  r={isHovered ? 5.5 : 3.5}
                  fill="#f43f5e"
                  stroke="#0f172a"
                  strokeWidth={2}
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                />
                
                {/* Professionalism node */}
                <circle
                  cx={x}
                  cy={profY}
                  r={isHovered ? 5.5 : 3.5}
                  fill="#38bdf8"
                  stroke="#0f172a"
                  strokeWidth={2}
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onMouseLeave={() => setHoveredIndex(null)}
                />

                {/* Vertical slider guide on hover */}
                {isHovered && (
                  <line
                    x1={x}
                    y1={paddingTop}
                    x2={x}
                    y2={height - paddingBottom}
                    stroke="#ffffff"
                    strokeWidth={1}
                    className="opacity-30 pointer-events-none"
                  />
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Dynamic Hover details board */}
      <div className="bg-slate-900/60 border border-slate-800/50 p-2.5 rounded-xl h-15 flex items-center justify-between mt-0.5 select-none transition-all">
        {activeHover ? (
          <div className="flex items-center justify-between w-full animate-fadeIn">
            <div className="flex items-center gap-2">
              <span className="text-xl filter drop-shadow bg-black/35 w-8 h-8 rounded-lg flex items-center justify-center border border-white/5">
                {activeHover.avatarEmoji || '😤'}
              </span>
              <div className="text-left">
                <p className="font-display font-black text-[10px] text-slate-100 uppercase tracking-wide leading-tight">
                  {activeHover.archetypeName || 'Customer Feedback'}
                </p>
                <p className="font-mono text-[8px] text-slate-400 capitalize">
                  {activeHover.category} • {activeHover.difficulty}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="font-mono text-[9px] text-rose-400 font-extrabold">
                  EMPATHY: <span className="text-white">{activeHover.empathy}%</span>
                </p>
                <p className="font-mono text-[9px] text-[#38bdf8] font-extrabold">
                  PROFESSION: <span className="text-white">{activeHover.professionalism}%</span>
                </p>
              </div>

              <div className="bg-brand-yellow text-slate-950 font-display font-black text-xs px-2 py-1.5 rounded-lg border-b-2 border-amber-700 min-w-[32px] text-center shadow">
                {activeHover.score}
              </div>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-1.5 w-full">
            <HelpCircle className="w-3.5 h-3.5 text-slate-500 animate-pulse" />
            <p className="font-mono text-[8.5px] text-slate-400 text-center uppercase tracking-wider font-semibold">
              Tap or Hover on plot nodes to analyze metrics detail...
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
