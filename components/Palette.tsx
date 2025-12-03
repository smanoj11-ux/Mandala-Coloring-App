import React from 'react';
import { ColorDefinition } from '../types';

interface PaletteProps {
  colors: ColorDefinition[];
  selectedColorId: number | null;
  onSelectColor: (id: number) => void;
}

export const Palette: React.FC<PaletteProps> = ({ colors, selectedColorId, onSelectColor }) => {
  return (
    <div className="fixed bottom-0 left-0 w-full z-50 pointer-events-none">
      {/* Gradient fade from bottom */}
      <div className="absolute bottom-0 w-full h-32 bg-gradient-to-t from-[#050b14] via-[#050b14]/90 to-transparent pointer-events-none"></div>

      <div className="relative w-full overflow-x-auto no-scrollbar pb-4 pt-2 pointer-events-auto flex justify-center">
        <div className="flex items-end gap-2 px-6 mx-auto">
          {colors.map((color) => {
            const isSelected = selectedColorId === color.id;
            // Shorten name to first word for cleaner UI
            const displayName = color.name.split(' ')[0].toUpperCase();
            
            return (
              <button
                key={color.id}
                onClick={() => !color.isComplete && onSelectColor(color.id)}
                disabled={color.isComplete}
                className={`
                  group flex flex-col items-center gap-1.5 transition-all duration-300 outline-none
                  ${color.isComplete ? 'opacity-30 grayscale cursor-default' : 'cursor-pointer hover:-translate-y-1'}
                  ${isSelected ? '-translate-y-1' : ''}
                `}
              >
                {/* Circle Button */}
                <div 
                  className={`
                    rounded-full flex items-center justify-center relative transition-all duration-300
                    ${isSelected ? 'w-14 h-14 sm:w-16 sm:h-16 border-2' : 'w-10 h-10 sm:w-12 sm:h-12 border border-white/20 bg-white/5'}
                  `}
                  style={{
                    borderColor: isSelected ? color.hex : undefined,
                    backgroundColor: isSelected ? `${color.hex}11` : undefined, // Very subtle fill
                    boxShadow: isSelected ? `0 0 20px ${color.hex}44, inset 0 0 10px ${color.hex}22` : undefined
                  }}
                >
                   {/* Background Progress Ring (Optional visual flair) */}
                   <div 
                        className="absolute inset-0 rounded-full opacity-10"
                        style={{
                            background: isSelected ? `conic-gradient(${color.hex} ${color.progress * 100}%, transparent 0)` : undefined
                        }}
                   ></div>

                   {/* Number */}
                   {color.isComplete ? (
                        <svg className="w-5 h-5 text-white/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                   ) : (
                        <span 
                          className={`font-mono transition-colors duration-300 ${isSelected ? 'text-2xl font-bold' : 'text-lg font-medium text-white/40'}`}
                          style={{ color: isSelected ? color.hex : undefined }}
                        >
                          {color.id}
                        </span>
                   )}
                </div>
                
                {/* Name Label & Indicator */}
                <div className="flex flex-col items-center h-6 justify-start">
                    <span 
                        className={`text-[9px] font-bold tracking-[0.1em] transition-colors duration-300
                        ${isSelected ? '' : 'text-white/20 group-hover:text-white/40'}`}
                        style={{ color: isSelected ? color.hex : undefined }}
                    >
                        {displayName}
                    </span>
                    
                    {/* Active Dot Indicator */}
                    <div 
                        className={`w-1 h-1 rounded-full mt-1 transition-all duration-300 ${isSelected ? 'opacity-100 scale-100' : 'opacity-0 scale-0'}`}
                        style={{ backgroundColor: color.hex, boxShadow: `0 0 4px ${color.hex}` }}
                    ></div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};