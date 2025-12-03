import React from 'react';

interface LandingPageProps {
  onEnter: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onEnter }) => {
  return (
    <div className="h-screen w-full flex flex-col items-center justify-center bg-[#050b14] relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[140vw] h-[140vw] bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-[#0f172a] via-[#050b14] to-black opacity-90"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-zen-500/10 rounded-full blur-[100px] animate-pulse"></div>
      </div>

      <div className="z-10 flex flex-col items-center text-center">
        <div className="mb-16 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <h1 className="text-4xl md:text-6xl font-thin text-white tracking-[0.2em] mb-4 uppercase drop-shadow-[0_0_15px_rgba(255,255,255,0.3)]">Mandala</h1>
            <h2 className="text-xl md:text-2xl font-light text-zen-300 tracking-[0.5em] uppercase opacity-80">Zen Color</h2>
        </div>

        <button
          onClick={onEnter}
          className="group relative w-48 h-48 md:w-64 md:h-64 rounded-full flex items-center justify-center transition-all duration-700 hover:scale-105 active:scale-95 outline-none cursor-pointer"
        >
          {/* Outer ripples */}
          <div className="absolute inset-0 rounded-full border border-white/5 animate-[ping_3s_cubic-bezier(0,0,0.2,1)_infinite]"></div>
          <div className="absolute inset-0 rounded-full border border-white/5 animate-[ping_3s_cubic-bezier(0,0,0.2,1)_infinite] delay-700"></div>
          <div className="absolute inset-0 rounded-full border border-white/5 animate-[ping_3s_cubic-bezier(0,0,0.2,1)_infinite] delay-1000"></div>
          
          {/* Main Circle Button */}
          <div className="w-full h-full rounded-full bg-gradient-to-br from-white/10 to-transparent backdrop-blur-md border border-white/10 shadow-[0_0_60px_rgba(99,102,241,0.2)] group-hover:shadow-[0_0_100px_rgba(99,102,241,0.4)] group-hover:border-white/30 flex items-center justify-center overflow-hidden relative transition-all duration-500">
             
             {/* Inner Glow */}
             <div className="absolute inset-0 bg-gradient-to-t from-zen-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
             
             <span className="text-2xl md:text-3xl font-extralight text-white tracking-[0.2em] uppercase z-10 group-hover:tracking-[0.3em] group-hover:text-white transition-all duration-500 drop-shadow-lg">
                Start
             </span>
          </div>
        </button>
        
        <p className="mt-12 text-zen-300/40 text-xs tracking-[0.2em] uppercase animate-pulse">Tap to relax</p>
      </div>
    </div>
  );
};