import { Difficulty, MandalaSegment } from '../types';

// Helper to convert polar to cartesian
const toCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
  const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
  return {
    x: centerX + (radius * Math.cos(angleInRadians)),
    y: centerY + (radius * Math.sin(angleInRadians))
  };
};

// Generates an SVG path for a ring segment (arc)
const describeArc = (x: number, y: number, innerRadius: number, outerRadius: number, startAngle: number, endAngle: number) => {
  const start = toCartesian(x, y, outerRadius, endAngle);
  const end = toCartesian(x, y, outerRadius, startAngle);
  const startInner = toCartesian(x, y, innerRadius, endAngle);
  const endInner = toCartesian(x, y, innerRadius, startAngle);

  const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";

  // Draw the shape: move to outer start, arc to outer end, line to inner end, arc to inner start, close.
  const d = [
    "M", start.x, start.y,
    "A", outerRadius, outerRadius, 0, largeArcFlag, 0, end.x, end.y,
    "L", startInner.x, startInner.y,
    "A", innerRadius, innerRadius, 0, largeArcFlag, 1, endInner.x, endInner.y,
    "Z"
  ].join(" ");

  return d;
};

// Deterministic pseudo-random number generator
const seededRandom = (seed: number) => {
  const x = Math.sin(seed++) * 10000;
  return x - Math.floor(x);
};

export const generateMandala = (levelId: number, difficulty: Difficulty): MandalaSegment[] => {
  const segments: MandalaSegment[] = [];
  const centerX = 500;
  const centerY = 500;
  
  // SIMPLIFIED CONFIGURATION
  // Fixed 9 colors as requested
  const COLOR_PALETTE_SIZE = 9;

  // Reduced ring counts for simpler, larger shapes
  let ringCount = 5;
  let baseSegments = 8; // Start with 8 slices (like a pizza)

  if (difficulty === Difficulty.MEDIUM) {
    ringCount = 7;
    baseSegments = 10;
  } else if (difficulty === Difficulty.HARD) {
    ringCount = 9;
    baseSegments = 12;
  }

  let currentRadius = 0;
  const maxRadius = 450;
  const radiusStep = maxRadius / ringCount;

  // Use levelId as the seed base
  let seed = levelId * 1337;

  for (let r = 0; r < ringCount; r++) {
    const innerR = currentRadius;
    const outerR = currentRadius + radiusStep;
    currentRadius = outerR;

    // SIMPLIFIED SEGMENTATION
    // Remove complex subdivisions. Just vary segment count slightly per ring.
    // Determine number of segments in this ring based on baseSegments
    let segCount = baseSegments;
    
    // As we go out, we can double segments occasionally to keep aspect ratio nice,
    // but we avoid the "1.5x" or random splits that created messy lines.
    if (r > 2 && r % 2 === 0) {
      segCount = baseSegments * 2;
    }
    
    const angleStep = 360 / segCount;
    
    // Weave offset: Only simple offset (half step) on alternate rings to create brick pattern
    const angleOffset = (r % 2 === 0) ? 0 : angleStep / 2;

    for (let s = 0; s < segCount; s++) {
      const startAngle = (s * angleStep) + angleOffset;
      const endAngle = ((s + 1) * angleStep) + angleOffset;

      // COLOR LOGIC
      // Generate a deterministic color ID between 1 and 9
      // We use the ring index and segment index to create patterns
      const patternSeed = Math.floor(seededRandom(levelId + r) * 100);
      let colorId = 1;

      if (patternSeed % 3 === 0) {
        // Spiral pattern
        colorId = ((r + s) % COLOR_PALETTE_SIZE) + 1;
      } else if (patternSeed % 3 === 1) {
        // Radial rings pattern
        colorId = (r % COLOR_PALETTE_SIZE) + 1;
      } else {
        // Pie slice pattern
        colorId = (s % COLOR_PALETTE_SIZE) + 1;
      }

      // Calculate centroid for the number label
      const midAngle = startAngle + (angleStep / 2);
      const midRadius = innerR + (radiusStep / 2);
      const labelPos = toCartesian(centerX, centerY, midRadius, midAngle);

      segments.push({
        id: `r${r}-s${s}`,
        pathData: describeArc(centerX, centerY, innerR, outerR, startAngle, endAngle),
        colorId: colorId,
        centroid: labelPos
      });
    }
  }

  // CENTER CIRCLE
  // Always color 9 (or distinct) for the center
  segments.push({
    id: 'center',
    pathData: describeArc(centerX, centerY, 0, radiusStep / 1.5, 0, 359.99), 
    colorId: 9, 
    centroid: { x: centerX, y: centerY }
  });

  return segments;
};