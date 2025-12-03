import React from 'react';
import { LevelConfig, Difficulty } from '../types';

interface LevelGridProps {
  levels: LevelConfig[];
  currentPoints: number;
  onSelectLevel: (levelId: number) => void;
  onBack: () => void;
}

export const LevelGrid: React.FC<LevelGridProps> = ({ levels, currentPoints, onSelectLevel, onBack }) => {
  
  const getDifficultyStyle = (diff: Difficulty) => {
    switch (diff) {
      case Difficulty.EASY: return 'border-emerald-500/50 text-emerald-300 shadow-emerald-900/50';
      case Difficulty.MEDIUM: return 'border-amber-500/50 text-amber-300 shadow-amber-900/50';
      case Difficulty.HARD: return 'border-rose-500/50 text-rose-300 shadow-rose-900/50';
    }
  };

  return (
    <div className="h-screen w-full flex flex-col overflow-hidden relative bg-[#050b14]">
      
      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-zen-500/10 blur-[100px] animate-float"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] rounded-full bg-fuchsia-500/10 blur-[100px] animate-float" style={{animationDelay: '2s'}}></div>
      </div>

      {/* Header - Glassmorphism */}
      <header className="flex-none z-10 mx-4 mt-4 mb-2 rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 px-4 py-4 shadow-lg">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button 
              onClick={onBack}
              className="w-10 h-10 flex items-center justify-center rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-white/50 hover:text-white transition-all active:scale-95"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-zen-300 tracking-tight">Mandala Zen</h1>
              <p className="text-[10px] sm:text-xs text-zen-300 font-light tracking-widest uppercase">Future State</p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-black/20 px-4 py-2 rounded-full border border-white/5">
            <span className="text-base sm:text-lg drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]">✨</span>
            <span className="font-mono font-bold text-zen-100 text-sm sm:text-base">{currentPoints}</span>
          </div>
        </div>
      </header>

      {/* Grid Container - Scrollable */}
      <main className="flex-grow overflow-y-auto custom-scrollbar px-4 py-4 pb-24">
        <div className="max-w-4xl mx-auto">
          {/* Increased grid columns to make circles smaller */}
          <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 gap-4 sm:gap-5">
            {levels.map((level) => (
              <button
                key={level.id}
                onClick={() => level.isUnlocked && onSelectLevel(level.id)}
                disabled={!level.isUnlocked}
                className={`
                  group relative aspect-square rounded-full flex flex-col items-center justify-center transition-all duration-300
                  ${level.isUnlocked 
                    ? `bg-gradient-to-br from-white/10 to-transparent border backdrop-blur-md cursor-pointer hover:scale-105 active:scale-95 shadow-[0_0_20px_-5px_rgba(0,0,0,0.5)] ${getDifficultyStyle(level.difficulty)} hover:border-white/50 hover:shadow-zen-500/30` 
                    : 'bg-black/20 border border-white/5 opacity-40 cursor-not-allowed grayscale'}
                `}
              >
                {/* Internal Glow for Completed */}
                {level.isCompleted && (
                   <div className="absolute inset-0 rounded-full bg-zen-500/20 blur-md"></div>
                )}

                {level.isUnlocked ? (
                  <>
                    <span className={`text-lg sm:text-xl font-light z-10 font-mono ${level.isCompleted ? 'text-white drop-shadow-[0_0_5px_rgba(255,255,255,0.8)]' : 'text-zen-300'}`}>
                       {level.id}
                    </span>
                    
                    {level.isCompleted && (
                      <div className="absolute top-1 right-1 text-yellow-300 drop-shadow-[0_0_8px_rgba(253,224,71,0.6)] animate-pulse text-[10px]">
                        ★
                      </div>
                    )}
                    
                    {/* Difficulty indicator as a small ring or dot */}
                    <div className={`absolute bottom-2.5 w-1 h-1 rounded-full ${
                      level.difficulty === 'EASY' ? 'bg-emerald-400 box-shadow-[0_0_5px_#34d399]' : 
                      level.difficulty === 'MEDIUM' ? 'bg-amber-400 box-shadow-[0_0_5px_#fbbf24]' : 
                      'bg-rose-400 box-shadow-[0_0_5px_#fb7185]'
                    }`}></div>

                  </>
                ) : (
                  <div className="flex flex-col items-center text-white/20">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                )}
              </button>
            ))}
          </div>
          
          {/* Helper text */}
          <div className="mt-12 text-center">
            <p className="text-zen-300/50 text-[10px] font-light uppercase tracking-[0.2em] mb-2">Progression</p>
            <div className="w-16 h-[1px] bg-gradient-to-r from-transparent via-zen-500/50 to-transparent mx-auto"></div>
            <p className="text-zen-400/30 text-[9px] mt-2 font-mono">Unlock 5 new dimensions every 20 levels</p>
          </div>
        </div>
      </main>
    </div>
  );
};