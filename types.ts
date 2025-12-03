export enum Difficulty {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD'
}

export interface LevelConfig {
  id: number;
  difficulty: Difficulty;
  isUnlocked: boolean;
  isCompleted: boolean;
  stars: number; // 0-3
}

export interface ColorDefinition {
  id: number;
  hex: string;
  name: string;
  isComplete: boolean; // True if all segments of this color are filled
  progress: number; // 0.0 to 1.0 representing fill percentage
}

export interface MandalaSegment {
  id: string; // Unique ID for the SVG path
  pathData: string; // The d attribute
  colorId: number; // The number to display
  centroid: { x: number; y: number }; // Where to place the number text
}

export interface LevelTheme {
  title: string;
  description: string;
  colors: { hex: string; name: string }[];
}