import React, { useEffect, useState, useRef, useMemo } from 'react';
import { LevelConfig, MandalaSegment, ColorDefinition, LevelTheme } from '../types';
import { generateMandala } from '../services/mandalaEngine';
import { generateLevelTheme } from '../services/geminiService';
import { Palette } from './Palette';

interface GameLevelProps {
  level: LevelConfig;
  onBack: () => void;
  onComplete: () => void;
}

export const GameLevel: React.FC<GameLevelProps> = ({ level, onBack, onComplete }) => {
  const [segments, setSegments] = useState<MandalaSegment[]>([]);
  const [colors, setColors] = useState<ColorDefinition[]>([]);
  const [filledSegments, setFilledSegments] = useState<Record<string, boolean>>({});
  const [selectedColorId, setSelectedColorId] = useState<number | null>(1);
  const [theme, setTheme] = useState<LevelTheme | null>(null);
  const [loading, setLoading] = useState(true);
  const [scale, setScale] = useState(1);
  const [isCompletedAnim, setIsCompletedAnim] = useState(false);
  const [showNumbers, setShowNumbers] = useState(true);

  // Refs for pinch zoom
  const pinchStartRef = useRef<{ dist: number; scale: number } | null>(null);

  // Load level data
  useEffect(() => {
    const load = async () => {
      setLoading(true);
      
      // 1. Generate Geometry
      const geometry = generateMandala(level.id, level.difficulty);
      setSegments(geometry);

      // 2. Theme Generation
      const themeData = await generateLevelTheme(level.id, level.difficulty);
      setTheme(themeData);

      // 3. Map theme colors to IDs 1-9
      const mappedColors: ColorDefinition[] = [];
      for (let i = 1; i <= 9; i++) {
        const themeColor = themeData.colors[(i - 1) % themeData.colors.length];
        mappedColors.push({
          id: i,
          hex: themeColor.hex,
          name: themeColor.name,
          isComplete: false,
          progress: 0
        });
      }

      setColors(mappedColors);
      setLoading(false);
    };

    load();
  }, [level]);

  // Check for completion and update progress
  useEffect(() => {
    if (loading) return;

    const newColors = colors.map(c => {
      const segsForColor = segments.filter(s => s.colorId === c.id);
      const total = segsForColor.length;
      const filled = segsForColor.filter(s => filledSegments[s.id]).length;
      const progress = total > 0 ? filled / total : 0;
      const isComplete = total > 0 && filled === total;
      
      return { ...c, isComplete, progress };
    });

    const hasChanged = JSON.stringify(newColors) !== JSON.stringify(colors);
    if (hasChanged) {
      setColors(newColors);
      
      const allColorsComplete = newColors.every(c => c.isComplete);
      if (allColorsComplete && !isCompletedAnim) {
        setIsCompletedAnim(true);
        setTimeout(onComplete, 2500); // Extended celebration
      }

      // Auto-advance selection
      if (selectedColorId !== null) {
        const current = newColors.find(c => c.id === selectedColorId);
        if (current && current.isComplete) {
           const currentIndex = newColors.findIndex(c => c.id === selectedColorId);
           let next = newColors.slice(currentIndex + 1).find(c => !c.isComplete);
           if (!next) {
              next = newColors.slice(0, currentIndex).find(c => !c.isComplete);
           }
           if (next) setSelectedColorId(next.id);
           else setSelectedColorId(null);
        }
      }
    }
  }, [filledSegments, loading]); 

  const handleSegmentClick = (segment: MandalaSegment) => {
    if (!selectedColorId) return;
    if (segment.colorId !== selectedColorId) return;
    setFilledSegments(prev => ({ ...prev, [segment.id]: true }));
  };

  const completedPercentage = useMemo(() => {
    if (segments.length === 0) return 0;
    const filledCount = Object.keys(filledSegments).length;
    return Math.round((filledCount / segments.length) * 100);
  }, [filledSegments, segments]);

  // Touch Handlers for Pinch Zoom
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const d = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      pinchStartRef.current = { dist: d, scale: scale };
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchStartRef.current) {
      const d = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const ratio = d / pinchStartRef.current.dist;
      // Clamp scale between 0.5 and 4.0
      const newScale = Math.min(Math.max(pinchStartRef.current.scale * ratio, 0.5), 4.0);
      setScale(newScale);
    }
  };

  const handleTouchEnd = () => {
    pinchStartRef.current = null;
  };

  if (loading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-zen-900">
        <div className="relative w-16 h-16">
          <div className="absolute inset-0 rounded-full border-4 border-zen-700"></div>
          <div className="absolute inset-0 rounded-full border-t-4 border-zen-300 animate-spin"></div>
        </div>
        <p className="mt-4 text-zen-300/70 font-mono text-sm animate-pulse">GENERATING ZEN...</p>
      </div>
    );
  }

  // Dynamic style calculations
  const baseScreenFontSize = level.difficulty === 'HARD' ? 18 : 24;
  const dynamicFontSize = Math.min(32, Math.max(8, baseScreenFontSize / scale));
  const shadowBlur = 1.5 / scale;
  const shadowOffset = 0.5 / scale;

  return (
    <div className="h-screen w-full flex flex-col bg-[#050b14] overflow-hidden relative">
      
      {/* Enhanced Background Ambience */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120vw] h-[120vw] bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-zen-900 via-[#050b14] to-black opacity-80"></div>
        {/* Subtle glow behind mandala */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-zen-500/5 rounded-full blur-[80px]"></div>
      </div>

      {/* Top Bar - Clean & Futuristic */}
      <div className="flex-none pt-4 px-4 z-30 w-full flex justify-center">
        <div className="w-full max-w-6xl flex justify-between items-center relative py-2">
          
          {/* Left: Back Button */}
          <button 
            onClick={onBack} 
            className="w-12 h-12 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/5 rounded-full transition-all border border-transparent hover:border-white/10"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          
          {/* Center: Title Pill */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
             <div className="bg-white/5 backdrop-blur-xl border border-white/5 px-8 py-2 rounded-full shadow-lg">
                 <h2 className="text-white/90 text-base sm:text-lg font-medium tracking-wide">
                   {theme?.title || `Level ${level.id}`}
                 </h2>
                 <div className="h-[2px] w-8 bg-gradient-to-r from-zen-400 to-fuchsia-400 mx-auto mt-1 rounded-full opacity-80"></div>
             </div>
          </div>

          {/* Right: Controls */}
          <div className="flex items-center gap-3">
            {/* 123 Toggle */}
            <button
                onClick={() => setShowNumbers(!showNumbers)}
                className={`w-11 h-11 flex items-center justify-center rounded-full border transition-all duration-300 ${showNumbers ? 'bg-white/10 text-white border-white/20 shadow-[0_0_15px_rgba(255,255,255,0.05)]' : 'bg-transparent text-white/30 border-white/10 hover:bg-white/5'}`}
            >
                <span className="font-mono font-bold text-xs tracking-tighter">123</span>
            </button>
            
            {/* Progress Badge */}
            <div className="w-11 h-11 flex items-center justify-center rounded-full border border-white/10 bg-black/40 text-xs font-mono font-bold text-white/80 shadow-inner">
              {Math.round(completedPercentage)}%
            </div>
          </div>
        </div>
      </div>

      {/* Canvas Area */}
      <div 
        className="flex-grow relative overflow-hidden flex items-center justify-center touch-none z-10 pb-24" // Added padding bottom to shift center slightly up from palette
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        
        {/* Futuristic Zoom Controls */}
        <div className="absolute top-4 right-4 flex flex-col gap-3 z-20">
            <button 
              onClick={() => setScale(s => Math.min(s + 0.2, 4.0))} 
              className="w-11 h-11 bg-black/40 border border-white/10 backdrop-blur-md rounded-full text-white/70 hover:text-white hover:border-white/30 hover:bg-white/10 flex items-center justify-center transition-all shadow-lg active:scale-95 active:bg-white/10"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
            </button>
            <button 
              onClick={() => setScale(s => Math.max(s - 0.2, 0.5))} 
              className="w-11 h-11 bg-black/40 border border-white/10 backdrop-blur-md rounded-full text-white/70 hover:text-white hover:border-white/30 hover:bg-white/10 flex items-center justify-center transition-all shadow-lg active:scale-95 active:bg-white/10"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 12H4" /></svg>
            </button>
        </div>

        {/* The Mandala SVG */}
        <div 
          className="transition-transform duration-300 ease-out will-change-transform"
          style={{ transform: `scale(${scale})` }}
        >
          <svg 
            width="600" 
            height="600" 
            viewBox="0 0 1000 1000" 
            className={`drop-shadow-[0_0_60px_rgba(0,0,0,0.6)] max-w-[95vw] max-h-[70vh] md:max-h-[85vh] ${isCompletedAnim ? 'animate-pulse-fast' : ''}`}
          >
            <defs>
              <filter id="glow-effect" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur stdDeviation="6" result="coloredBlur" />
                <feMerge>
                    <feMergeNode in="coloredBlur" />
                    <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="text-shadow" x="-50%" y="-50%" width="200%" height="200%">
                <feDropShadow dx="0" dy={shadowOffset} stdDeviation={shadowBlur} floodColor="black" floodOpacity="0.8"/>
              </filter>
            </defs>

            {/* Render Segments */}
            {segments.map((seg) => {
              const isFilled = filledSegments[seg.id];
              const colorDef = colors.find(c => c.id === seg.colorId);
              const isTargeted = selectedColorId === seg.colorId && !isFilled;

              // Visual Style Logic
              const fillColor = isFilled ? colorDef?.hex : (isTargeted ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.01)');
              const strokeColor = '#050b14'; // Matches background
              const strokeWidth = 3; 

              return (
                <g 
                  key={seg.id} 
                  onClick={() => handleSegmentClick(seg)} 
                  className={`transition-all duration-300 ${!isFilled && isTargeted ? 'cursor-pointer hover:opacity-100' : ''}`}
                >
                  <path
                    d={seg.pathData}
                    fill={fillColor}
                    stroke={strokeColor}
                    strokeWidth={strokeWidth}
                    className="transition-all duration-300 ease-out"
                    style={{ 
                       filter: isFilled ? 'url(#glow-effect)' : 'none',
                    }}
                  />
                  {/* Number Label */}
                  {!isFilled && scale > 0.4 && showNumbers && (
                    <text
                      x={seg.centroid.x}
                      y={seg.centroid.y}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize={dynamicFontSize}
                      fill={isTargeted ? '#ffffff' : 'rgba(255,255,255,0.4)'}
                      fontWeight={isTargeted ? "900" : "500"}
                      className="pointer-events-none select-none font-mono transition-[font-size, fill] duration-200"
                      style={{ 
                        filter: 'url(#text-shadow)',
                        textShadow: isTargeted ? '0 0 10px rgba(255,255,255,0.5)' : 'none'
                      }}
                    >
                      {seg.colorId}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Success Overlay */}
        {isCompletedAnim && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-md animate-in fade-in duration-700">
             <div className="bg-white/10 border border-white/20 p-12 rounded-full shadow-[0_0_100px_rgba(99,102,241,0.6)] transform scale-110 flex flex-col items-center backdrop-blur-xl animate-bounce-small">
                <div className="text-8xl mb-6">✨</div>
                <h3 className="text-4xl font-light text-white tracking-[0.2em] uppercase drop-shadow-lg">Divine</h3>
                <p className="text-zen-300 mt-4 font-mono text-sm tracking-widest">LEVEL COMPLETE</p>
             </div>
          </div>
        )}
      </div>

      {/* Palette Bar */}
      <Palette 
        colors={colors} 
        selectedColorId={selectedColorId} 
        onSelectColor={setSelectedColorId} 
      />
    </div>
  );
};