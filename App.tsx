import React, { useState, useEffect } from 'react';
import { LevelGrid } from './components/LevelGrid';
import { GameLevel } from './components/GameLevel';
import { LandingPage } from './components/LandingPage';
import { LevelConfig, Difficulty } from './types';

// Initial setup helper
const createInitialLevels = (): LevelConfig[] => {
  return Array.from({ length: 75 }, (_, i) => {
    const id = i + 1;
    let difficulty = Difficulty.EASY;
    if (id > 25) difficulty = Difficulty.MEDIUM;
    if (id > 50) difficulty = Difficulty.HARD;

    return {
      id,
      difficulty,
      isUnlocked: id <= 20, // First 20 unlocked
      isCompleted: false,
      stars: 0
    };
  });
};

const App: React.FC = () => {
  const [levels, setLevels] = useState<LevelConfig[]>([]);
  const [currentLevelId, setCurrentLevelId] = useState<number | null>(null);
  const [points, setPoints] = useState(0);
  const [hasEntered, setHasEntered] = useState(false);

  // Load from local storage or init
  useEffect(() => {
    const savedLevels = localStorage.getItem('mm_levels');
    const savedPoints = localStorage.getItem('mm_points');

    if (savedLevels) {
      setLevels(JSON.parse(savedLevels));
    } else {
      setLevels(createInitialLevels());
    }

    if (savedPoints) {
      setPoints(parseInt(savedPoints, 10));
    }
  }, []);

  // Save state
  useEffect(() => {
    if (levels.length > 0) {
      localStorage.setItem('mm_levels', JSON.stringify(levels));
      localStorage.setItem('mm_points', points.toString());
    }
  }, [levels, points]);

  const handleLevelComplete = () => {
    if (currentLevelId === null) return;

    setPoints(prev => prev + 100);

    setLevels(prevLevels => {
      const newLevels = [...prevLevels];
      const currentIndex = newLevels.findIndex(l => l.id === currentLevelId);
      
      if (currentIndex === -1) return prevLevels;

      // Mark current complete
      newLevels[currentIndex] = {
        ...newLevels[currentIndex],
        isCompleted: true,
        stars: 3
      };

      // Unlocking Logic
      // 1. Always unlock the immediate next level to ensure progression
      const nextIndex = currentIndex + 1;
      if (nextIndex < newLevels.length) {
        newLevels[nextIndex].isUnlocked = true;
      }

      // 2. Batch Unlocking Strategy:
      // "After the initial 20 levels, unlock 5 new levels continuously"
      // If we complete level 20, 25, 30, etc., we unlock the next 5 levels (e.g., 21-25, 26-30).
      if (currentLevelId >= 20 && currentLevelId % 5 === 0) {
        for (let i = 1; i <= 5; i++) {
          const batchIndex = currentIndex + i;
          if (batchIndex < newLevels.length) {
            newLevels[batchIndex].isUnlocked = true;
          }
        }
      }

      return newLevels;
    });

    // Close game view automatically for smoother flow
    setTimeout(() => {
        setCurrentLevelId(null);
    }, 500); 
  };

  const activeLevel = levels.find(l => l.id === currentLevelId);

  // View Routing
  if (!hasEntered) {
    return <LandingPage onEnter={() => setHasEntered(true)} />;
  }

  return (
    <div className="h-full w-full">
      {activeLevel ? (
        <GameLevel 
          level={activeLevel} 
          onBack={() => setCurrentLevelId(null)}
          onComplete={handleLevelComplete}
        />
      ) : (
        <LevelGrid 
          levels={levels} 
          currentPoints={points}
          onSelectLevel={setCurrentLevelId} 
          onBack={() => setHasEntered(false)}
        />
      )}
    </div>
  );
};

export default App;